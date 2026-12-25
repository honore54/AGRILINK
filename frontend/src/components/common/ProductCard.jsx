import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'

const categoryIcons = { seeds: '🌱', fertilizers: '💧', pesticides: '🧪', equipment: '🚜', tools: '🔧', produce: '🌾', other: '📦' }

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-0.5">
    {[1,2,3,4,5].map(i => (
      <svg key={i} className={`w-3.5 h-3.5 ${i <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
)

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const { user } = useAuth()
  const canBuy = !user || ['buyer', 'farmer'].includes(user.role)

  const discount = product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0

  return (
    <div className="card product-card group cursor-pointer">
      <Link to={`/products/${product._id}`} className="block">
        <div className="relative overflow-hidden h-48 bg-gradient-to-br from-primary-50 to-earth-50">
          {product.images?.[0] ? (
            <img src={product.images[0]} alt={product.title} className="product-image w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-6xl opacity-30">{categoryIcons[product.category] || '📦'}</span>
            </div>
          )}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            <span className="badge bg-primary-100 text-primary-700">{categoryIcons[product.category]} {product.category}</span>
            {discount > 0 && <span className="badge bg-red-100 text-red-700">-{discount}%</span>}
            {product.featured && <span className="badge bg-yellow-100 text-yellow-700">⭐ Featured</span>}
          </div>
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-gray-900/60 flex items-center justify-center">
              <span className="text-white font-bold text-sm bg-red-500 px-3 py-1 rounded-full">Out of Stock</span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/products/${product._id}`}>
          <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2 hover:text-primary-600 transition-colors">{product.title}</h3>
        </Link>

        <div className="flex items-center gap-2 mb-2">
          <StarRating rating={product.rating} />
          <span className="text-xs text-gray-500">({product.totalReviews})</span>
        </div>

        {product.seller && (
          <div className="flex items-center gap-1.5 mb-3">
            <div className="w-5 h-5 rounded-full bg-primary-100 flex items-center justify-center text-xs overflow-hidden">
              {product.seller.avatar ? <img src={product.seller.avatar} alt="" className="w-full h-full object-cover" /> : product.seller.name?.charAt(0)}
            </div>
            <span className="text-xs text-gray-500">{product.seller.name}</span>
            {product.seller.isVerified && <span className="text-primary-500 text-xs">✓</span>}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-primary-700">${product.price?.toFixed(2)}</span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-gray-400 line-through">${product.originalPrice?.toFixed(2)}</span>
              )}
            </div>
            <span className="text-xs text-gray-400">per {product.unit || 'unit'}</span>
          </div>

          {canBuy && product.stock > 0 && (
            <button
              onClick={(e) => { e.preventDefault(); addItem(product) }}
              className="p-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-all active:scale-95 shadow-sm hover:shadow-primary-200"
              title="Add to cart"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            </button>
          )}
        </div>

        {product.location && (
          <div className="flex items-center gap-1 mt-2">
            <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>
            <span className="text-xs text-gray-400">{product.location}</span>
          </div>
        )}
      </div>
    </div>
  )
}
