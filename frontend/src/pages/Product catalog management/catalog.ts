export type Product = {
  id: number
  name: string
  description: string
  price: number
  categoryId: number | null
  stock?: number
}

export type Category = { id: number; name: string }
export type Catalog = { products: Product[]; categories: Category[] }
export const lowStockThreshold = 5

const initialCatalog: Catalog = {
  categories: [{ id: 1, name: 'Accessories' }],
  products: [
    {
      id: 1,
      name: 'Wireless Mouse',
      description: 'A compact wireless mouse with an adjustable sensitivity setting.',
      price: 24.99,
      categoryId: 1,
    },
    {
      id: 2,
      name: 'Mechanical Keyboard',
      description: 'A wired keyboard with tactile switches and backlit keys.',
      price: 69.99,
      categoryId: 1,
    },
    {
      id: 3,
      name: 'USB-C Hub',
      description: 'Connect an HDMI display and USB accessories through one USB-C port.',
      price: 39.99,
      categoryId: 1,
    },
  ],
}

const storageKey = 'ecommerce.catalog.v1'

export const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export function loadCatalog(): Catalog {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (saved && Array.isArray(saved.products) && Array.isArray(saved.categories)) return saved
  } catch {
    // Use the initial catalog when browser storage is unavailable.
  }
  return initialCatalog
}

export function saveCatalog(catalog: Catalog) {
  localStorage.setItem(storageKey, JSON.stringify(catalog))
}
