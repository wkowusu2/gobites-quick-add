import { useEffect, useState } from 'react'
import { Icon } from '../../components/Icon'
import { getErrorMessage } from '../auth/api'
import type { SelectedVendor } from '../vendors/NewVendor'
import { VendorSelector } from '../vendors/VendorSelector'
import { createCategories, createMenuItems, type MenuItemPayload } from './api'
import './menu.css'
import './restaurant-selection.css'
import './menu-items.css'
import './menu-warning.css'
import './registration-lock.css'

type ModalStep = 'category-select' | 'category-form' | 'category-confirm' | 'menu-select' | 'menu-form' | null

function isRecord(value: unknown): value is Record<string, unknown> { return Boolean(value) && typeof value === 'object' && !Array.isArray(value) }
function parseMenuItems(input: string): { items: MenuItemPayload[] } | { error: string } {
  let parsed: unknown
  try { parsed = JSON.parse(input) } catch { return { error: 'The menu list must be valid JSON.' } }
  if (!Array.isArray(parsed) || !parsed.length) return { error: 'Paste a JSON array containing at least one menu item.' }
  const items: MenuItemPayload[] = []
  for (const [index, item] of parsed.entries()) {
    if (!isRecord(item)) return { error: `Item ${index + 1} must be an object.` }
    const { name, price, description, preparationTime, category } = item
    if (typeof name !== 'string' || !name.trim()) return { error: `Item ${index + 1} is missing a name.` }
    if (typeof price !== 'string' || !price.trim()) return { error: `Item ${index + 1} is missing a price.` }
    if (typeof description !== 'string' || !description.trim()) return { error: `Item ${index + 1} is missing a description.` }
    if (typeof preparationTime !== 'string' || !/^\d+\s*(minutes?|mins?)?$/i.test(preparationTime.trim())) return { error: `Item ${index + 1} needs preparationTime in minutes, for example "20 minutes".` }
    if (typeof category !== 'string' || !category.trim()) return { error: `Item ${index + 1} is missing a category.` }
    items.push({ name: name.trim(), price: price.trim(), description: description.trim(), preparationTime: preparationTime.trim(), category: category.trim() })
  }
  return { items }
}

