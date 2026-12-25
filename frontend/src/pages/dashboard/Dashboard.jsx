import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import DashboardLayout from '../../components/common/DashboardLayout'
import { StatCard } from '../../components/common/UI'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import api from '../../services/api'

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-700', label: 'Pending' },
  confirmed: { color: 'bg-blue-100 text-blue-700', label: 'Confirmed' },
  processing: { color: 'bg-indigo-100 text-indigo-700', label: 'Processing' },
  shipped: { color: 'bg-cyan-100 text-cyan-700', label: 'Shipped' },
  delivered: { color: 'bg-green-100 text-green-700', label: 'Delivered' },
  cancelled: { color: 'bg-red-100 text-red-700', label: 'Cancelled' },
}

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/stats').then(r => { setStats(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>

  const chartData = stats?.monthlyRevenue?.map(m => ({
    name: new Date(2024, m._id.month - 1).toLocaleString('default', { month: 'short' }),
    revenue: m.revenue, orders: m.orders
  })) || []

  const pieData = stats?.usersByRole?.map(r => ({ name: r._id, value: r.count })) || []

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Total Users" value={stats?.stats.totalUsers || 0} icon="👥" color="blue" />
        <StatCard title="Total Products" value={stats?.stats.totalProducts || 0} icon="📦" color="primary" />
        <StatCard title="Total Orders" value={stats?.stats.totalOrders || 0} icon="🧾" color="purple" />
        <StatCard title="Total Revenue" value={`$${(stats?.stats.totalRevenue || 0).toFixed(0)}`} icon="💰" color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-6 lg:col-span-2">
          <h3 className="font-bold text-gray-900 mb-4">Revenue Overview</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [`$${v}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No revenue data yet. Start making sales!</div>}
        </div>
        <div className="card p-6">
          <h3 className="font-bold text-gray-900 mb-4">Users by Role</h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {pieData.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                      <span className="text-gray-600 capitalize">{item.name?.replace('_', ' ')}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No user data yet</div>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Recent Orders</h3>
            <Link to="/admin/orders" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {stats?.recentOrders?.length > 0 ? stats.recentOrders.map(o => (
              <div key={o._id} className="flex items-center justify-between py-2 border-b border-gray-50">
                <div>
                  <p className="text-sm font-medium text-gray-900">{o.orderNumber}</p>
                  <p className="text-xs text-gray-500">{o.buyer?.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">${o.totalAmount?.toFixed(2)}</p>
                  <span className={`badge ${statusConfig[o.status]?.color}`}>{statusConfig[o.status]?.label}</span>
                </div>
              </div>
            )) : <p className="text-gray-400 text-sm text-center py-4">No orders yet</p>}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Recent Users</h3>
            <Link to="/admin/users" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {stats?.recentUsers?.length > 0 ? stats.recentUsers.map(u => (
              <div key={u._id} className="flex items-center gap-3 py-2 border-b border-gray-50">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-bold overflow-hidden flex-shrink-0">
                  {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : u.name?.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{u.name}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
                <span className="badge bg-primary-100 text-primary-700 capitalize">{u.role?.replace('_',' ')}</span>
              </div>
            )) : <p className="text-gray-400 text-sm text-center py-4">No users yet</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Pending', value: stats?.ordersByStatus?.pending || 0, color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
          { label: 'Confirmed', value: stats?.ordersByStatus?.confirmed || 0, color: 'bg-blue-50 border-blue-200 text-blue-700' },
          { label: 'Delivered', value: stats?.ordersByStatus?.delivered || 0, color: 'bg-green-50 border-green-200 text-green-700' },
          { label: 'Cancelled', value: stats?.ordersByStatus?.cancelled || 0, color: 'bg-red-50 border-red-200 text-red-700' },
        ].map((s, i) => (
          <div key={i} className={`border rounded-2xl p-4 ${s.color}`}>
            <p className="text-2xl font-black">{s.value}</p>
            <p className="text-sm font-medium mt-1">{s.label} Orders</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function SellerDashboard() {
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const { user } = useAuth()

  useEffect(() => {
    api.get('/orders/seller').then(r => setOrders(r.data.orders)).catch(() => {})
    api.get('/products/my').then(r => setProducts(r.data.products)).catch(() => {})
  }, [])

  const revenue = orders.filter(o => o.status === 'delivered').reduce((s, o) => {
    const myItems = o.items?.filter(i => i.seller?.toString() === user._id)
    return s + myItems?.reduce((sum, i) => sum + (i.price * i.quantity), 0)
  }, 0)

  const chartData = products.slice(0, 6).map(p => ({ name: p.title.slice(0, 12), sold: p.totalSold, stock: p.stock }))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="My Products" value={products.length} icon="📦" color="primary" />
        <StatCard title="Total Orders" value={orders.length} icon="📥" color="blue" />
        <StatCard title="Delivered" value={orders.filter(o => o.status === 'delivered').length} icon="✅" color="primary" />
        <StatCard title="Revenue" value={`$${revenue.toFixed(0)}`} icon="💰" color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Product Performance</h3>
            <Link to="/products/new" className="btn-primary text-xs py-1.5 px-3">+ Add Product</Link>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="sold" fill="#22c55e" radius={[4,4,0,0]} name="Sold" />
                <Bar dataKey="stock" fill="#86efac" radius={[4,4,0,0]} name="Stock" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center gap-3 text-gray-400">
              <span className="text-4xl">📦</span>
              <p className="text-sm">No products yet</p>
              <Link to="/products/new" className="btn-primary text-sm py-2">Add Your First Product</Link>
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Recent Orders</h3>
            <Link to="/orders?type=seller" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {orders.slice(0, 5).map(o => (
              <Link key={o._id} to={`/orders/${o._id}`} className="flex items-center justify-between py-2 border-b border-gray-50 hover:bg-gray-50 px-2 rounded-lg transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900">{o.orderNumber}</p>
                  <p className="text-xs text-gray-500">{o.buyer?.name}</p>
                </div>
                <span className={`badge ${statusConfig[o.status]?.color}`}>{statusConfig[o.status]?.label}</span>
              </Link>
            ))}
            {orders.length === 0 && <p className="text-gray-400 text-sm text-center py-4">No orders yet</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function BuyerDashboard() {
  const [orders, setOrders] = useState([])

  useEffect(() => {
    api.get('/orders/my').then(r => setOrders(r.data.orders)).catch(() => {})
  }, [])

  const spent = orders.filter(o => o.status === 'delivered').reduce((s, o) => s + o.totalAmount, 0)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard title="Total Orders" value={orders.length} icon="🛒" color="primary" />
        <StatCard title="Delivered" value={orders.filter(o => o.status === 'delivered').length} icon="✅" color="blue" />
        <StatCard title="Total Spent" value={`$${spent.toFixed(0)}`} icon="💰" color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">My Orders</h3>
            <Link to="/orders" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {orders.slice(0, 6).map(o => (
              <Link key={o._id} to={`/orders/${o._id}`} className="flex items-center gap-4 py-3 border-b border-gray-50 hover:bg-gray-50 px-2 rounded-xl transition-colors">
                <div className="w-12 h-12 rounded-xl bg-primary-50 overflow-hidden flex-shrink-0">
                  {o.items?.[0]?.image ? <img src={o.items[0].image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl">📦</div>}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{o.orderNumber}</p>
                  <p className="text-xs text-gray-500">{o.items?.length} item(s) · ${o.totalAmount?.toFixed(2)}</p>
                </div>
                <span className={`badge ${statusConfig[o.status]?.color}`}>{statusConfig[o.status]?.label}</span>
              </Link>
            ))}
            {orders.length === 0 && (
              <div className="flex flex-col items-center py-8 gap-3">
                <span className="text-5xl">🛒</span>
                <p className="text-gray-500 text-sm">No orders yet</p>
                <Link to="/products" className="btn-primary text-sm py-2">Browse Marketplace</Link>
              </div>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {[
              { to: '/products', icon: '🛒', label: 'Browse Marketplace', color: 'bg-primary-50 text-primary-700 hover:bg-primary-100' },
              { to: '/products?category=seeds', icon: '🌱', label: 'Browse Seeds', color: 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100' },
              { to: '/products?category=produce', icon: '🌾', label: 'Browse Produce', color: 'bg-green-50 text-green-700 hover:bg-green-100' },
              { to: '/messages', icon: '💬', label: 'Messages', color: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
              { to: '/orders', icon: '📦', label: 'Track Orders', color: 'bg-purple-50 text-purple-700 hover:bg-purple-100' },
            ].map(({ to, icon, label, color }) => (
              <Link key={to} to={to} className={`flex items-center gap-3 p-3 rounded-xl text-sm font-medium transition-colors ${color}`}>
                <span className="text-lg">{icon}</span>{label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()

  const getDashboardContent = () => {
    switch (user?.role) {
      case 'admin': return <AdminDashboard />
      case 'farmer': return <SellerDashboard />
      case 'seed_seller': return <SellerDashboard />
      case 'supplier': return <SellerDashboard />
      default: return <BuyerDashboard />
    }
  }

  const roleGreetings = {
    admin: 'Platform Overview',
    farmer: 'Farm Dashboard',
    seed_seller: 'Seed Seller Dashboard',
    supplier: 'Supplier Dashboard',
    buyer: 'My Dashboard',
  }

  return (
    <DashboardLayout title={roleGreetings[user?.role] || 'Dashboard'} subtitle={`Welcome back, ${user?.name}! 🌱`}>
      {getDashboardContent()}
    </DashboardLayout>
  )
}
