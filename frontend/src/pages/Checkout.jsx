import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function Checkout() {
  const { items, total, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [placing, setPlacing] = useState(false)
  const [form, setForm] = useState({
    street: '', city: '', state: '', country: 'Rwanda', zipCode: '',
    paymentMethod: 'card', notes: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (items.length === 0) { toast.error('Your cart is empty'); return }
    setPlacing(true)
    try {
      const { data } = await api.post('/orders', {
        items: items.map(i => ({ product: i._id, quantity: i.quantity })),
        shippingAddress: { street: form.street, city: form.city, state: form.state, country: form.country, zipCode: form.zipCode },
        paymentMethod: form.paymentMethod,
        notes: form.notes
      })
      clearCart()
      toast.success('Order placed successfully! 🎉')
      navigate(`/orders/${data.order._id}`)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to place order') }
    setPlacing(false)
  }

  if (items.length === 0) return (
    <div className="min-h-screen bg-gray-50"><Navbar />
      <div className="pt-16 flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <span className="text-6xl">🛒</span>
        <p className="text-gray-500">Your cart is empty</p>
        <Link to="/products" className="btn-primary">Browse Products</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-black text-gray-900 mb-8">Checkout</h1>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {/* Shipping */}
                <div className="card p-6">
                  <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2">
                    <span className="w-7 h-7 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center text-sm font-bold">1</span>
                    Shipping Address
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Street Address *</label>
                      <input value={form.street} onChange={e => setForm({...form, street: e.target.value})} required placeholder="123 Main Street" className="input-field" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">City *</label>
                        <input value={form.city} onChange={e => setForm({...form, city: e.target.value})} required placeholder="Kigali" className="input-field" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">State/Province</label>
                        <input value={form.state} onChange={e => setForm({...form, state: e.target.value})} placeholder="Kigali Province" className="input-field" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Country *</label>
                        <input value={form.country} onChange={e => setForm({...form, country: e.target.value})} required className="input-field" />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">ZIP/Postal Code</label>
                        <input value={form.zipCode} onChange={e => setForm({...form, zipCode: e.target.value})} placeholder="00100" className="input-field" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment */}
                <div className="card p-6">
                  <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2">
                    <span className="w-7 h-7 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center text-sm font-bold">2</span>
                    Payment Method
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[['card','💳','Card Payment'],['mobile_money','📱','Mobile Money'],['cash','💵','Cash on Delivery']].map(([v,icon,label]) => (
                      <label key={v} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${form.paymentMethod === v ? 'border-primary-500 bg-primary-50' : 'border-gray-100 hover:border-gray-200'}`}>
                        <input type="radio" name="payment" value={v} checked={form.paymentMethod === v} onChange={e => setForm({...form, paymentMethod: e.target.value})} className="sr-only" />
                        <span className="text-2xl">{icon}</span>
                        <span className="text-sm font-medium text-gray-900">{label}</span>
                      </label>
                    ))}
                  </div>
                  {form.paymentMethod === 'card' && (
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-700">
                      💳 Demo mode: No actual payment will be processed. Click "Place Order" to simulate.
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div className="card p-6">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="w-7 h-7 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center text-sm font-bold">3</span>
                    Order Notes (Optional)
                  </h3>
                  <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Any special instructions for the seller..." rows={3} className="input-field resize-none" />
                </div>
              </div>

              {/* Order summary */}
              <div className="card p-6 h-fit sticky top-24">
                <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>
                <div className="space-y-3 mb-5 max-h-48 overflow-y-auto">
                  {items.map(item => (
                    <div key={item._id} className="flex items-center gap-3 text-sm">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                        {item.images?.[0] ? <img src={item.images[0]} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">📦</div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{item.title}</p>
                        <p className="text-gray-500">×{item.quantity}</p>
                      </div>
                      <p className="font-semibold text-gray-900 flex-shrink-0">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-100 pt-4 space-y-2">
                  <div className="flex justify-between text-sm text-gray-600"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
                  <div className="flex justify-between text-sm text-gray-600"><span>Shipping</span><span className="text-primary-600">Free</span></div>
                  <div className="flex justify-between text-sm text-gray-600"><span>Tax</span><span>${(total * 0.08).toFixed(2)}</span></div>
                  <div className="flex justify-between font-black text-gray-900 text-lg pt-2 border-t border-gray-100"><span>Total</span><span>${(total * 1.08).toFixed(2)}</span></div>
                </div>
                <button type="submit" disabled={placing} className="btn-primary w-full py-4 text-base mt-5">
                  {placing ? (
                    <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Placing Order...</span>
                  ) : '🚀 Place Order'}
                </button>
                <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-4">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  Secure & encrypted checkout
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
