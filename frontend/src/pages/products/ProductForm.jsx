import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import api from '../../services/api'
import toast from 'react-hot-toast'

const categories = ['seeds','fertilizers','pesticides','equipment','tools','produce','other']
const units = ['kg','g','liter','ml','piece','bag','box','ton','acre','bundle','set','pair']

export default function ProductForm({ edit }) {
  const navigate = useNavigate()
  const { id } = useParams()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(!!edit)
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])
  const [form, setForm] = useState({
    title: '', description: '', price: '', originalPrice: '', category: 'seeds',
    subcategory: '', stock: '', unit: 'kg', location: '', tags: '', deliveryInfo: ''
  })

  useEffect(() => {
    if (edit && id) {
      api.get(`/products/${id}`).then(({ data }) => {
        const p = data.product
        setForm({
          title: p.title || '', description: p.description || '', price: p.price || '',
          originalPrice: p.originalPrice || '', category: p.category || 'seeds',
          subcategory: p.subcategory || '', stock: p.stock || '', unit: p.unit || 'kg',
          location: p.location || '', tags: p.tags?.join(', ') || '', deliveryInfo: p.deliveryInfo || ''
        })
        setPreviews(p.images || [])
        setFetching(false)
      }).catch(() => { navigate('/dashboard'); setFetching(false) })
    }
  }, [edit, id])

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    setImages(files)
    setPreviews(files.map(f => URL.createObjectURL(f)))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      images.forEach(img => fd.append('images', img))

      if (edit) {
        await api.put(`/products/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Product updated successfully!')
      } else {
        await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Product submitted for review! 🌱')
      }
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product')
    }
    setLoading(false)
  }

  if (fetching) return (
    <DashboardLayout title="Loading...">
      <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
    </DashboardLayout>
  )

  return (
    <DashboardLayout title={edit ? 'Edit Product' : 'Add New Product'} subtitle={edit ? 'Update your product details' : 'List a new product on the marketplace'}>
      <div className="max-w-3xl mx-auto">
        {!edit && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 flex items-start gap-3">
            <span className="text-xl">ℹ️</span>
            <div>
              <p className="text-sm font-semibold text-blue-800">Product Review Process</p>
              <p className="text-xs text-blue-600 mt-1">Your product will be reviewed by our admin team before going live on the marketplace. This usually takes 1-2 hours.</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2"><span className="w-7 h-7 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center text-sm font-bold">1</span> Basic Information</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Product Title *</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required placeholder="e.g. Premium Maize Seeds 5kg" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} required placeholder="Describe your product in detail - quality, origin, usage instructions..." rows={5} className="input-field resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="input-field capitalize">
                    {categories.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Subcategory</label>
                  <input value={form.subcategory} onChange={e => setForm({...form, subcategory: e.target.value})} placeholder="e.g. Hybrid, Organic..." className="input-field" />
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2"><span className="w-7 h-7 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center text-sm font-bold">2</span> Pricing & Inventory</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Selling Price ($) *</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required min="0" step="0.01" placeholder="0.00" className="input-field pl-8" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Original Price ($)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input type="number" value={form.originalPrice} onChange={e => setForm({...form, originalPrice: e.target.value})} min="0" step="0.01" placeholder="0.00" className="input-field pl-8" />
                </div>
                <p className="text-xs text-gray-400 mt-1">Set if this is a discounted price</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Stock Quantity *</label>
                <input type="number" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} required min="0" placeholder="Available quantity" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Unit *</label>
                <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className="input-field">
                  {units.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2"><span className="w-7 h-7 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center text-sm font-bold">3</span> Product Images</h3>
            <label className="block">
              <div className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${previews.length > 0 ? 'border-primary-300 bg-primary-50' : 'border-gray-200 hover:border-primary-300 hover:bg-primary-50'}`}>
                <div className="text-4xl mb-3">📸</div>
                <p className="text-sm font-semibold text-gray-700">Click to upload product images</p>
                <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB · Max 5 images</p>
              </div>
              <input type="file" multiple accept="image/*" onChange={handleImageChange} className="sr-only" />
            </label>
            {previews.length > 0 && (
              <div className="flex gap-3 mt-4 flex-wrap">
                {previews.map((src, i) => (
                  <div key={i} className="relative">
                    <img src={src} alt="" className="w-20 h-20 object-cover rounded-xl border border-gray-200" />
                    {i === 0 && <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs px-1.5 py-0.5 rounded-full">Main</span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-5 flex items-center gap-2"><span className="w-7 h-7 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center text-sm font-bold">4</span> Additional Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="e.g. Kigali, Rwanda" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tags</label>
                <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="e.g. organic, non-gmo, fresh (comma separated)" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Delivery Information</label>
                <input value={form.deliveryInfo} onChange={e => setForm({...form, deliveryInfo: e.target.value})} placeholder="e.g. Ships within 2-3 days, Free delivery in Kigali" className="input-field" />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-4">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 py-3.5 text-base">
              {loading ? (
                <span className="flex items-center gap-2 justify-center"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{edit ? 'Updating...' : 'Submitting...'}</span>
              ) : edit ? '✅ Update Product' : '🚀 Submit Product'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}
