import { useState } from 'react'
import { currency, lowStockThreshold, type Catalog, type Product } from '../Product catalog management/catalog'
import { getOrderStatus, loadOrders, orderStatuses } from '../Product catalog management/orders'
import './dashboard.css'

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

export default function InventoryDashboard({ catalog }: { catalog: Catalog }) {
  const [orders] = useState(loadOrders)
  const salesOrders = orders.filter((order) => getOrderStatus(order) !== 'Cancelled')
  const sales = salesOrders.reduce((total, order) => total + order.total, 0)
  const tracked = catalog.products.filter((product): product is Product & { stock: number } =>
    typeof product.stock === 'number'
  )
  const needsStock = tracked
    .filter(({ stock }) => stock <= lowStockThreshold)
    .sort((a, b) => a.stock - b.stock)
  const units = tracked.reduce((total, product) => total + product.stock, 0)

  return (
    <div className="inventory-dashboard">
      <dl className="dashboard-metrics">
        <div className="panel">
          <dt>Demo sales</dt>
          <dd>{currency.format(sales)}</dd>
          <small>Excludes cancelled orders</small>
        </div>
        <div className="panel"><dt>Orders</dt><dd>{orders.length}</dd></div>
        <div className="panel">
          <dt>Units in stock</dt>
          <dd>{units}</dd>
          <small>{tracked.length} of {catalog.products.length} products tracked</small>
        </div>
        <div className="panel"><dt>Low or out of stock</dt><dd>{needsStock.length}</dd></div>
      </dl>

      <div className="dashboard-panels">
        <section className="panel">
          <h2>Orders by status</h2>
          {orders.length === 0 ? <p>No demo orders yet.</p> : (
            <ul className="dashboard-list">
              {orderStatuses.map((status) => {
                const count = orders.filter((order) => getOrderStatus(order) === status).length
                return (
                  <li key={status} className="dashboard-bar">
                    <span>{status}</span>
                    <span className="dashboard-bar-track" aria-hidden="true">
                      <span style={{ width: `${count / orders.length * 100}%` }} />
                    </span>
                    <strong>{count}</strong>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
        <section className="panel">
          <h2>Stock alerts</h2>
          {needsStock.length ? (
            <ul className="dashboard-list">
              {needsStock.map(({ id, name, stock }) => (
                <li key={id} className="dashboard-row">
                  <strong>{name}</strong>
                  <span>{stock === 0 ? 'Out of stock' : `${stock} left`}</span>
                </li>
              ))}
            </ul>
          ) : <p>{tracked.length ? 'No tracked products are low or out of stock.' : 'No stock counts have been entered.'}</p>}
        </section>
      </div>

      <section className="panel">
        <h2>Recent orders</h2>
        {orders.length ? (
          <ul className="dashboard-list">
            {orders.slice(0, 5).map((order) => (
              <li key={order.id} className="dashboard-row">
                <span>#{order.id}</span>
                <span>{dateFormat.format(new Date(order.placedAt))}</span>
                <span>{getOrderStatus(order)}</span>
                <strong>{currency.format(order.total)}</strong>
              </li>
            ))}
          </ul>
        ) : <p>No demo orders yet.</p>}
      </section>
    </div>
  )
}
