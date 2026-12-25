import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const roleMenus = {
  admin: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/admin/users', icon: '👥', label: 'Users' },
    { to: '/admin/products', icon: '📦', label: 'Products' },
    { to: '/admin/orders', icon: '🧾', label: 'Orders' },
    { to: '/admin/analytics', icon: '📊', label: 'Analytics' },
    { to: '/admin/notifications', icon: '📣', label: 'Broadcast' },
  ],
  farmer: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/products/new', icon: '➕', label: 'Add Product' },
    { to: '/products?seller=me', icon: '🌾', label: 'My Listings' },
    { to: '/orders?type=seller', icon: '📥', label: 'Received Orders' },
    { to: '/orders', icon: '🛒', label: 'My Purchases' },
    { to: '/messages', icon: '💬', label: 'Messages' },
  ],
  seed_seller: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/products/new', icon: '➕', label: 'Add Seeds' },
    { to: '/products?seller=me', icon: '🌱', label: 'My Seeds' },
    { to: '/orders?type=seller', icon: '📥', label: 'Orders' },
    { to: '/messages', icon: '💬', label: 'Messages' },
  ],
  supplier: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/products/new', icon: '➕', label: 'Add Product' },
    { to: '/products?seller=me', icon: '🔧', label: 'My Products' },
    { to: '/orders?type=seller', icon: '📥', label: 'Orders' },
    { to: '/messages', icon: '💬', label: 'Messages' },
  ],
  buyer: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/products', icon: '🛒', label: 'Shop Now' },
    { to: '/orders', icon: '📦', label: 'My Orders' },
    { to: '/messages', icon: '💬', label: 'Messages' },
  ],
}

const roleColors = { admin: 'from-purple-600 to-indigo-600', farmer: 'from-green-600 to-emerald-600', seed_seller: 'from-yellow-500 to-orange-500', supplier: 'from-blue-600 to-cyan-600', buyer: 'from-primary-500 to-teal-500' }
const roleLabels = { admin: 'Administrator', farmer: 'Farmer', seed_seller: 'Seed Seller', supplier: 'Supplier', buyer: 'Buyer' }

export default function Sidebar({ onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const menu = roleMenus[user?.role] || roleMenus.buyer

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className={`bg-gradient-to-br ${roleColors[user?.role]} p-5`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">🌱</span>
            </div>
            <span className="text-white font-bold text-lg">AgriLink</span>
          </div>
          {onClose && (
            <button onClick={onClose} className="text-white/80 hover:text-white p-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-white text-xl font-bold border-2 border-white/30 overflow-hidden">
            {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user?.name?.charAt(0)}
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{user?.name}</p>
            <p className="text-white/70 text-xs">{roleLabels[user?.role]}</p>
            {user?.isVerified && <span className="text-xs text-green-300">✓ Verified</span>}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menu.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
              ${isActive ? 'bg-primary-50 text-primary-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`
            }
          >
            <span className="text-base">{icon}</span>
            {label}
          </NavLink>
        ))}

        <div className="border-t border-gray-100 pt-2 mt-2">
          <NavLink to="/profile" onClick={onClose} className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}>
            <span>👤</span> Profile Settings
          </NavLink>
          <button onClick={() => { logout(); navigate('/') }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all">
            <span>🚪</span> Logout
          </button>
        </div>
      </nav>
    </div>
  )
}
