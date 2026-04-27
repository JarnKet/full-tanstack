import { createFileRoute } from '@tanstack/react-router'
import { Store } from '@tanstack/store'
import { useStore } from '@tanstack/react-store'

export const Route = createFileRoute('/demo/tanstack-store')({
  component: TanStackStoreDemo,
})

type Product = { id: number; name: string; price: number; emoji: string; category: string }
type CartItem = { product: Product; qty: number }
type CartState = { items: Record<number, CartItem>; lastAction: string }

const PRODUCTS: Array<Product> = [
  { id: 1, name: 'Mechanical Keyboard', price: 149, emoji: '⌨️', category: 'Peripherals' },
  { id: 2, name: 'USB-C Hub', price: 59, emoji: '🔌', category: 'Peripherals' },
  { id: 3, name: 'Monitor Stand', price: 89, emoji: '🖥️', category: 'Desk' },
  { id: 4, name: 'Webcam 4K', price: 199, emoji: '📷', category: 'Video' },
  { id: 5, name: 'Noise-Cancel Headphones', price: 279, emoji: '🎧', category: 'Audio' },
  { id: 6, name: 'Ergonomic Mouse', price: 79, emoji: '🖱️', category: 'Peripherals' },
]

const STORAGE_KEY = 'tanstack-store-demo-cart'

function loadPersistedCart(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartState) : { items: {}, lastAction: '' }
  } catch {
    return { items: {}, lastAction: '' }
  }
}

const cartStore = new Store<CartState>(loadPersistedCart())

cartStore.subscribe(() => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cartStore.state))
  } catch {}
})

function addToCart(product: Product) {
  cartStore.setState((state) => {
    const existing = state.items[product.id]
    return {
      ...state,
      lastAction: `Added ${product.name}`,
      items: {
        ...state.items,
        [product.id]: { product, qty: existing ? existing.qty + 1 : 1 },
      },
    }
  })
}

function removeFromCart(productId: number) {
  cartStore.setState((state) => {
    const next = { ...state.items }
    const item = next[productId]
    if (!item) return state
    if (item.qty > 1) {
      next[productId] = { ...item, qty: item.qty - 1 }
    } else {
      delete next[productId]
    }
    return { ...state, lastAction: `Removed ${item.product.name}`, items: next }
  })
}

function clearCart() {
  cartStore.setState((state) => ({ ...state, items: {}, lastAction: 'Cart cleared' }))
}

function CartSidebar() {
  const items = useStore(cartStore, (s) => Object.values(s.items))
  const lastAction = useStore(cartStore, (s) => s.lastAction)
  const total = items.reduce((sum, { product, qty }) => sum + product.price * qty, 0)
  const count = items.reduce((sum, { qty }) => sum + qty, 0)

  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-black/50 p-5 backdrop-blur-md shadow-xl">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold text-white">
          Cart{' '}
          {count > 0 && (
            <span className="ml-1 rounded-full bg-green-500/80 px-2 py-0.5 text-xs text-black font-bold">
              {count}
            </span>
          )}
        </h2>
        {items.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-white/40 hover:text-red-400 transition"
          >
            Clear
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-white/30 italic">Empty — add some items</p>
      ) : (
        <ul className="space-y-2 flex-1">
          {items.map(({ product, qty }) => (
            <li key={product.id} className="flex items-center gap-2 text-sm">
              <span className="text-lg">{product.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="truncate text-white/80">{product.name}</p>
                <p className="text-white/40">${product.price} × {qty}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => removeFromCart(product.id)}
                  className="h-6 w-6 rounded border border-white/20 text-white/60 hover:bg-white/10 transition text-xs"
                >
                  −
                </button>
                <button
                  onClick={() => addToCart(product)}
                  className="h-6 w-6 rounded border border-white/20 text-white/60 hover:bg-white/10 transition text-xs"
                >
                  +
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {items.length > 0 && (
        <div className="mt-4 border-t border-white/10 pt-4">
          <div className="flex justify-between text-white font-semibold">
            <span>Total</span>
            <span>${total.toLocaleString()}</span>
          </div>
          <button className="mt-3 w-full rounded-lg bg-green-500 py-2 text-sm font-semibold text-black hover:bg-green-400 transition">
            Checkout
          </button>
        </div>
      )}

      {lastAction && (
        <p className="mt-3 text-xs text-white/30 italic">{lastAction}</p>
      )}
    </div>
  )
}

function ProductGrid() {
  const cartItems = useStore(cartStore, (s) => s.items)

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {PRODUCTS.map((product) => {
        const inCart = cartItems[product.id]?.qty ?? 0
        return (
          <button
            key={product.id}
            onClick={() => addToCart(product)}
            className="group relative rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-green-500/40 hover:bg-white/10 focus:outline-none"
          >
            {inCart > 0 && (
              <span className="absolute right-2 top-2 rounded-full bg-green-500/80 px-1.5 py-0.5 text-xs font-bold text-black">
                {inCart}
              </span>
            )}
            <div className="mb-2 text-3xl">{product.emoji}</div>
            <p className="text-sm font-medium text-white/90 leading-tight">{product.name}</p>
            <p className="mt-1 text-xs text-white/40">{product.category}</p>
            <p className="mt-2 font-semibold text-green-400">${product.price}</p>
          </button>
        )
      })}
    </div>
  )
}

function TanStackStoreDemo() {
  return (
    <div
      className="flex min-h-screen items-start justify-center p-6 pt-12"
      style={{
        backgroundImage:
          'radial-gradient(50% 50% at 95% 5%, #22c55e 0%, #14532d 70%, #020f07 100%)',
      }}
    >
      <div className="w-full max-w-3xl">
        <div className="mb-6">
          <span className="rounded-full border border-green-500/40 bg-green-500/20 px-3 py-1 text-xs font-bold uppercase tracking-widest text-green-400 shadow-[0_0_12px_#22c55e44]">
            STORE
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white">TanStack Store</h1>
          <p className="mt-1 text-white/60">
            Reactive state shared across components — no Context Provider needed.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_260px]">
          <div className="rounded-2xl border border-white/10 bg-black/50 p-5 backdrop-blur-md shadow-xl">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/50">
              Products
            </h2>
            <ProductGrid />
          </div>
          <CartSidebar />
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4 backdrop-blur-md">
          <div className="flex items-start justify-between gap-4">
            <p className="text-xs text-white/40">
              <span className="font-mono text-green-400/80">cartStore</span> is a module-level{' '}
              <span className="font-mono text-green-400/80">new Store()</span> — both{' '}
              <em>ProductGrid</em> and <em>CartSidebar</em> subscribe independently via{' '}
              <span className="font-mono text-green-400/80">useStore()</span>. Cart state persists to{' '}
              <span className="font-mono text-green-400/80">localStorage</span> via a store subscriber.
            </p>
            <button
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY)
                cartStore.setState(() => ({ items: {}, lastAction: 'Storage cleared' }))
              }}
              className="flex-shrink-0 rounded-lg border border-white/20 px-3 py-1.5 text-xs text-white/40 transition hover:border-red-400/40 hover:text-red-400"
            >
              Clear storage
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
