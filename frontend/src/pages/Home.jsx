import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import Footer from '../components/common/Footer'
import ProductCard from '../components/common/ProductCard'
import api from '../services/api'

const roles = [
  { icon: '👨‍🌾', title: 'Farmers', color: 'from-green-400 to-emerald-600', desc: 'Buy supplies and sell your harvest', role: 'farmer', features: ['Buy seeds & fertilizers', 'Sell your produce', 'Compare prices', 'Track orders'] },
  { icon: '🌱', title: 'Seed Sellers', color: 'from-yellow-400 to-orange-500', desc: 'List and sell your seed products', role: 'seed_seller', features: ['Upload seed products', 'Manage orders', 'Track sales', 'Connect with farmers'] },
  { icon: '🚜', title: 'Suppliers', color: 'from-blue-400 to-cyan-600', desc: 'Provide equipment and tools', role: 'supplier', features: ['List products', 'Manage inventory', 'Process orders', 'Delivery tracking'] },
  { icon: '🛒', title: 'Buyers', color: 'from-purple-400 to-violet-600', desc: 'Browse and buy the best produce', role: 'buyer', features: ['Browse marketplace', 'Secure checkout', 'Track deliveries', 'Rate sellers'] },
]

const stats = [
  { value: '10K+', label: 'Active Farmers', icon: '👨‍🌾' },
  { value: '50K+', label: 'Products Listed', icon: '📦' },
  { value: '200K+', label: 'Orders Completed', icon: '✅' },
  { value: '15+', label: 'Countries Served', icon: '🌍' },
]

const features = [
  { icon: '🔒', title: 'Secure Transactions', desc: 'End-to-end encrypted payments with Stripe integration for maximum security.' },
  { icon: '💬', title: 'Real-time Messaging', desc: 'Connect directly with farmers, sellers, and suppliers through our built-in chat.' },
  { icon: '📊', title: 'Smart Analytics', desc: 'Data-driven insights to grow your agricultural business intelligently.' },
  { icon: '🚚', title: 'Order Tracking', desc: 'Live tracking of your orders from placement to delivery at your doorstep.' },
  { icon: '⭐', title: 'Trusted Reviews', desc: 'Verified ratings and reviews to ensure transparency and build trust.' },
  { icon: '📱', title: 'Multi-device Access', desc: 'Access the platform seamlessly from desktop, tablet, or mobile.' },
]

const testimonials = [
  { name: 'Amara Diallo', role: 'Farmer, Senegal', avatar: 'A', text: 'AgriLink transformed my farm business. I now sell directly to buyers at better prices without middlemen cutting my profits.', rating: 5 },
  { name: 'Kwame Asante', role: 'Seed Seller, Ghana', avatar: 'K', text: 'Managing my seed inventory and orders has never been easier. The platform is intuitive and my sales have grown 3x!', rating: 5 },
  { name: 'Fatima Musa', role: 'Supplier, Nigeria', avatar: 'F', text: 'I supply equipment to thousands of farmers across the region through AgriLink. The real-time messaging is a game changer.', rating: 5 },
]

