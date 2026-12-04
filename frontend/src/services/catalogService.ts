import type { Category, Product } from '../pages/Product catalog management/catalog'

export type StorefrontProduct = Product & { categories: Category[] }

export async function loadStorefrontProducts(signal: AbortSignal): Promise<StorefrontProduct[]> {
  const response = await fetch('/api/products', { signal })
  if (!response.ok) throw new Error('Could not load products')

  const products: Omit<StorefrontProduct, 'categoryId'>[] = await response.json()
  return products.map(({ id, name, description, price, categories }) => ({
    id,
    name,
    description: description ?? '',
    price,
    categoryId: null,
    categories,
  }))
}
