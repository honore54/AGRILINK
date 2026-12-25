import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import api from '../../services/api'
import toast from 'react-hot-toast'

const roleColors = { admin:'bg-purple-100 text-purple-700', farmer:'bg-green-100 text-green-700', seed_seller:'bg-yellow-100 text-yellow-700', supplier:'bg-blue-100 text-blue-700', buyer:'bg-gray-100 text-gray-700' }
const statusColors = { pending:'bg-yellow-100 text-yellow-700', confirmed:'bg-blue-100 text-blue-700', delivered:'bg-green-100 text-green-700', cancelled:'bg-red-100 text-red-700' }

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    try {
      const { data } = await api.get('/admin/users')
      setUsers(data.users)
    } catch {}
    setLoading(false)
  }

  const toggleVerified = async (id, val) => {
    try {
      await api.put(`/admin/users/${id}`, { isVerified: val })
      setUsers(users.map(u => u._id === id ? { ...u, isVerified: val } : u))
      toast.success(val ? 'User verified!' : 'Verification removed')
    } catch { toast.error('Failed to update user') }
  }

  const toggleActive = async (id, val) => {
    try {
      await api.put(`/admin/users/${id}`, { isActive: val })
      setUsers(users.map(u => u._id === id ? { ...u, isActive: val } : u))
      toast.success(val ? 'User activated!' : 'User deactivated!')
    } catch { toast.error('Failed to update user') }
  }

  const deleteUser = async (id) => {
    if (!confirm('Delete this user permanently?')) return
    try {
      await api.delete(`/admin/users/${id}`)
      setUsers(users.filter(u => u._id !== id))
      toast.success('User deleted')
    } catch { toast.error('Failed to delete user') }
  }

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
    const matchRole = roleFilter === 'all' || u.role === roleFilter
    return matchSearch && matchRole
  })

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-6">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." className="input-field max-w-xs" />
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="input-field max-w-40">
          <option value="all">All Roles</option>
          {['admin','farmer','seed_seller','supplier','buyer'].map(r => <option key={r} value={r} className="capitalize">{r.replace('_',' ')}</option>)}
        </select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>{['User','Role','Status','Joined','Actions'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? Array(5).fill(0).map((_, i) => (
              <tr key={i}><td colSpan={5} className="px-4 py-3"><div className="h-8 bg-gray-100 rounded animate-pulse" /></td></tr>
            )) : filtered.map(u => (
              <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-bold overflow-hidden flex-shrink-0">
                      {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : u.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3"><span className={`badge ${roleColors[u.role]} capitalize`}>{u.role?.replace('_',' ')}</span></td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <span className={`badge ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{u.isActive ? 'Active' : 'Inactive'}</span>
                    {u.isVerified && <span className="badge bg-blue-100 text-blue-700">✓ Verified</span>}
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => toggleVerified(u._id, !u.isVerified)} className={`text-xs px-2 py-1 rounded-lg border transition-colors ${u.isVerified ? 'border-gray-200 text-gray-600 hover:bg-gray-100' : 'border-blue-200 text-blue-600 hover:bg-blue-50'}`}>
                      {u.isVerified ? 'Unverify' : 'Verify'}
                    </button>
                    <button onClick={() => toggleActive(u._id, !u.isActive)} className={`text-xs px-2 py-1 rounded-lg border transition-colors ${u.isActive ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-green-200 text-green-600 hover:bg-green-50'}`}>
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button onClick={() => deleteUser(u._id)} className="text-xs px-2 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && !loading && <div className="text-center py-10 text-gray-400">No users found</div>}
      </div>
    </div>
  )
}

function AdminProducts() {
  const [pending, setPending] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [tab, setTab] = useState('pending')

  useEffect(() => {
    api.get('/admin/products/pending').then(r => setPending(r.data.products)).catch(() => {})
    api.get('/products?page=1&limit=20').then(r => setAllProducts(r.data.products)).catch(() => {})
  }, [])

  const approve = async (id, approved) => {
    try {
      await api.put(`/admin/products/${id}/approve`, { approved })
      setPending(pending.filter(p => p._id !== id))
      toast.success(approved ? 'Product approved! 🌱' : 'Product rejected')
    } catch { toast.error('Failed to update product') }
  }

  const products = tab === 'pending' ? pending : allProducts

  return (
    <div>
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('pending')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === 'pending' ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
          Pending Review ({pending.length})
        </button>
        <button onClick={() => setTab('all')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === 'all' ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
          All Products
        </button>
      </div>
      <div className="grid gap-4">
        {products.map(p => (
          <div key={p._id} className="card p-4 flex flex-col sm:flex-row gap-4 items-start">
            <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
              {p.images?.[0] ? <img src={p.images[0]} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="font-bold text-gray-900">{p.title}</p>
                  <p className="text-sm text-gray-500 capitalize">{p.category} · ${p.price} · Stock: {p.stock}</p>
                  <p className="text-xs text-gray-400 mt-1">By: {p.seller?.name} ({p.seller?.role?.replace('_',' ')})</p>
                </div>
                {tab === 'pending' && (
                  <div className="flex gap-2">
                    <button onClick={() => approve(p._id, true)} className="btn-primary text-sm py-2">✓ Approve</button>
                    <button onClick={() => approve(p._id, false)} className="btn-danger text-sm py-2">✗ Reject</button>
                  </div>
                )}
                {tab === 'all' && (
                  <span className={`badge ${p.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.isApproved ? 'Live' : 'Pending'}</span>
                )}
              </div>
            </div>
          </div>
        ))}
        {products.length === 0 && <div className="card p-16 text-center text-gray-400"><span className="text-5xl block mb-3">📦</span>No products found</div>}
      </div>
    </div>
  )
}

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/all').then(r => { setOrders(r.data.orders); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  return (
    <div className="card overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-100">
          <tr>{['Order','Buyer','Items','Amount','Status','Date'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {loading ? Array(5).fill(0).map((_,i) => <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-8 bg-gray-100 rounded animate-pulse" /></td></tr>)
          : orders.map(o => (
            <tr key={o._id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-mono text-sm font-semibold text-gray-900">
                <Link to={`/orders/${o._id}`} className="text-primary-600 hover:underline">{o.orderNumber}</Link>
              </td>
              <td className="px-4 py-3 text-sm text-gray-700">{o.buyer?.name}</td>
              <td className="px-4 py-3 text-sm text-gray-600">{o.items?.length}</td>
              <td className="px-4 py-3 font-bold text-gray-900">${o.totalAmount?.toFixed(2)}</td>
              <td className="px-4 py-3"><span className={`badge ${statusColors[o.status] || 'bg-gray-100 text-gray-600'} capitalize`}>{o.status}</span></td>
              <td className="px-4 py-3 text-sm text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function AdminNotifications() {
  const [form, setForm] = useState({ title: '', message: '', role: 'all' })
  const [sending, setSending] = useState(false)

  const handleSend = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      const { data } = await api.post('/admin/notify', form)
      toast.success(data.message)
      setForm({ title: '', message: '', role: 'all' })
    } catch { toast.error('Failed to send notification') }
    setSending(false)
  }

  return (
    <div className="max-w-lg">
      <div className="card p-6">
        <h3 className="font-bold text-gray-900 mb-5">Broadcast Notification</h3>
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Target Audience</label>
            <select value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="input-field">
              <option value="all">All Users</option>
              {['farmer','seed_seller','supplier','buyer'].map(r => <option key={r} value={r} className="capitalize">{r.replace('_',' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Title</label>
            <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required placeholder="Notification title" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
            <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} required placeholder="Your notification message..." rows={4} className="input-field resize-none" />
          </div>
          <button type="submit" disabled={sending} className="btn-primary w-full py-3">
            {sending ? 'Sending...' : '📣 Send Notification'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function AdminPanel() {
  const location = useLocation()
  const tabs = [
    { path: '/admin/users', label: '👥 Users' },
    { path: '/admin/products', label: '📦 Products' },
    { path: '/admin/orders', label: '🧾 Orders' },
    { path: '/admin/notifications', label: '📣 Broadcast' },
  ]

  const getTitle = () => {
    if (location.pathname.includes('users')) return 'User Management'
    if (location.pathname.includes('products')) return 'Product Management'
    if (location.pathname.includes('orders')) return 'Order Management'
    if (location.pathname.includes('notifications')) return 'Broadcast Notifications'
    return 'Admin Panel'
  }

  return (
    <DashboardLayout title={getTitle()} subtitle="Platform administration">
      <div className="flex gap-2 flex-wrap mb-6 bg-gray-100 p-1 rounded-2xl">
        {tabs.map(t => (
          <Link key={t.path} to={t.path} className={`flex-1 text-center py-2.5 px-4 rounded-xl text-sm font-semibold transition-all min-w-fit ${location.pathname === t.path || (t.path !== '/admin' && location.pathname.startsWith(t.path)) ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </Link>
        ))}
      </div>
      <Routes>
        <Route path="/" element={<AdminUsers />} />
        <Route path="/users" element={<AdminUsers />} />
        <Route path="/products" element={<AdminProducts />} />
        <Route path="/orders" element={<AdminOrders />} />
        <Route path="/notifications" element={<AdminNotifications />} />
      </Routes>
    </DashboardLayout>
  )
}
