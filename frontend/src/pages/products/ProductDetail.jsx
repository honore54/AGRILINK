import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'

const StarRating = ({ rating, size = 'md' }) => {
  const s = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5'
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`${s} ${i <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const { addItem } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [activeImg, setActiveImg] = useState(0)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [submitting, setSubmitting] = useState(false)
  const [tab, setTab] = useState('description')

  useEffect(() => {
    const load = async () => {
      try {
        const [pRes, rRes] = await Promise.all([api.get(`/products/${id}`), api.get(`/reviews/product/${id}`)])
        setProduct(pRes.data.product)
        setReviews(rRes.data.reviews)
      } catch { navigate('/products') }
      setLoading(false)
    }
    load()
  }, [id])

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) addItem(product)
    if (qty > 1) toast.success(`${qty}x ${product.title} added to cart!`)
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Please login to leave a review'); return }
    setSubmitting(true)
    try {
      await api.post('/reviews', { productId: id, sellerId: product.seller._id, rating: reviewForm.rating, comment: reviewForm.comment })
      const rRes = await api.get(`/reviews/product/${id}`)
      setReviews(rRes.data.reviews)
      setReviewForm({ rating: 5, comment: '' })
      toast.success('Review submitted! ⭐')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit review') }
    setSubmitting(false)
  }

  const discount = product?.originalPrice > product?.price
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-16 max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse">
          <div className="h-96 bg-gray-200 rounded-3xl" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
            <div className="h-10 bg-gray-200 rounded w-1/3" />
            <div className="h-24 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    </div>
  )

  if (!product) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <Link to="/" className="hover:text-primary-600">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-primary-600">Products</Link>
            <span>/</span>
            <Link to={`/products?category=${product.category}`} className="hover:text-primary-600 capitalize">{product.category}</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium line-clamp-1">{product.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
            {/* Images */}
            <div>
              <div className="relative rounded-3xl overflow-hidden bg-white border border-gray-100 shadow-sm mb-3 aspect-square">
                {product.images?.[activeImg] ? (
                  <img src={product.images[activeImg]} alt={product.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-8xl bg-gradient-to-br from-primary-50 to-earth-50">🌾</div>
                )}
                {discount > 0 && <span className="absolute top-4 left-4 badge bg-red-500 text-white text-sm px-3 py-1">-{discount}% OFF</span>}
              </div>
              {product.images?.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {product.images.map((img, i) => (
                    <button key={i} onClick={() => setActiveImg(i)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${activeImg === i ? 'border-primary-500 shadow-md' : 'border-gray-100 hover:border-primary-200'}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div>
              <div className="flex items-start gap-2 mb-3">
                <span className="badge bg-primary-100 text-primary-700 capitalize">{product.category}</span>
                {product.isApproved && <span className="badge bg-green-100 text-green-700">✓ Verified</span>}
                {product.stock === 0 && <span className="badge bg-red-100 text-red-700">Out of Stock</span>}
              </div>

              <h1 className="text-3xl font-black text-gray-900 mb-3 leading-tight">{product.title}</h1>

              <div className="flex items-center gap-3 mb-4">
                <StarRating rating={product.rating} />
                <span className="text-gray-500 text-sm">({product.totalReviews} reviews)</span>
                <span className="text-gray-300">·</span>
                <span className="text-gray-500 text-sm">{product.views} views</span>
              </div>

              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-4xl font-black text-primary-700">${product.price?.toFixed(2)}</span>
                {product.originalPrice > product.price && (
                  <span className="text-xl text-gray-400 line-through">${product.originalPrice?.toFixed(2)}</span>
                )}
                <span className="text-gray-500 text-sm">per {product.unit || 'unit'}</span>
              </div>

              {/* Seller */}
              <div className="flex items-center gap-3 p-4 bg-primary-50 rounded-2xl mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-lg overflow-hidden">
                  {product.seller?.avatar ? <img src={product.seller.avatar} alt="" className="w-full h-full object-cover" /> : product.seller?.name?.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{product.seller?.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{product.seller?.role?.replace('_',' ')} · {product.seller?.location || 'Unknown'}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <StarRating rating={product.seller?.rating || 0} size="sm" />
                    <span className="text-xs text-gray-400">({product.seller?.totalReviews || 0})</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Link to={`/messages/${product.seller?._id}`} className="btn-secondary text-xs py-2 px-3">💬 Contact</Link>
                </div>
              </div>

              {/* Stock & Location */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-white border border-gray-100 rounded-xl p-3">
                  <p className="text-xs text-gray-500">In Stock</p>
                  <p className={`font-bold text-lg ${product.stock > 0 ? 'text-primary-600' : 'text-red-500'}`}>{product.stock} {product.unit || 'units'}</p>
                </div>
                <div className="bg-white border border-gray-100 rounded-xl p-3">
                  <p className="text-xs text-gray-500">Location</p>
                  <p className="font-bold text-gray-900 text-sm">{product.location || 'N/A'}</p>
                </div>
                {product.totalSold > 0 && (
                  <div className="bg-white border border-gray-100 rounded-xl p-3">
                    <p className="text-xs text-gray-500">Total Sold</p>
                    <p className="font-bold text-gray-900">{product.totalSold}</p>
                  </div>
                )}
                {product.deliveryInfo && (
                  <div className="bg-white border border-gray-100 rounded-xl p-3">
                    <p className="text-xs text-gray-500">Delivery</p>
                    <p className="font-bold text-gray-900 text-sm">{product.deliveryInfo}</p>
                  </div>
                )}
              </div>

              {/* Add to Cart */}
              {product.stock > 0 && (
                <div className="flex gap-3 mb-4">
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                    <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-12 h-12 text-gray-600 hover:bg-gray-100 transition-colors text-xl font-bold">−</button>
                    <span className="w-14 text-center font-bold text-gray-900">{qty}</span>
                    <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="w-12 h-12 text-gray-600 hover:bg-gray-100 transition-colors text-xl font-bold">+</button>
                  </div>
                  <button onClick={handleAddToCart} className="btn-primary flex-1 py-3">
                    🛒 Add to Cart
                  </button>
                  <Link to="/cart" onClick={() => { for(let i=0;i<qty;i++) addItem(product) }} className="btn-secondary px-4">Buy Now</Link>
                </div>
              )}

              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {product.tags.map(tag => <span key={tag} className="badge bg-gray-100 text-gray-600">#{tag}</span>)}
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="card mb-8">
            <div className="flex border-b border-gray-100">
              {['description', 'reviews'].map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`px-6 py-4 text-sm font-semibold capitalize transition-colors ${tab === t ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'}`}>
                  {t} {t === 'reviews' && `(${reviews.length})`}
                </button>
              ))}
            </div>

            <div className="p-6">
              {tab === 'description' && (
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{product.description}</p>
                </div>
              )}

              {tab === 'reviews' && (
                <div>
                  {user && (
                    <form onSubmit={handleReview} className="mb-8 bg-gray-50 rounded-2xl p-5">
                      <h4 className="font-semibold text-gray-900 mb-4">Write a Review</h4>
                      <div className="mb-3">
                        <label className="block text-sm text-gray-600 mb-2">Your Rating</label>
                        <div className="flex gap-1">
                          {[1,2,3,4,5].map(s => (
                            <button key={s} type="button" onClick={() => setReviewForm({...reviewForm, rating: s})}>
                              <svg className={`w-8 h-8 transition-colors ${s <= reviewForm.rating ? 'text-yellow-400' : 'text-gray-300 hover:text-yellow-300'}`} fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea value={reviewForm.comment} onChange={e => setReviewForm({...reviewForm, comment: e.target.value})} required placeholder="Share your experience with this product..." rows={3} className="input-field mb-3 resize-none" />
                      <button type="submit" disabled={submitting} className="btn-primary py-2.5">{submitting ? 'Submitting...' : '⭐ Submit Review'}</button>
                    </form>
                  )}

                  {reviews.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <span className="text-5xl block mb-3">⭐</span>
                      <p>No reviews yet. Be the first to review!</p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {reviews.map(r => (
                        <div key={r._id} className="flex gap-4 pb-5 border-b border-gray-100 last:border-0">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold flex-shrink-0 overflow-hidden">
                            {r.reviewer?.avatar ? <img src={r.reviewer.avatar} alt="" className="w-full h-full object-cover" /> : r.reviewer?.name?.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-semibold text-gray-900 text-sm">{r.reviewer?.name}</p>
                              <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                            </div>
                            <StarRating rating={r.rating} size="sm" />
                            <p className="text-gray-600 text-sm mt-2 leading-relaxed">{r.comment}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
