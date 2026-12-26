import { useEffect, useRef, useState } from 'react'

type Coordinates = { lat: number; lng: number }
type AddressComponent = { long_name: string; types: string[] }
type Place = { geometry?: { location?: GoogleLocation }; formatted_address?: string; address_components?: AddressComponent[] }
type GoogleLocation = { lat: () => number; lng: () => number }
type GoogleMap = { setCenter: (coordinates: Coordinates) => void; setZoom: (zoom: number) => void }
type GoogleMarker = { setPosition: (coordinates: Coordinates) => void; setMap: (map: GoogleMap | null) => void; addListener: (event: string, callback: (event: { latLng?: GoogleLocation }) => void) => void }
type GoogleAutocomplete = { getPlace: () => Place; addListener: (event: string, callback: () => void) => void }
type GoogleMapsApi = { Map: new (element: HTMLElement, options: { center: Coordinates; zoom: number; mapTypeControl: boolean; streetViewControl: boolean }) => GoogleMap; Marker: new (options: { map: GoogleMap; position: Coordinates; draggable: boolean }) => GoogleMarker; Geocoder: new () => { geocode: (request: { location: Coordinates }, callback: (results: Place[], status: string) => void) => void }; places: { Autocomplete: new (input: HTMLInputElement, options: { fields: string[] }) => GoogleAutocomplete } }

declare global { interface Window { google?: { maps: GoogleMapsApi } } }

type Props = {
  address: string
  city: string
  lat: number | null
  lng: number | null
  onAddressChange: (address: string) => void
  onLocationChange: (location: { address: string; city: string; lat: number; lng: number }) => void
}

let googleMapsPromise: Promise<GoogleMapsApi> | null = null
const defaultCoordinates = { lat: 5.6037, lng: -0.187 }

function loadGoogleMaps() {
  if (window.google?.maps) return Promise.resolve(window.google.maps)
  if (googleMapsPromise) return googleMapsPromise

  const apiKey = import.meta.env.VITE_PUBLIC_GOOGLE_MAP_API_KEY
  if (!apiKey) return Promise.reject(new Error('Google Maps is not configured.'))

  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&v=weekly`
    script.async = true
    script.onload = () => window.google?.maps ? resolve(window.google.maps) : reject(new Error('Google Maps failed to load.'))
    script.onerror = () => reject(new Error('Google Maps failed to load.'))
    document.head.append(script)
  })

  return googleMapsPromise
}

function getCity(addressComponents: AddressComponent[] = []) {
  const city = addressComponents.find(({ types }) => types.includes('locality')) ?? addressComponents.find(({ types }) => types.includes('postal_town')) ?? addressComponents.find(({ types }) => types.includes('administrative_area_level_2'))
  return city?.long_name ?? ''
}

export function GoogleMapLocationPicker({ address, city, lat, lng, onAddressChange, onLocationChange }: Props) {
  const [mapsApi, setMapsApi] = useState<GoogleMapsApi | null>(null)
  const [error, setError] = useState<string | null>(null)
  const mapElement = useRef<HTMLDivElement>(null)
  const inputElement = useRef<HTMLInputElement>(null)
  const onLocationChangeRef = useRef(onLocationChange)
  const currentLocation = useRef({ address, city })
  const startingCoordinates = useRef<Coordinates>(lat !== null && lng !== null ? { lat, lng } : defaultCoordinates)
  const startingWithLocation = useRef(lat !== null && lng !== null)

  useEffect(() => { onLocationChangeRef.current = onLocationChange }, [onLocationChange])
  useEffect(() => { currentLocation.current = { address, city } }, [address, city])
  useEffect(() => { loadGoogleMaps().then(setMapsApi).catch((loadError: Error) => setError(loadError.message)) }, [])

  useEffect(() => {
    if (!mapsApi || !mapElement.current || !inputElement.current) return

    const selectedCoordinates = startingCoordinates.current
    const map = new mapsApi.Map(mapElement.current, { center: selectedCoordinates, zoom: startingWithLocation.current ? 16 : 12, mapTypeControl: false, streetViewControl: false })
    const marker = new mapsApi.Marker({ map, position: selectedCoordinates, draggable: true })
    const geocoder = new mapsApi.Geocoder()
    const updateLocation = (nextAddress: string, nextCity: string, coordinates: Coordinates) => onLocationChangeRef.current({ address: nextAddress, city: nextCity, ...coordinates })
    const reverseGeocode = (coordinates: Coordinates) => {
      updateLocation(currentLocation.current.address, currentLocation.current.city, coordinates)
      geocoder.geocode({ location: coordinates }, (results, status) => {
        if (status !== 'OK' || !results[0]) { setError('We could not identify the city for this map location.'); return }
        const result = results[0]
        updateLocation(result.formatted_address ?? currentLocation.current.address, getCity(result.address_components), coordinates)
        setError(null)
      })
    }
    const autocomplete = new mapsApi.places.Autocomplete(inputElement.current, { fields: ['geometry', 'formatted_address', 'address_components'] })

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace()
      const location = place.geometry?.location
      if (!location) { setError('Choose a location from the suggestions.'); return }
      const coordinates = { lat: location.lat(), lng: location.lng() }
      map.setCenter(coordinates)
      map.setZoom(16)
      marker.setPosition(coordinates)
      updateLocation(place.formatted_address ?? inputElement.current?.value ?? '', getCity(place.address_components), coordinates)
      setError(null)
    })
    marker.addListener('dragend', (event) => {
      const location = event.latLng
      if (!location) return
      reverseGeocode({ lat: location.lat(), lng: location.lng() })
    })

    return () => marker.setMap(null)
  }, [mapsApi])

  return <div className="location-picker"><label className="field"><span>Shop address</span><input ref={inputElement} value={address} onChange={(event) => onAddressChange(event.target.value)} placeholder="Search for a location" required /><small>Choose a suggestion, then drag the marker to fine-tune the pickup point.</small></label><div className="location-map" ref={mapElement} aria-label="Store location map" />{error && <p className="map-error" role="alert">{error}</p>}{city && <p className="map-city">City: {city}</p>}</div>
}
