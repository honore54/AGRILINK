import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'

const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']
const statusColors = { pending: 'text-yellow-600 bg-yellow-50 border-yellow-200', confirmed: 'text-blue-600 bg-blue-50 border-blue-200', processing: 'text-indigo-600 bg-indigo-50 border-indigo-200', shipped: 'text-cyan-600 bg-cyan-50 border-cyan-200', delivered: 'text-green-600 bg-green-50 border-green-200', cancelled: 'text-red-600 bg-red-50 border-red-200' }

export default function OrderDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    api.get(`/orders/${id}`).then(r => { setOrder(r.data.order); setLoading(false) }).catch(() => setLoading(false))
  }, [id])

  const updateStatus = async (status) => {
    setUpdating(true)
    try {
      const { data } = await api.put(`/orders/${id}/status`, { status })
      setOrder(data.order)
      toast.success(`Order marked as ${status}!`)
    } catch { toast.error('Failed to update status') }
    setUpdating(false)
  }

  const isSeller = order?.items?.some(i => i.seller?.toString() === user?._id || i.seller === user?._id)
  const isAdmin = user?.role === 'admin'
  const canUpdate = isSeller || isAdmin

  const currentStep = statusSteps.indexOf(order?.status)

  if (loading) return (
    <DashboardLayout title="Order Details">
      <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
    </DashboardLayout>
  )

  if (!order) return (
    <DashboardLayout title="Order Not Found">
      <div className="text-center py-20"><p className="text-gray-500">Order not found.</p><Link to="/orders" className="btn-primary mt-4 inline-flex">Back to Orders</Link></div>
    </DashboardLayout>
  )

  return (
    <DashboardLayout title={`Order ${order.orderNumber}`} subtitle={`Placed on ${new Date(order.createdAt).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}`}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status tracker */}
          {order.status !== 'cancelled' && (
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 mb-6">Order Progress</h3>
              <div className="flex items-center gap-0">
                {statusSteps.map((step, i) => (
                  <div key={step} className="flex items-center flex-1">
                    <div className={`flex flex-col items-center flex-shrink-0 ${i <= currentStep ? 'text-primary-600' : 'text-gray-300'}`}>
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 font-bold text-sm transition-all ${i < currentStep ? 'bg-primary-600 border-primary-600 text-white' : i === currentStep ? 'border-primary-600 text-primary-600' : 'border-gray-200 text-gray-300'}`}>
                        {i < currentStep ? '✓' : i + 1}
                      </div>
                      <p className="text-xs mt-1.5 text-center font-medium capitalize w-16">{step}</p>
                    </div>
                    {i < statusSteps.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-1 transition-all ${i < currentStep ? 'bg-primary-600' : 'bg-gray-200'}`} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order items */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-4">Items Ordered</h3>
            <div className="space-y-4">
              {order.items?.map((item, i) => (
                <div key={i} className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-0">
                  <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                    {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{item.title}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity} × ${item.price?.toFixed(2)}</p>
                  </div>
                  <p className="font-bold text-gray-900">${(item.quantity * item.price).toFixed(2)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-4 mt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span><span>${order.totalAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Shipping</span><span className="text-primary-600">Free</span>
              </div>
              <div className="flex justify-between text-lg font-black text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span><span>${order.totalAmount?.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Status history */}
          {order.statusHistory?.length > 0 && (
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 mb-4">Status History</h3>
              <div className="space-y-3">
                {[...order.statusHistory].reverse().map((h, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${i === 0 ? 'bg-primary-500' : 'bg-gray-300'}`} />
                    <div>
                      <p className="text-sm font-semibold text-gray-900 capitalize">{h.status}</p>
                      {h.note && <p className="text-xs text-gray-500">{h.note}</p>}
                      <p className="text-xs text-gray-400">{new Date(h.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Status badge */}
          <div className={`card p-5 border ${statusColors[order.status]}`}>
            <p className="text-xs font-semibold uppercase tracking-wider mb-1">Current Status</p>
            <p className="text-xl font-black capitalize">{order.status}</p>
            <p className={`text-sm mt-1 ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-gray-400'}`}>
              Payment: {order.paymentStatus}
            </p>
          </div>

          {/* Update status (seller/admin) */}
          {canUpdate && order.status !== 'cancelled' && order.status !== 'delivered' && (
            <div className="card p-5">
              <h4 className="font-bold text-gray-900 mb-3">Update Status</h4>
              <div className="space-y-2">
                {statusSteps.slice(currentStep + 1).map(status => (
                  <button key={status} onClick={() => updateStatus(status)} disabled={updating} className="btn-primary w-full text-sm py-2.5 capitalize">
                    {updating ? '...' : `Mark as ${status}`}
                  </button>
                ))}
                {order.status === 'pending' && (
                  <button onClick={() => updateStatus('cancelled')} disabled={updating} className="btn-danger w-full text-sm py-2.5">
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Buyer Info */}
          {order.buyer && (
            <div className="card p-5">
              <h4 className="font-bold text-gray-900 mb-3">Buyer Information</h4>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold overflow-hidden">
                  {order.buyer?.avatar ? <img src={order.buyer.avatar} alt="" className="w-full h-full object-cover" /> : order.buyer?.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{order.buyer?.name}</p>
                  <p className="text-xs text-gray-500">{order.buyer?.email}</p>
                </div>
              </div>
              <Link to={`/messages/${order.buyer?._id}`} className="btn-secondary w-full text-sm py-2">💬 Message Buyer</Link>
            </div>
          )}

          {/* Shipping Address */}
          {order.shippingAddress && (
            <div className="card p-5">
              <h4 className="font-bold text-gray-900 mb-3">Shipping Address</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <p>{order.shippingAddress.street}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
                <p>{order.shippingAddress.country} {order.shippingAddress.zipCode}</p>
              </div>
            </div>
          )}

          {order.notes && (
            <div className="card p-5">
              <h4 className="font-bold text-gray-900 mb-2">Notes</h4>
              <p className="text-sm text-gray-600">{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