export function Menu() {
  const [modalStep, setModalStep] = useState<ModalStep>(null)
  const [selectedRestaurant, setSelectedRestaurant] = useState<SelectedVendor | null>(null)
  const [categoryInput, setCategoryInput] = useState('')
  const [menuInput, setMenuInput] = useState('')
  const [pendingMenuItems, setPendingMenuItems] = useState<MenuItemPayload[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [missingCategories, setMissingCategories] = useState<string[] | null>(null)
  const categories = categoryInput.split(',').map((category) => category.trim()).filter(Boolean)
  const isRegistrationLocked = Boolean(selectedRestaurant && selectedRestaurant.status !== 'DONE')

  useEffect(() => { if (!successMessage) return; const timeout = window.setTimeout(() => setSuccessMessage(null), 4000); return () => window.clearTimeout(timeout) }, [successMessage])
  useEffect(() => { if (!missingCategories) return; const timeout = window.setTimeout(() => setMissingCategories(null), 6000); return () => window.clearTimeout(timeout) }, [missingCategories])

  function openCategoryModal() { reset(); setModalStep('category-select') }
  function openMenuModal() { reset(); setModalStep('menu-select') }
  function reset() { setError(null); setSelectedRestaurant(null); setCategoryInput(''); setMenuInput(''); setPendingMenuItems([]) }
  function closeModal() { reset(); setModalStep(null) }
  function selectRestaurant(restaurant: SelectedVendor) { setSelectedRestaurant(restaurant); setError(null); setModalStep(modalStep === 'category-select' ? 'category-form' : 'menu-form') }
  function requestCategoryConfirmation() {
    if (!selectedRestaurant) { setModalStep('category-select'); return }
    if (isRegistrationLocked) return
    if (!categories.length) { setError('Enter at least one category.'); return }
    setError(null); setModalStep('category-confirm')
  }
  async function submitCategories() {
    if (!selectedRestaurant) { setModalStep('category-select'); return }
    if (isRegistrationLocked) return
    setIsSaving(true); setError(null)
    try {
      const response = await createCategories(selectedRestaurant.id, categories)
      if (!response.success) { setError(getErrorMessage(response.error, 'We could not create the categories. Please try again.')); setModalStep('category-form'); return }
      closeModal(); setSuccessMessage('Categories were created successfully.')
    } catch (submitError) { setError(submitError instanceof Error ? submitError.message : 'We could not create the categories. Please try again.'); setModalStep('category-form') } finally { setIsSaving(false) }
  }
  function addMenuItems() {
    if (isRegistrationLocked) return
    const result = parseMenuItems(menuInput)
    if ('error' in result) { setError(result.error); return }
    setPendingMenuItems((current) => [...current, ...result.items]); setMenuInput(''); setError(null)
  }
  async function submitMenuItems() {
    if (!selectedRestaurant) { setModalStep('menu-select'); return }
    if (isRegistrationLocked) return
    if (!pendingMenuItems.length) { setError('Add at least one valid menu item before saving.'); return }
    setIsSaving(true); setError(null)
    try {
      const items = pendingMenuItems.map((item) => ({ ...item, preparationTime: item.preparationTime.match(/\d+/)?.[0] ?? item.preparationTime }))
      const response = await createMenuItems(selectedRestaurant.id, items)
      if (!response.success) { setError(getErrorMessage(response.error, 'We could not create the menu items. Please try again.')); return }
      closeModal()
      if (response.message?.length) setMissingCategories(response.message)
      else setSuccessMessage('Menu items were created successfully.')
    } catch (submitError) { setError(submitError instanceof Error ? submitError.message : 'We could not create the menu items. Please try again.') } finally { setIsSaving(false) }
  }

  const isSelectionStep = modalStep === 'category-select' || modalStep === 'menu-select'
  const isCategoryFlow = modalStep?.startsWith('category')
  return <><header className="menu-header"><div><p className="eyebrow">Menu management</p><h1>Build your menu</h1><p className="subtitle">Organize categories, then add the items customers can order.</p></div></header><section className="menu-card-grid"><button className="menu-card" type="button" onClick={openCategoryModal}><span className="menu-card-icon"><Icon name="plus" /></span><strong>Add Category</strong><small>Create menu sections such as starters, mains, and drinks.</small><Icon name="arrow" /></button><button className="menu-card" type="button" onClick={openMenuModal}><span className="menu-card-icon"><Icon name="menu" /></span><strong>Add menu items</strong><small>Paste and validate multiple menu items for a restaurant.</small><Icon name="arrow" /></button></section>{modalStep && <div className="menu-modal-backdrop" role="presentation" onMouseDown={() => !isSaving && closeModal()}><section className={`menu-modal ${modalStep === 'menu-form' ? 'menu-items-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="menu-modal-title" onMouseDown={(event) => event.stopPropagation()}><button className="menu-modal-close" type="button" onClick={closeModal} disabled={isSaving} aria-label="Close modal">×</button>{isSelectionStep ? <RestaurantSelection categoryFlow={Boolean(isCategoryFlow)} restaurant={selectedRestaurant} onSelect={selectRestaurant} /> : modalStep === 'category-form' ? <CategoryForm restaurant={selectedRestaurant} categoryInput={categoryInput} error={error} locked={isRegistrationLocked} onChangeRestaurant={() => setModalStep('category-select')} onInput={setCategoryInput} onCreate={requestCategoryConfirmation} /> : modalStep === 'category-confirm' ? <CategoryConfirmation error={error} isSaving={isSaving} onEdit={() => setModalStep('category-form')} onSubmit={submitCategories} /> : <MenuItemsForm restaurant={selectedRestaurant} input={menuInput} items={pendingMenuItems} error={error} locked={isRegistrationLocked} isSaving={isSaving} onChangeRestaurant={() => setModalStep('menu-select')} onInput={setMenuInput} onAdd={addMenuItems} onRemove={(index) => setPendingMenuItems((current) => current.filter((_, itemIndex) => itemIndex !== index))} onSubmit={submitMenuItems} />}</section></div>}{successMessage && <aside className="menu-success-toast" role="status">{successMessage}</aside>}{missingCategories && <aside className="menu-warning-toast" role="alert">Categories {missingCategories.join(', ')} do not exist, so menu items in those categories were not created.</aside>}</>
}

function RestaurantSelection({ categoryFlow, restaurant, onSelect }: { categoryFlow: boolean; restaurant: SelectedVendor | null; onSelect: (restaurant: SelectedVendor) => void }) { return <><p className="eyebrow">{categoryFlow ? 'Menu categories' : 'Menu items'}</p><h2 id="menu-modal-title">Select a restaurant</h2><p className="menu-selection-copy">Choose the restaurant where these {categoryFlow ? 'categories' : 'menu items'} should be created.</p><VendorSelector activeVendor={restaurant} onSelectVendor={onSelect} /></> }
function RegistrationNotice() { return <p className="menu-registration-notice" role="status">Restaurant registration is not complete. Categories and menu items can be added only when its status is DONE.</p> }
function RestaurantSummary({ restaurant, onChange }: { restaurant: SelectedVendor | null; onChange: () => void }) { if (!restaurant) return null; return <button className="selected-menu-restaurant" type="button" onClick={onChange}><span>{restaurant.name}</span><small>{restaurant.city}, {restaurant.location} · Change restaurant</small></button> }
function CategoryForm({ restaurant, categoryInput, error, locked, onChangeRestaurant, onInput, onCreate }: { restaurant: SelectedVendor | null; categoryInput: string; error: string | null; locked: boolean; onChangeRestaurant: () => void; onInput: (value: string) => void; onCreate: () => void }) { return <><p className="eyebrow">Menu categories</p><h2 id="menu-modal-title">Add categories</h2><RestaurantSummary restaurant={restaurant} onChange={onChangeRestaurant} />{locked && <RegistrationNotice />}<label className="menu-category-field">Enter categories as a comma separated list<textarea value={categoryInput} onChange={(event) => onInput(event.target.value)} placeholder="Starters, Main dishes, Drinks, Desserts" autoFocus disabled={locked} /></label>{error && <p className="menu-error" role="alert">{error}</p>}<button className="menu-primary-button" type="button" onClick={onCreate} disabled={locked}>Create <Icon name="arrow" /></button></> }
function CategoryConfirmation({ error, isSaving, onEdit, onSubmit }: { error: string | null; isSaving: boolean; onEdit: () => void; onSubmit: () => void }) { return <><p className="eyebrow">Check before creating</p><h2 id="menu-modal-title">Have you checked the spellings?</h2><p className="menu-confirmation-copy">Once created, these categories will be available for your menu items.</p>{error && <p className="menu-error" role="alert">{error}</p>}<div className="menu-confirmation-actions"><button className="menu-secondary-button" type="button" onClick={onEdit} disabled={isSaving}>No, let me edit</button><button className="menu-primary-button" type="button" onClick={onSubmit} disabled={isSaving}>{isSaving ? 'Creating…' : 'Yes, create'} <Icon name="arrow" /></button></div></> }
function MenuItemsForm({ restaurant, input, items, error, locked, isSaving, onChangeRestaurant, onInput, onAdd, onRemove, onSubmit }: { restaurant: SelectedVendor | null; input: string; items: MenuItemPayload[]; error: string | null; locked: boolean; isSaving: boolean; onChangeRestaurant: () => void; onInput: (value: string) => void; onAdd: () => void; onRemove: (index: number) => void; onSubmit: () => void }) { return <><p className="eyebrow">Menu items</p><h2 id="menu-modal-title">Add menu items</h2><RestaurantSummary restaurant={restaurant} onChange={onChangeRestaurant} />{locked && <RegistrationNotice />}<label className="menu-category-field">Paste menu items as a JSON list<textarea value={input} onChange={(event) => onInput(event.target.value)} placeholder={'[\n  {\n    "name": "Jollof Rice",\n    "price": "45",\n    "description": "Jollof rice served with chicken",\n    "preparationTime": "20 minutes",\n    "category": "Main dishes"\n  }\n]'} disabled={locked} /></label><p className="menu-json-hint">Each item requires name, price, description, preparationTime, and category.</p>{error && <p className="menu-error" role="alert">{error}</p>}<button className="menu-secondary-button add-menu-items-button" type="button" onClick={onAdd} disabled={isSaving || locked}>Add menu items</button>{items.length > 0 && <div className="pending-menu-items"><div><strong>Pending items</strong><span>{items.length} added</span></div>{items.map((item, index) => <article key={`${item.name}-${index}`}><div><strong>{item.name}</strong><p>{item.category} · GH₵{item.price}</p><small>{item.description}</small><em>Preparation: {item.preparationTime}</em></div><button type="button" onClick={() => onRemove(index)} disabled={isSaving || locked}>Remove</button></article>)}</div>}<button className="menu-primary-button" type="button" onClick={onSubmit} disabled={isSaving || locked || !items.length}>{isSaving ? 'Saving menu items…' : `Save ${items.length || ''} menu item${items.length === 1 ? '' : 's'}`} <Icon name="arrow" /></button></> }
