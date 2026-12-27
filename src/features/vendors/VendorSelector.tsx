import { useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '../auth/api'
import type { SelectedVendor } from './NewVendor'
import { getRestaurants, searchRestaurants } from './api'

type Props = { activeVendor: SelectedVendor | null; onSelectVendor: (vendor: SelectedVendor) => void }
const minimumSearchLength = 3
const searchDebounceMs = 350

export function VendorSelector({ activeVendor, onSelectVendor }: Props) {
  const [isOpen, setIsOpen] = useState(!activeVendor)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<SelectedVendor[]>([])
  const [searchResults, setSearchResults] = useState<SelectedVendor[]>([])
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(true)
  const [isSearching, setIsSearching] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [suggestionError, setSuggestionError] = useState<string | null>(null)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const searchVersion = useRef(0)
  const loadingMore = useRef(false)
  const searchTerm = query.trim()
  const isSearchMode = searchTerm.length >= minimumSearchLength
  const displayedVendors = isSearchMode ? searchResults : suggestions

  useEffect(() => {
    let isCurrent = true
    async function loadSuggestions() {
      try {
        const response = await getRestaurants()
        if (!isCurrent) return
        if (!response.success) { setSuggestionError(getErrorMessage(response.error, 'We could not load restaurant suggestions.')); return }
        setSuggestions(response.data)
      } catch (loadError) {
        if (isCurrent) setSuggestionError(loadError instanceof Error ? loadError.message : 'We could not load restaurant suggestions.')
      } finally {
        if (isCurrent) setIsLoadingSuggestions(false)
      }
    }
    void loadSuggestions()
    return () => { isCurrent = false }
  }, [])

  useEffect(() => {
    const version = ++searchVersion.current
    if (searchTerm.length < minimumSearchLength) return

    const timeout = window.setTimeout(async () => {
      setIsSearching(true)
      try {
        const response = await searchRestaurants(searchTerm)
        if (searchVersion.current !== version) return
        if (!response.success) { setSearchError(getErrorMessage(response.error, 'We could not search restaurants.')); return }
        setSearchResults(response.data.items)
        setCurrentPage(response.data.page)
        setHasMore(response.data.hasMore)
      } catch (searchFailure) {
        if (searchVersion.current === version) setSearchError(searchFailure instanceof Error ? searchFailure.message : 'We could not search restaurants.')
      } finally {
        if (searchVersion.current === version) setIsSearching(false)
      }
    }, searchDebounceMs)

    return () => window.clearTimeout(timeout)
  }, [searchTerm])

  async function loadMore() {
    if (!isSearchMode || !hasMore || isSearching || loadingMore.current) return
    const requestedTerm = searchTerm
    const version = searchVersion.current
    const nextPage = currentPage + 1
    loadingMore.current = true
    setIsLoadingMore(true)
    try {
      const response = await searchRestaurants(requestedTerm, nextPage)
      if (searchVersion.current !== version || query.trim() !== requestedTerm) return
      if (!response.success) { setSearchError(getErrorMessage(response.error, 'We could not load more restaurants.')); return }
      setSearchResults((current) => [...current, ...response.data.items.filter((item) => !current.some((vendor) => vendor.id === item.id))])
      setCurrentPage(response.data.page)
      setHasMore(response.data.hasMore)
    } catch (searchFailure) {
      if (searchVersion.current === version) setSearchError(searchFailure instanceof Error ? searchFailure.message : 'We could not load more restaurants.')
    } finally {
      loadingMore.current = false
      if (searchVersion.current === version) setIsLoadingMore(false)
    }
  }

  function updateQuery(nextQuery: string) {
    searchVersion.current += 1
    loadingMore.current = false
    setQuery(nextQuery)
    setSearchError(null)
    setSearchResults([])
    setCurrentPage(0)
    setHasMore(false)
    setIsSearching(false)
    setIsLoadingMore(false)
  }
  function select(vendor: SelectedVendor) { onSelectVendor(vendor); setIsOpen(false); updateQuery('') }
  function handleResultsScroll(event: React.UIEvent<HTMLDivElement>) {
    const results = event.currentTarget
    if (results.scrollTop + results.clientHeight >= results.scrollHeight - 16) void loadMore()
  }

  const loading = isSearchMode ? isSearching : isLoadingSuggestions
  const error = isSearchMode ? searchError : suggestionError
  return <div className="vendor-selector"><div className="vendor-selector-label"><span>Vendor</span>{loading && <small>{isSearchMode ? 'Searching…' : 'Loading suggestions…'}</small>}{activeVendor && <button type="button" onClick={() => setIsOpen((open) => !open)}>Change</button>}</div>{activeVendor && !isOpen ? <button className="selected-vendor" type="button" onClick={() => setIsOpen(true)}><span>{activeVendor.name}</span><small>{activeVendor.city}, {activeVendor.location}</small></button> : <div className="vendor-search"><input autoFocus={!activeVendor} value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="Search vendor by name or location" /><div className="vendor-results" onScroll={handleResultsScroll}>{loading ? <p>{isSearchMode ? 'Searching restaurants…' : 'Loading restaurant suggestions…'}</p> : error ? <p className="vendor-load-error" role="alert">{error}</p> : displayedVendors.length ? <>{displayedVendors.map((vendor) => <button type="button" key={vendor.id} onClick={() => select(vendor)}><strong>{vendor.name}</strong><small>{vendor.city}, {vendor.location}</small></button>)}{isSearchMode && isLoadingMore && <p>Loading more restaurants…</p>}{isSearchMode && !hasMore && <p className="vendor-end-message">No more records</p>}</> : <p>{isSearchMode ? 'No matching vendors found.' : 'No restaurant suggestions found.'}</p>}</div></div>}</div>
}
