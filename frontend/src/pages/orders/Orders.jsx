import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
  processing: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  shipped: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  delivered: 'bg-green-100 text-green-700 border-green-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
  refunded: 'bg-gray-100 text-gray-700 border-gray-200',
}

export default function Orders() {
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const isSeller = searchParams.get('type') === 'seller'

  useEffect(() => {
    const endpoint = isSeller ? '/orders/seller' : '/orders/my'
    api.get(endpoint).then(r => { setOrders(r.data.orders); setLoading(false) }).catch(() => setLoading(false))
  }, [isSeller])

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  return (
    <DashboardLayout title={isSeller ? 'Received Orders' : 'My Orders'} subtitle={isSeller ? 'Orders from your buyers' : 'Track all your purchases'}>
      {/* Tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize border ${filter === s ? 'bg-primary-600 text-white border-primary-600 shadow-sm' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}>
            {s === 'all' ? `All (${orders.length})` : `${s} (${orders.filter(o => o.status === s).length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-28 bg-white rounded-2xl animate-pulse border border-gray-100" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">No orders found</h3>
          <p className="text-gray-500 mb-6">
            {isSeller ? 'You haven\'t received any orders yet.' : 'You haven\'t placed any orders yet.'}
          </p>
          {!isSeller && <Link to="/products" className="btn-primary">Browse Marketplace</Link>}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(order => (
            <Link key={order._id} to={`/orders/${order._id}`} className="block">
              <div className="card p-5 hover:shadow-md transition-all group">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary-50 overflow-hidden flex-shrink-0 border border-primary-100">
                      {order.items?.[0]?.image ? (
                        <img src={order.items[0].image} alt="" className="w-full h-full object-cover" />
                      ) : <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-gray-900">{order.orderNumber}</p>
                        <span className={`badge border ${statusColors[order.status]} capitalize`}>{order.status}</span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {order.items?.length} item(s)
                        {isSeller && order.buyer && <span> · Buyer: <span className="font-medium">{order.buyer.name}</span></span>}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:flex-col sm:text-right gap-4">
                    <div>
                      <p className="text-xl font-black text-gray-900">${order.totalAmount?.toFixed(2)}</p>
                      <p className={`text-xs font-medium ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-gray-400'}`}>
                        {order.paymentStatus === 'paid' ? '✓ Paid' : 'Pending payment'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-primary-600 text-sm font-medium group-hover:gap-2 transition-all">
                      View <span>→</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}
