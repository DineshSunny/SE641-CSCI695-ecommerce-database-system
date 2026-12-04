import { useEffect, useState, type FormEvent } from 'react'
import { loadStorefrontProducts, type StorefrontProduct } from '../../services/catalogService'
import { getOrderStatus, loadOrders, saveOrder, type Order } from './orders'
import AdminCatalog from '../admin product management/AdminCatalog'
import AdminLogin from '../admin product management/AdminLogin'
import { currency, loadCatalog, saveCatalog, type Catalog, type Product } from './catalog'

type CartItem = {
  product: Product
  quantity: number
}

const orderDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

export default function App() {
  const [catalog, setCatalog] = useState(loadCatalog)
  const [storefrontProducts, setStorefrontProducts] = useState<StorefrontProduct[] | null>(null)
  const [catalogError, setCatalogError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    void loadStorefrontProducts(controller.signal)
      .then(setStorefrontProducts)
      .catch(() => {
        if (!controller.signal.aborted) setCatalogError(true)
      })
    return () => controller.abort()
  }, [])

  const [showAdmin, setShowAdmin] = useState(false)
  const [adminSignedIn, setAdminSignedIn] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  const [cart, setCart] = useState<CartItem[]>([])
  const [showCart, setShowCart] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null)
  const [orders, setOrders] = useState(loadOrders)
  const [showOrders, setShowOrders] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [checkoutError, setCheckoutError] = useState('')

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  const cartSubtotal = cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  )

  function addToCart(product: Product) {
    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => item.product.id === product.id)

      if (!existingItem) {
        return [...currentCart, { product, quantity: 1 }]
      }

      return currentCart.map((item) =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      )
    })
  }

  function decreaseQuantity(productId: number) {
    setCart((currentCart) =>
      currentCart.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.max(1, item.quantity - 1) }
          : item,
      ),
    )
  }

  function removeFromCart(productId: number) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.product.id !== productId),
    )
  }

  const query = search.trim().toLowerCase()
  const matchingProducts = (storefrontProducts ?? []).filter((product) =>
    product.name.toLowerCase().includes(query),
  )

  function placeDemoOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (cart.length === 0) return

    const order: Order = {
      id: crypto.randomUUID(),
      placedAt: new Date().toISOString(),
      total: cartSubtotal,
      items: cart.map(({ product, quantity }) => ({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity,
      })),
    }

    try {
      setOrders(saveOrder(order))
    } catch {
      setCheckoutError('Your order could not be saved in this browser. Please try again.')
      return
    }
    setCheckoutError('')
    setConfirmedOrder(order)
    setCart([])
    setShowCheckout(false)
    setShowCart(false)
    setSelectedProduct(null)
  }

  function openCatalog() {
    setShowAdmin(false)
    setSelectedProduct(null)
    setShowCart(false)
    setShowCheckout(false)
    setConfirmedOrder(null)
    setShowOrders(false)
    setSelectedOrder(null)
  }

  function openOrders(order: Order | null = null) {
    openCatalog()
    setOrders(loadOrders())
    setShowOrders(true)
    setSelectedOrder(order)
  }

  function renderPage() {
    if (showAdmin) {
      return adminSignedIn ? (
        <AdminCatalog
          catalog={catalog}
          onSave={updateCatalog}
          onBack={openCatalog}
          onSignOut={() => setAdminSignedIn(false)}
        />
      ) : (
        <AdminLogin onSignIn={() => setAdminSignedIn(true)} onBack={openCatalog} />
      )
    }

    if (showOrders) {
      return (
        <main>
          {selectedOrder ? (
            <>
              <button className="back-navigation" type="button" onClick={() => setSelectedOrder(null)}>
                ← Back to orders
              </button>
              <h1>Order details</h1>
              <p>Order #{selectedOrder.id}</p>
              <p>{orderDate.format(new Date(selectedOrder.placedAt))} · {getOrderStatus(selectedOrder)} · Demo order</p>
              <section className="panel">
                <h2>Items ordered</h2>
                <ul className="order-list">
                  {selectedOrder.items.map((item) => (
                    <li className="order-row" key={item.id}>
                      <div>
                        <strong>{item.name}</strong>
                        <div>{item.quantity} × {currency.format(item.price)}</div>
                      </div>
                      <strong>{currency.format(item.price * item.quantity)}</strong>
                    </li>
                  ))}
                </ul>
                <p className="subtotal"><span>Order total</span><strong>{currency.format(selectedOrder.total)}</strong></p>
              </section>
            </>
          ) : (
            <>
              <button className="back-navigation" type="button" onClick={openCatalog}>
                ← Back to catalog
              </button>
              <h1>Order history</h1>
              {orders.length === 0 ? (
                <section className="panel">
                  <h2>No orders yet</h2>
                  <button className="primary" type="button" onClick={openCatalog}>Browse products</button>
                </section>
              ) : (
                <ul className="order-list panel">
                  {orders.map((order) => (
                    <li className="order-row" key={order.id}>
                      <div>
                        <strong>Order #{order.id}</strong>
                        <div>{orderDate.format(new Date(order.placedAt))} · {getOrderStatus(order)} · Demo order</div>
                      </div>
                      <strong>{currency.format(order.total)}</strong>
                      <button type="button" aria-label={`View order ${order.id}`} onClick={() => setSelectedOrder(order)}>
                        View details
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </main>
      )
    }

    if (confirmedOrder !== null) {
      return (
        <main className="checkout">
          <h1>Demo order confirmed</h1>
          <p>Order total: {currency.format(confirmedOrder.total)}</p>
          <div className="product-actions">
            <button className="primary" type="button" onClick={() => openOrders(confirmedOrder)}>
              View order details
            </button>
            <button type="button" onClick={openCatalog}>Continue shopping</button>
          </div>
        </main>
      )
    }

    if (showCheckout && cart.length > 0) {
      return (
        <main className="checkout">
          <button type="button" onClick={() => setShowCheckout(false)}>
            Back to cart
          </button>
          <h1>Checkout</h1>
          <p>This is a local demo. Use sample shipping details.</p>
          <div className="checkout-layout">
          <section className="panel summary" aria-labelledby="order-summary">
            <h2 id="order-summary">Order summary</h2>
            <ul>
              {cart.map(({ product, quantity }) => (
                <li key={product.id}>
                  {quantity} × {product.name} · {currency.format(product.price * quantity)}
                </li>
              ))}
            </ul>
            <p><strong>Demo total: {currency.format(cartSubtotal)}</strong></p>
          </section>
          <form className="panel" onSubmit={placeDemoOrder}>
            <fieldset>
              <legend>Shipping information</legend>
              <label>Full name<input name="name" autoComplete="shipping name" required /></label>
              <label>Email<input name="email" type="email" autoComplete="email" required /></label>
              <label>Street address<input name="address" autoComplete="shipping street-address" required /></label>
              <label>City<input name="city" autoComplete="shipping address-level2" required /></label>
              <label>State or region<input name="region" autoComplete="shipping address-level1" required /></label>
              <label>Postal code<input name="postal-code" autoComplete="shipping postal-code" required /></label>
              <label>Country<input name="country" autoComplete="shipping country-name" required /></label>
            </fieldset>
            {checkoutError && <p role="alert">{checkoutError}</p>}
            <button className="primary" type="submit">Place demo order</button>
          </form>
          </div>
        </main>
      )
    }

    if (showCart) {
      return (
        <main>
          <button className="back-navigation" type="button" onClick={() => setShowCart(false)}>
            ← {selectedProduct ? 'Back to product' : 'Back to catalog'}
          </button>

          <h1>Shopping Cart</h1>

          {cart.length === 0 ? (
            <section className="panel">
              <h2>Your cart is empty</h2>
              <button className="primary" type="button" onClick={openCatalog}>Browse products</button>
            </section>
          ) : (
            <div className="cart-layout">
              <ul className="cart-items panel">
                {cart.map(({ product, quantity }) => (
                  <li key={product.id}>
                    <h2>{product.name}</h2>
                    <p>{currency.format(product.price)} each</p>

                    <div className="cart-actions">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${product.name}`}
                      disabled={quantity === 1}
                      onClick={() => decreaseQuantity(product.id)}
                    >
                      −
                    </button>
                    <span aria-label={`Quantity: ${quantity}`}>{quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${product.name}`}
                      onClick={() => addToCart(product)}
                    >
                      +
                    </button>
                    <button
                      className="back"
                      type="button"
                      aria-label={`Remove ${product.name} from cart`}
                      onClick={() => removeFromCart(product.id)}
                    >
                      Remove
                    </button>
                    </div>
                    <strong className="line-total">{currency.format(product.price * quantity)}</strong>
                  </li>
                ))}
              </ul>

              <section className="panel summary">
                <h2>Order summary</h2>
                <p>{cartCount} {cartCount === 1 ? 'item' : 'items'}</p>
                <p className="subtotal"><span>Subtotal</span><strong>{currency.format(cartSubtotal)}</strong></p>
                <button className="primary" type="button" onClick={() => setShowCheckout(true)}>
                  Proceed to checkout
                </button>
              </section>
            </div>
          )}
        </main>
      )
    }

    if (selectedProduct) {
      return (
        <main>
          <button className="back-navigation" type="button" onClick={openCatalog}>
            ← Back to catalog
          </button>
          <section className="panel product-detail">
          <h1>{selectedProduct.name}</h1>
          <p>{selectedProduct.description}</p>
          <p><strong>{currency.format(selectedProduct.price)}</strong></p>
          <button className="primary" type="button" onClick={() => addToCart(selectedProduct)}>
            Add to cart
          </button>
          </section>
        </main>
      )
    }

    return (
      <main>
        <section className="catalog-header">
        <h1>E-Commerce Management System</h1>
        <label htmlFor="product-search">Search products</label>
        <input
          id="product-search"
          type="search"
          placeholder="Search by product name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        </section>

        {catalogError ? (
          <p role="alert">Could not load products. Check that the backend is running and refresh the page.</p>
        ) : storefrontProducts === null ? (
          <p role="status">Loading products…</p>
        ) : matchingProducts.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <ul className="product-grid">
            {matchingProducts.map((product) => (
              <li className="panel product-card" key={product.id}>
                <h2>{product.name}</h2>
                <p>{product.description}</p>
                <strong>{currency.format(product.price)}</strong>
                <div className="product-actions">
                  <button
                    type="button"
                    aria-label={`View details for ${product.name}`}
                    onClick={() => setSelectedProduct(product)}
                  >
                    View details
                  </button>
                  <button
                    className="primary"
                    type="button"
                    aria-label={`Add to cart: ${product.name}`}
                    onClick={() => addToCart(product)}
                  >
                    Add to cart
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    )
  }

  function updateCatalog(next: Catalog) {
    saveCatalog(next)
    setCatalog(next)
    setCart((currentCart) => currentCart.flatMap((item) => {
      const product = next.products.find(({ id }) => id === item.product.id)
      return product ? [{ ...item, product }] : []
    }))
  }

  return (
    <>
      <header className="site-header">
        <nav aria-label="Store navigation">
          <button className="brand" type="button" onClick={openCatalog}>E-Commerce</button>
          {!showAdmin && <div className="header-actions">
          <button type="button" onClick={() => openOrders()}>Orders</button>
          <button className="cart-button" type="button" onClick={() => {
            setShowAdmin(false)
            setConfirmedOrder(null)
            setShowOrders(false)
            setSelectedOrder(null)
            setShowCheckout(false)
            setShowCart(true)
          }}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 3h3l3 12h11l3-9H6" />
              <circle cx="9" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
            Cart <span className="count">{cartCount}</span>
          </button>
          </div>}
          <button className="admin-nav-button" type="button" onClick={() => {
            openCatalog()
            setShowAdmin(true)
          }}>Admin</button>
        </nav>
      </header>
      {renderPage()}
    </>
  )
}
