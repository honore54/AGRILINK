import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import Navbar from '../../components/common/Navbar'
import Footer from '../../components/common/Footer'
import ProductCard from '../../components/common/ProductCard'
import api from '../../services/api'

const categories = [
  { value: 'all', label: 'All Products', icon: '🌍' },
  { value: 'seeds', label: 'Seeds', icon: '🌱' },
  { value: 'fertilizers', label: 'Fertilizers', icon: '💧' },
  { value: 'pesticides', label: 'Pesticides', icon: '🧪' },
  { value: 'equipment', label: 'Equipment', icon: '🚜' },
  { value: 'tools', label: 'Tools', icon: '🔧' },
  { value: 'produce', label: 'Produce', icon: '🌾' },
  { value: 'other', label: 'Other', icon: '📦' },
]

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Top Rated' },
]

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [filterOpen, setFilterOpen] = useState(false)

  const category = searchParams.get('category') || 'all'
  const sort = searchParams.get('sort') || 'newest'
  const page = Number(searchParams.get('page') || 1)
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (category !== 'all') params.set('category', category)
      if (sort) params.set('sort', sort)
      if (page > 1) params.set('page', page)
      if (search) params.set('search', search)
      if (minPrice) params.set('minPrice', minPrice)
      if (maxPrice) params.set('maxPrice', maxPrice)
      const { data } = await api.get(`/products?${params}`)
      setProducts(data.products)
      setTotal(data.total)
      setPages(data.pages)
    } catch { setProducts([]) }
    setLoading(false)
  }, [category, sort, page, search, minPrice, maxPrice])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams)
    if (value && value !== 'all') p.set(key, value); else p.delete(key)
    p.delete('page')
    setSearchParams(p)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    updateParam('search', search)
  }

  const Skeleton = () => (
    <div className="card overflow-hidden animate-pulse">
      <div className="h-48 bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
        <div className="h-6 bg-gray-200 rounded w-1/3" />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-16">
        {/* Header */}
        <div className="bg-gradient-to-br from-primary-700 to-primary-900 py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-black text-white mb-2">Agricultural Marketplace</h1>
            <p className="text-primary-200 mb-6">Discover quality seeds, equipment, produce and more</p>
            <form onSubmit={handleSearch} className="flex gap-2 max-w-xl">
              <div className="flex-1 relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="w-full pl-12 pr-4 py-3 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-300" />
              </div>
              <button type="submit" className="px-5 py-3 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-xl transition-all">Search</button>
            </form>
          </div>
        </div>

        {/* Category tabs */}
        <div className="bg-white border-b border-gray-100 sticky top-16 z-20 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 overflow-x-auto">
            <div className="flex gap-1 py-3 min-w-max">
              {categories.map(c => (
                <button key={c.value} onClick={() => updateParam('category', c.value)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${category === c.value ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}>
                  {c.icon} {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <p className="text-gray-600 text-sm">
                {loading ? 'Loading...' : <span><span className="font-bold text-gray-900">{total}</span> products found</span>}
              </p>
              <button onClick={() => setFilterOpen(!filterOpen)} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" /></svg>
                Filters
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Sort:</span>
              <select value={sort} onChange={e => updateParam('sort', e.target.value)} className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-400">
                {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Filter panel */}
          {filterOpen && (
            <div className="bg-white border border-gray-100 rounded-2xl p-5 mb-6 shadow-sm animate-slide-down">
              <h3 className="font-semibold text-gray-900 mb-4">Filter by Price</h3>
              <div className="flex gap-4 items-center">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1 block">Min Price ($)</label>
                  <input type="number" value={minPrice} onChange={e => updateParam('minPrice', e.target.value)} placeholder="0" className="input-field" />
                </div>
                <div className="text-gray-400 mt-5">—</div>
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1 block">Max Price ($)</label>
                  <input type="number" value={maxPrice} onChange={e => updateParam('maxPrice', e.target.value)} placeholder="Any" className="input-field" />
                </div>
                <button onClick={() => { updateParam('minPrice', ''); updateParam('maxPrice', '') }} className="mt-5 px-4 py-3 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50">Clear</button>
              </div>
            </div>
          )}

          {/* Products Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array(8).fill(0).map((_, i) => <Skeleton key={i} />)}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <span className="text-7xl">🌾</span>
              <h3 className="text-xl font-bold text-gray-800">No products found</h3>
              <p className="text-gray-500 text-sm">Try adjusting your search or filters</p>
              <button onClick={() => setSearchParams({})} className="btn-primary mt-2">Clear All Filters</button>
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => updateParam('page', p)}
                  className={`w-10 h-10 rounded-xl text-sm font-semibold transition-all ${page === p ? 'bg-primary-600 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  )
}
