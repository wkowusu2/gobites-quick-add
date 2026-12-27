import { useEffect, useState } from 'react'
import { Icon } from '../../components/Icon'
import { getErrorMessage } from '../auth/api'
import { createCategories } from './api'
import './menu.css'

type ModalStep = 'form' | 'confirm' | null

export function Menu() {
  const [modalStep, setModalStep] = useState<ModalStep>(null)
  const [categoryInput, setCategoryInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const categories = categoryInput.split(',').map((category) => category.trim()).filter(Boolean)

  useEffect(() => {
    if (!successMessage) return
    const timeout = window.setTimeout(() => setSuccessMessage(null), 4000)
    return () => window.clearTimeout(timeout)
  }, [successMessage])

  function openCategoryModal() { setError(null); setModalStep('form') }
  function requestConfirmation() {
    if (!categories.length) { setError('Enter at least one category.'); return }
    setError(null)
    setModalStep('confirm')
  }
  async function submitCategories() {
    setIsSaving(true)
    setError(null)
    try {
      const response = await createCategories(categories)
      if (!response.success) { setError(getErrorMessage(response.error, 'We could not create the categories. Please try again.')); setModalStep('form'); return }
      setModalStep(null)
      setCategoryInput('')
      setSuccessMessage('Categories were created successfully.')
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'We could not create the categories. Please try again.')
      setModalStep('form')
    } finally {
      setIsSaving(false)
    }
  }

  return <><header className="menu-header"><div><p className="eyebrow">Menu management</p><h1>Build your menu</h1><p className="subtitle">Organize categories, then add the items customers can order.</p></div></header><section className="menu-card-grid"><button className="menu-card" type="button" onClick={openCategoryModal}><span className="menu-card-icon"><Icon name="plus" /></span><strong>Add Category</strong><small>Create menu sections such as starters, mains, and drinks.</small><Icon name="arrow" /></button><button className="menu-card" type="button" disabled><span className="menu-card-icon"><Icon name="menu" /></span><strong>Add menu items</strong><small>Start adding dishes once your categories are ready.</small><em>Coming soon</em></button></section>{modalStep && <div className="menu-modal-backdrop" role="presentation" onMouseDown={() => !isSaving && setModalStep(null)}><section className="menu-modal" role="dialog" aria-modal="true" aria-labelledby="menu-modal-title" onMouseDown={(event) => event.stopPropagation()}><button className="menu-modal-close" type="button" onClick={() => setModalStep(null)} disabled={isSaving} aria-label="Close modal">×</button>{modalStep === 'form' ? <><p className="eyebrow">Menu categories</p><h2 id="menu-modal-title">Add categories</h2><label className="menu-category-field">Enter categories as a comma separated list<textarea value={categoryInput} onChange={(event) => setCategoryInput(event.target.value)} placeholder="Starters, Main dishes, Drinks, Desserts" autoFocus /></label>{error && <p className="menu-error" role="alert">{error}</p>}<button className="menu-primary-button" type="button" onClick={requestConfirmation}>Create <Icon name="arrow" /></button></> : <><p className="eyebrow">Check before creating</p><h2 id="menu-modal-title">Have you checked the spellings?</h2><p className="menu-confirmation-copy">Once created, these categories will be available for your menu items.</p>{error && <p className="menu-error" role="alert">{error}</p>}<div className="menu-confirmation-actions"><button className="menu-secondary-button" type="button" onClick={() => setModalStep('form')} disabled={isSaving}>No, let me edit</button><button className="menu-primary-button" type="button" onClick={submitCategories} disabled={isSaving}>{isSaving ? 'Creating…' : 'Yes, create'} <Icon name="arrow" /></button></div></>}</section></div>}{successMessage && <aside className="menu-success-toast" role="status">{successMessage}</aside>}</>
}
