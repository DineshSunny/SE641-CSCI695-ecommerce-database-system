import { useState } from 'react'
import { currency } from '../Product catalog management/catalog'
import {
  getOrderStatus, loadOrders, orderStatuses, updateOrderStatus, type OrderStatus,
} from '../Product catalog management/orders'

const orderDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

export default function AdminOrders() {
  const [orders, setOrders] = useState(loadOrders)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [feedback, setFeedback] = useState({ error: false, text: '' })
  const matchingOrders = orders.filter((order) =>
    order.id.toLowerCase().includes(query.trim().replace(/^#/, '').toLowerCase()) &&
    (!filter || getOrderStatus(order) === filter)
  )

  function saveStatus(id: string, value: FormDataEntryValue | null) {
    const status = orderStatuses.find((item) => item === value)
    if (!status) return
    try {
      setOrders(updateOrderStatus(id, status))
      setFeedback({ error: false, text: `Order status updated to ${status}.` })
    } catch {
      setFeedback({ error: true, text: 'Order status could not be saved in this browser.' })
    }
  }

  return (
    <section className="panel inventory-panel" aria-label="Demo orders">
      <div className="admin-actions">
        <label className="inventory-search">
          Search by order number
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="inventory-search">
          Filter by status
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="">All statuses</option>
            {orderStatuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      <div role={feedback.error ? 'alert' : 'status'}>{feedback.text}</div>
      {matchingOrders.length === 0 && <p>{orders.length ? 'No matching orders.' : 'No demo orders yet.'}</p>}
      <ul className="admin-list admin-orders">
        {matchingOrders.map((order) => {
          const status: OrderStatus = getOrderStatus(order)
          return (
            <li key={order.id}>
              <details>
                <summary>
                  <strong>Order #{order.id}</strong>
                  <span>{orderDate.format(new Date(order.placedAt))} · {currency.format(order.total)} · {status}</span>
                </summary>
                <ul>
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.quantity} × {item.name} · {currency.format(item.price * item.quantity)}
                    </li>
                  ))}
                </ul>
                <form className="inventory-stock-form" onSubmit={(event) => {
                  event.preventDefault()
                  saveStatus(order.id, new FormData(event.currentTarget).get('status'))
                }}>
                  <label>
                    Status
                    <select name="status" key={status} defaultValue={status} aria-label={`Status for order ${order.id}`}>
                      {orderStatuses.map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                  <button className="primary" type="submit">Save status</button>
                </form>
              </details>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
