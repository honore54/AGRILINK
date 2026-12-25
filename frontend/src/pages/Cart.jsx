import { Link } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import Footer from '../components/common/Footer'
import { useCart } from '../context/CartContext'

export default function Cart() {
  const { items, removeItem, updateQty, clearCart, total, count } = useCart()

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-black text-gray-900">Shopping Cart <span className="text-primary-600">({count})</span></h1>
            {items.length > 0 && <button onClick={clearCart} className="text-sm text-red-500 hover:underline">Clear Cart</button>}
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <span className="text-8xl">🛒</span>
              <h2 className="text-2xl font-bold text-gray-800">Your cart is empty</h2>
              <p className="text-gray-500">Browse our marketplace to find great agricultural products</p>
              <Link to="/products" className="btn-primary mt-2">Browse Marketplace →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {items.map(item => (
                  <div key={item._id} className="card p-4 flex gap-4 items-center group">
                    <Link to={`/products/${item._id}`} className="w-20 h-20 rounded-xl overflow-hidden bg-primary-50 flex-shrink-0">
                      {item.images?.[0] ? <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link to={`/products/${item._id}`} className="font-semibold text-gray-900 hover:text-primary-600 transition-colors line-clamp-1">{item.title}</Link>
                      <p className="text-sm text-gray-500 capitalize mt-0.5">{item.category}</p>
                      <p className="text-primary-700 font-bold text-lg mt-1">${item.price?.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                        <button onClick={() => item.quantity === 1 ? removeItem(item._id) : updateQty(item._id, item.quantity - 1)} className="w-9 h-9 text-gray-600 hover:bg-gray-100 transition-colors font-bold">−</button>
                        <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQty(item._id, item.quantity + 1)} className="w-9 h-9 text-gray-600 hover:bg-gray-100 transition-colors font-bold">+</button>
                      </div>
                      <div className="text-right min-w-16">
                        <p className="font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                      <button onClick={() => removeItem(item._id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order summary */}
              <div className="card p-6 h-fit sticky top-24">
                <h3 className="font-bold text-gray-900 text-lg mb-5">Order Summary</h3>
                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal ({count} items)</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Shipping</span>
                    <span className="text-primary-600 font-medium">Free</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Tax (est.)</span>
                    <span>${(total * 0.08).toFixed(2)}</span>
                  </div>
                  <div className="border-t border-gray-100 pt-3 flex justify-between font-black text-gray-900 text-lg">
                    <span>Total</span>
                    <span>${(total * 1.08).toFixed(2)}</span>
                  </div>
                </div>
                <Link to="/checkout" className="btn-primary w-full py-4 text-base">
                  🚀 Proceed to Checkout
                </Link>
                <Link to="/products" className="btn-secondary w-full mt-3 py-3 text-sm">
                  ← Continue Shopping
                </Link>
                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  Secure checkout with SSL encryption
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  )
}
