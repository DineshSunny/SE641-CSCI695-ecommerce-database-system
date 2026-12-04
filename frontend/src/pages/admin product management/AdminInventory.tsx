import { useState, type FormEvent } from 'react'
import { lowStockThreshold, type Catalog, type Product } from '../Product catalog management/catalog'

type Props = {
  catalog: Catalog
  onSave: (catalog: Catalog) => void
}

function stockStatus(stock: number | undefined) {
  if (stock === undefined) return 'Untracked'
  if (stock === 0) return 'Out of stock'
  if (stock <= lowStockThreshold) return 'Low stock'
  return 'In stock'
}

export default function AdminInventory({ catalog, onSave }: Props) {
  const [query, setQuery] = useState('')
  const [feedback, setFeedback] = useState({ error: false, text: '' })
  const products = catalog.products.filter(({ name }) =>
    name.toLowerCase().includes(query.trim().toLowerCase())
  )

  function updateStock(event: FormEvent<HTMLFormElement>, product: Product) {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('stock')
    const stock = Number(value)
    if (typeof value !== 'string' || !value.trim() || !Number.isSafeInteger(stock) || stock < 0) {
      setFeedback({ error: true, text: 'Enter a whole stock quantity of zero or more.' })
      return
    }

    try {
      onSave({
        ...catalog,
        products: catalog.products.map((item) => item.id === product.id ? { ...item, stock } : item),
      })
      setFeedback({ error: false, text: `Stock updated for ${product.name}.` })
    } catch {
      setFeedback({ error: true, text: 'Stock could not be saved in this browser.' })
    }
  }

  return (
    <section className="panel inventory-panel">
      <h2>Inventory</h2>
      <p>Set stock counts manually. Low stock means 1–{lowStockThreshold} units.</p>
      <label className="inventory-search">
        Search inventory
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div role={feedback.error ? 'alert' : 'status'}>{feedback.text}</div>
      {products.length === 0 && <p>No matching products.</p>}
      <ul className="admin-list">
        {products.map((product) => (
          <li key={product.id}>
            <div>
              <strong>{product.name}</strong>
              <div>{stockStatus(product.stock)}{product.stock === undefined ? '' : ` · ${product.stock} units`}</div>
            </div>
            <form className="inventory-stock-form" onSubmit={(event) => updateStock(event, product)}>
              <label>
                Stock quantity
                <input
                  key={product.stock ?? 'untracked'}
                  aria-label={`Stock quantity for ${product.name}`}
                  name="stock"
                  type="number"
                  min="0"
                  max={Number.MAX_SAFE_INTEGER}
                  step="1"
                  defaultValue={product.stock}
                  required
                />
              </label>
              <button className="primary" type="submit" aria-label={`Save stock for ${product.name}`}>Save stock</button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  )
}
