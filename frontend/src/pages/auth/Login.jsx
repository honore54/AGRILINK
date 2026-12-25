import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const { login, loading } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = await login(form.email, form.password)
      navigate('/dashboard')
    } catch {}
  }

  const demoLogins = [
    { label: 'Admin', email: 'admin@agrilink.com', password: 'admin123', color: 'bg-purple-100 text-purple-700 hover:bg-purple-200' },
    { label: 'Farmer', email: 'farmer@agrilink.com', password: 'farmer123', color: 'bg-green-100 text-green-700 hover:bg-green-200' },
    { label: 'Buyer', email: 'buyer@agrilink.com', password: 'buyer123', color: 'bg-blue-100 text-blue-700 hover:bg-blue-200' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-earth-50 flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-primary-700 to-primary-900 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-10" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl" />
        <div className="relative">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">🌱</div>
            <span className="text-2xl font-bold text-white">Agri<span className="text-primary-300">Link</span></span>
          </Link>
        </div>
        <div className="relative">
          <div className="text-7xl mb-6 animate-float">🌾</div>
          <h2 className="text-4xl font-black text-white mb-4 leading-tight">Welcome Back to the Agricultural Revolution</h2>
          <p className="text-primary-200 text-lg leading-relaxed">Your marketplace for seeds, equipment, produce, and connections that matter.</p>
          <div className="mt-10 grid grid-cols-2 gap-4">
            {[['10K+','Farmers'],['50K+','Products'],['200K+','Orders'],['⭐ 4.9','Rating']].map(([v,l],i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <div className="text-2xl font-bold text-white">{v}</div>
                <div className="text-primary-300 text-sm">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-primary-400 text-sm">© 2024 AgriLink. Connecting African Agriculture.</p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center text-lg">🌱</div>
              <span className="text-xl font-bold text-gray-900">Agri<span className="text-primary-600">Link</span></span>
            </Link>
          </div>

          <div className="animate-slide-up">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Sign in to your account</h1>
            <p className="text-gray-500 mb-8">Don't have an account? <Link to="/register" className="text-primary-600 font-semibold hover:underline">Register free</Link></p>

            {/* Demo accounts */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6">
              <p className="text-xs font-semibold text-amber-700 mb-2">🎯 Quick Demo Login:</p>
              <div className="flex gap-2 flex-wrap">
                {demoLogins.map(d => (
                  <button key={d.label} onClick={() => setForm({ email: d.email, password: d.password })} className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${d.color}`}>
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required placeholder="you@example.com" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm({...form, password: e.target.value})} required placeholder="••••••••" className="input-field pr-12" />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
                {loading ? (
                  <span className="flex items-center gap-2 justify-center">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : '🚀 Sign In'}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-500">New to AgriLink? <Link to="/register" className="text-primary-600 font-semibold hover:underline">Create a free account →</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
