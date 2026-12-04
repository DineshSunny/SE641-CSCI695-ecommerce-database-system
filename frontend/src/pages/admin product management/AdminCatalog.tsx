import { useState, type FormEvent } from 'react'
import { currency, type Catalog, type Category, type Product } from '../Product catalog management/catalog'
import './admin.css'
import AdminInventory from './AdminInventory'
import AdminOrders from './AdminOrders'
import InventoryDashboard from '../Inventory dashboard/InventoryDashboard'

type Props = {
  catalog: Catalog
  onSave: (catalog: Catalog) => void
  onBack: () => void
  onSignOut: () => void
}

export default function AdminCatalog({ catalog, onSave, onBack, onSignOut }: Props) {
  const [tab, setTab] = useState<'products' | 'categories' | 'inventory' | 'orders' | 'dashboard'>('products')
  const [product, setProduct] = useState<Product | null>(null)
  const [category, setCategory] = useState<Category | null>(null)
  const [feedback, setFeedback] = useState({ error: false, text: '' })

  function commit(next: Catalog, message: string) {
    try {
      onSave(next)
      setFeedback({ error: false, text: message })
      return true
    } catch {
      setFeedback({ error: true, text: 'Changes could not be saved in this browser.' })
      return false
    }
  }

  function submitProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name')).trim()
    const description = String(data.get('description')).trim()
    const price = Number(data.get('price'))
    const categoryId = Number(data.get('category')) || null
    if (!name || !description || !Number.isFinite(price) || price < 0) {
      setFeedback({ error: true, text: 'Enter a product name, description, and valid price.' })
      return
    }
    const nextProduct = {
      ...product,
      id: product?.id ?? Math.max(0, ...catalog.products.map(({ id }) => id)) + 1,
      name,
      description,
      price,
      categoryId,
    }
    const products = product
      ? catalog.products.map((item) => item.id === product.id ? nextProduct : item)
      : [...catalog.products, nextProduct]
    if (commit({ ...catalog, products }, 'Product saved.')) {
      form.reset()
      setProduct(null)
    }
  }

  function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const name = String(new FormData(form).get('name')).trim()
    if (!name || catalog.categories.some((item) =>
      item.id !== category?.id && item.name.toLowerCase() === name.toLowerCase()
    )) {
      setFeedback({ error: true, text: 'Enter a unique category name.' })
      return
    }
    const nextCategory = {
      id: category?.id ?? Math.max(0, ...catalog.categories.map(({ id }) => id)) + 1,
      name,
    }
    const categories = category
      ? catalog.categories.map((item) => item.id === category.id ? nextCategory : item)
      : [...catalog.categories, nextCategory]
    if (commit({ ...catalog, categories }, 'Category saved.')) {
      form.reset()
      setCategory(null)
    }
  }

  function removeProduct(item: Product) {
    if (!window.confirm(`Delete "${item.name}" from the catalog?`)) return
    const products = catalog.products.filter(({ id }) => id !== item.id)
    if (commit({ ...catalog, products }, 'Product deleted.') && product?.id === item.id) {
      setProduct(null)
    }
  }

  function removeCategory(item: Category) {
    if (catalog.products.some(({ categoryId }) => categoryId === item.id)) {
      setFeedback({ error: true, text: 'Reassign or unassign its products before deleting this category.' })
      return
    }
    if (!window.confirm(`Delete the category "${item.name}"?`)) return
    const categories = catalog.categories.filter(({ id }) => id !== item.id)
    if (commit({ ...catalog, categories }, 'Category deleted.') && category?.id === item.id) {
      setCategory(null)
    }
  }

  return (
    <main className="catalog-admin">
      <div className="admin-actions">
        <button className="back-navigation" type="button" onClick={onBack}>← Back to catalog</button>
        <button type="button" onClick={onSignOut}>Sign out</button>
      </div>
      <h1>{{
        products: 'Catalog management',
        categories: 'Catalog management',
        orders: 'Order management',
        inventory: 'Inventory management',
        dashboard: 'Sales and inventory dashboard',
      }[tab]}</h1>
      <div className="admin-actions" aria-label="Catalog management sections" role="group">
        <button type="button" aria-pressed={tab === 'products'} onClick={() => setTab('products')}>Products</button>
        <button type="button" aria-pressed={tab === 'categories'} onClick={() => setTab('categories')}>Categories</button>
        <button type="button" aria-pressed={tab === 'inventory'} onClick={() => setTab('inventory')}>Inventory</button>
        <button type="button" aria-pressed={tab === 'orders'} onClick={() => setTab('orders')}>Orders</button>
        <button type="button" aria-pressed={tab === 'dashboard'} onClick={() => setTab('dashboard')}>Dashboard</button>
      </div>
      {(tab === 'products' || tab === 'categories') && <div role={feedback.error ? 'alert' : 'status'}>{feedback.text}</div>}
      {tab === 'dashboard' ? (
        <InventoryDashboard catalog={catalog} />
      ) : tab === 'orders' ? (
        <AdminOrders />
      ) : tab === 'inventory' ? (
        <AdminInventory catalog={catalog} onSave={onSave} />
      ) : tab === 'products' ? (
        <div className="admin-layout">
          <form className="panel admin-form" key={product?.id ?? 'new-product'} onSubmit={submitProduct}>
            <h2>{product ? 'Edit product' : 'Add product'}</h2>
            <label>Name<input name="name" defaultValue={product?.name} required maxLength={100} /></label>
            <label>Description<textarea name="description" defaultValue={product?.description} required maxLength={1000} /></label>
            <label>Price (USD)<input name="price" type="number" min="0" step="0.01" defaultValue={product?.price} required /></label>
            <label>Category
              <select name="category" defaultValue={product?.categoryId ?? ''}>
                <option value="">Uncategorized</option>
                {catalog.categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <div className="admin-actions">
              <button className="primary" type="submit">Save product</button>
              {product && <button type="button" onClick={() => setProduct(null)}>Cancel</button>}
            </div>
          </form>
          <section className="panel">
            <h2>Products</h2>
            {catalog.products.length === 0 && <p>No products yet.</p>}
            <ul className="admin-list">
              {catalog.products.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.name}</strong>
                    <div>{currency.format(item.price)} · {catalog.categories.find(({ id }) => id === item.categoryId)?.name ?? 'Uncategorized'}</div>
                  </div>
                  <div className="admin-actions">
                    <button type="button" aria-label={`Edit ${item.name}`} onClick={() => setProduct(item)}>Edit</button>
                    <button type="button" aria-label={`Delete ${item.name}`} onClick={() => removeProduct(item)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : (
        <div className="admin-layout">
          <form className="panel admin-form" key={category?.id ?? 'new-category'} onSubmit={submitCategory}>
            <h2>{category ? 'Edit category' : 'Add category'}</h2>
            <label>Name<input name="name" defaultValue={category?.name} required maxLength={100} /></label>
            <div className="admin-actions">
              <button className="primary" type="submit">Save category</button>
              {category && <button type="button" onClick={() => setCategory(null)}>Cancel</button>}
            </div>
          </form>
          <section className="panel">
            <h2>Categories</h2>
            {catalog.categories.length === 0 && <p>No categories yet.</p>}
            <ul className="admin-list">
              {catalog.categories.map((item) => (
                <li key={item.id}>
                  <strong>{item.name}</strong>
                  <div className="admin-actions">
                    <button type="button" aria-label={`Edit ${item.name}`} onClick={() => setCategory(item)}>Edit</button>
                    <button type="button" aria-label={`Delete ${item.name}`} onClick={() => removeCategory(item)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </main>
  )
}