const steps = [
  { step: '01', title: 'Create Account', desc: 'Register as a farmer, seller, supplier, or buyer in under 2 minutes.', icon: '✍️' },
  { step: '02', title: 'Set Up Profile', desc: 'Complete your profile with products, services, or requirements.', icon: '👤' },
  { step: '03', title: 'Connect & Trade', desc: 'Browse the marketplace, message sellers, and place orders securely.', icon: '🤝' },
  { step: '04', title: 'Grow Business', desc: 'Track performance, get reviews, and scale your agri-business.', icon: '📈' },
]

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/products/featured').then(r => setFeatured(r.data.products)).catch(() => {})
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/products?search=${encodeURIComponent(search)}`)
    else navigate('/products')
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* HERO */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700">
        <div className="absolute inset-0 bg-hero-pattern opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-primary-900/40" />

        {/* Floating elements */}
        <div className="absolute top-32 right-20 w-72 h-72 bg-primary-400/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-earth-400/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/2 right-1/4 text-9xl opacity-5 animate-float">🌾</div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 grid lg:grid-cols-2 gap-16 items-center">
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-primary-800/60 backdrop-blur-sm border border-primary-700 rounded-full px-4 py-2 text-sm text-primary-200 mb-6">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Africa's #1 Agricultural Marketplace
            </div>
            <h1 className="text-5xl lg:text-7xl font-black text-white leading-tight mb-6">
              Grow Your <span className="bg-gradient-to-r from-green-300 to-emerald-400 bg-clip-text text-transparent">Agricultural</span> Business
            </h1>
            <p className="text-xl text-primary-200 leading-relaxed mb-8 max-w-lg">
              AgriLink connects farmers, seed sellers, suppliers, and buyers in one powerful digital marketplace. Trade smarter, grow faster.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="flex gap-2 mb-8 max-w-lg">
              <div className="flex-1 relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search seeds, tools, produce..."
                  className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-sm text-white placeholder-primary-300 border border-white/20 rounded-2xl focus:outline-none focus:border-white/50 focus:bg-white/15 transition-all"
                />
              </div>
              <button type="submit" className="px-6 py-4 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-2xl transition-all active:scale-95 shadow-lg shadow-primary-900/50">
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-4">
              <Link to="/register" className="px-8 py-4 bg-white text-primary-800 font-bold rounded-2xl hover:bg-primary-50 transition-all active:scale-95 shadow-xl">
                🚀 Get Started Free
              </Link>
              <Link to="/products" className="px-8 py-4 bg-primary-700/60 backdrop-blur-sm text-white font-semibold rounded-2xl hover:bg-primary-700 border border-primary-600 transition-all">
                🛒 Browse Market
              </Link>
            </div>

            <div className="flex items-center gap-6 mt-10">
              <div className="flex -space-x-2">
                {['A','B','C','D'].map((l, i) => (
                  <div key={i} className="w-9 h-9 rounded-full border-2 border-primary-700 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-xs font-bold text-white">
                    {l}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex text-yellow-400">{'★★★★★'}</div>
                <p className="text-primary-300 text-sm">Trusted by 10,000+ users</p>
              </div>
            </div>
          </div>

          {/* Right side visual */}
          <div className="hidden lg:grid grid-cols-2 gap-4 animate-fade-in">
            {[
              { icon: '🌱', label: 'Maize Seeds', price: '$12.99', tag: 'Seeds', color: 'bg-green-500' },
              { icon: '💧', label: 'NPK Fertilizer', price: '$28.50', tag: 'Fertilizer', color: 'bg-blue-500' },
              { icon: '🚜', label: 'Mini Tractor', price: '$1,200', tag: 'Equipment', color: 'bg-orange-500' },
              { icon: '🌾', label: 'Organic Wheat', price: '$8.00', tag: 'Produce', color: 'bg-yellow-500' },
            ].map((item, i) => (
              <div key={i} className={`glass rounded-2xl p-5 border border-white/20 backdrop-blur-md hover:scale-105 transition-transform cursor-pointer ${i === 1 ? 'mt-8' : ''} ${i === 3 ? '-mt-4' : ''}`}>
                <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center text-2xl mb-3 shadow-lg`}>
                  {item.icon}
                </div>
                <div className={`text-xs font-semibold px-2 py-0.5 rounded-full ${item.color} bg-opacity-20 text-white mb-2 inline-block`}>
                  {item.tag}
                </div>
                <p className="text-white font-semibold text-sm">{item.label}</p>
                <p className="text-primary-200 font-bold">{item.price}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <div key={i} className="text-center group">
                <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">{s.icon}</div>
                <div className="text-4xl font-black bg-gradient-to-r from-primary-600 to-earth-500 bg-clip-text text-transparent">{s.value}</div>
                <div className="text-gray-500 text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* USER ROLES */}
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white" id="roles">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Who is it for?</span>
            <h2 className="section-title mt-2">Built for Every Player in Agriculture</h2>
            <p className="section-subtitle">Join the marketplace that works for everyone in the agricultural value chain.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {roles.map((r, i) => (
              <div key={i} className="card p-6 group hover:-translate-y-2 transition-all duration-300">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${r.color} flex items-center justify-center text-3xl mb-4 shadow-lg group-hover:shadow-xl transition-shadow`}>
                  {r.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{r.title}</h3>
                <p className="text-gray-500 text-sm mb-4 leading-relaxed">{r.desc}</p>
                <ul className="space-y-2 mb-6">
                  {r.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="w-4 h-4 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-xs">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to={`/register?role=${r.role}`} className="btn-primary w-full text-sm py-2.5">
                  Join as {r.title}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-24 bg-gradient-to-br from-primary-900 to-primary-800" id="how">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-300 font-semibold text-sm uppercase tracking-wider">Simple Process</span>
            <h2 className="text-4xl font-bold text-white mt-2 mb-3">Get Started in Minutes</h2>
            <p className="text-primary-300 text-lg">Four simple steps to transform your agricultural business.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="relative">
                {i < steps.length - 1 && <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-primary-700 z-0" style={{ width: 'calc(100% - 4rem)', left: '4rem' }} />}
                <div className="relative z-10 text-center">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-primary-700/60 border border-primary-600 flex items-center justify-center text-2xl mb-4 backdrop-blur-sm">
                    {s.icon}
                  </div>
                  <div className="text-primary-400 text-5xl font-black mb-2 opacity-30">{s.step}</div>
                  <h3 className="text-white font-bold text-lg mb-2">{s.title}</h3>
                  <p className="text-primary-300 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      {featured.length > 0 && (
        <section className="py-24 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-12">
              <div>
                <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Marketplace</span>
                <h2 className="section-title mt-1">Featured Products</h2>
              </div>
              <Link to="/products" className="btn-secondary text-sm px-5 py-2">View All →</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* FEATURES */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Platform Features</span>
            <h2 className="section-title mt-2">Everything You Need to Succeed</h2>
            <p className="section-subtitle">Powerful features built specifically for the agricultural sector.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group">
                <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center text-2xl mb-4 group-hover:bg-primary-200 transition-colors">
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-primary-600 font-semibold text-sm uppercase tracking-wider">Testimonials</span>
            <h2 className="section-title mt-2">Loved by Agricultural Communities</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="card p-6 hover:-translate-y-1 transition-transform">
                <div className="flex text-yellow-400 mb-4">{'★'.repeat(t.rating)}</div>
                <p className="text-gray-600 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                    <p className="text-gray-500 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gradient-to-br from-primary-600 to-primary-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-400/20 rounded-full blur-3xl" />
        <div className="relative max-w-3xl mx-auto text-center px-4">
          <h2 className="text-5xl font-black text-white mb-6">Ready to Transform Your Agricultural Business?</h2>
          <p className="text-primary-200 text-xl mb-10">Join thousands of farmers, sellers, and suppliers who are already growing with AgriLink.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="px-10 py-4 bg-white text-primary-800 font-bold rounded-2xl hover:bg-primary-50 transition-all active:scale-95 shadow-2xl text-lg">
              🚀 Start For Free Today
            </Link>
            <Link to="/products" className="px-10 py-4 bg-primary-700/60 text-white font-semibold rounded-2xl hover:bg-primary-700 border border-primary-500 transition-all text-lg">
              🛒 Explore Marketplace
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
