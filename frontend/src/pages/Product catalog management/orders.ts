export const orderStatuses = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as const
export type OrderStatus = (typeof orderStatuses)[number]

export type Order = {
  id: string
  placedAt: string
  total: number
  status?: OrderStatus
  items: { id: number; name: string; price: number; quantity: number }[]
}

const storageKey = 'ecommerce.demo-orders.v1'

export function getOrderStatus(order: Order): OrderStatus {
  return order.status && orderStatuses.includes(order.status) ? order.status : 'Placed'
}

export function updateOrderStatus(id: string, status: OrderStatus): Order[] {
  const orders = loadOrders()
  if (!orders.some((order) => order.id === id)) throw new Error('Order not found')
  const updated = orders.map((order) => order.id === id ? { ...order, status } : order)
  localStorage.setItem(storageKey, JSON.stringify(updated))
  return updated
}

function isOrder(value: unknown): value is Order {
  if (!value || typeof value !== 'object') return false
  const order = value as Partial<Order>
  return typeof order.id === 'string' &&
    typeof order.placedAt === 'string' && Number.isFinite(Date.parse(order.placedAt)) &&
    Number.isFinite(order.total) && Array.isArray(order.items) &&
    order.items.every((item) => item && Number.isInteger(item.id) &&
      typeof item.name === 'string' && Number.isFinite(item.price) &&
      Number.isInteger(item.quantity) && item.quantity > 0)
}

export function loadOrders(): Order[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(data) ? data.filter(isOrder) : []
  } catch {
    return []
  }
}

export function saveOrder(order: Order): Order[] {
  const orders = [order, ...loadOrders()]
  localStorage.setItem(storageKey, JSON.stringify(orders))
  return orders
}
