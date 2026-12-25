import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const roles = [
  { value: 'farmer', icon: '👨‍🌾', label: 'Farmer', desc: 'Buy supplies & sell produce', color: 'border-green-400 bg-green-50' },
  { value: 'seed_seller', icon: '🌱', label: 'Seed Seller', desc: 'List and sell seeds', color: 'border-yellow-400 bg-yellow-50' },
  { value: 'supplier', icon: '🚜', label: 'Supplier', desc: 'Provide equipment & tools', color: 'border-blue-400 bg-blue-50' },
  { value: 'buyer', icon: '🛒', label: 'Buyer', desc: 'Browse and buy products', color: 'border-purple-400 bg-purple-50' },
]

export default function Register() {
  const [params] = useSearchParams()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: params.get('role') || 'buyer', phone: '', location: '', businessName: ''
  })
  const [showPass, setShowPass] = useState(false)
  const { register, loading } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) return
    try {
      await register(form)
      navigate('/dashboard')
    } catch {}
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-earth-50 flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-primary-700 to-primary-900 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-10" />
        <Link to="/" className="relative flex items-center gap-2.5">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">🌱</div>
          <span className="text-2xl font-bold text-white">Agri<span className="text-primary-300">Link</span></span>
        </Link>
        <div className="relative">
          <div className="text-7xl mb-6 animate-float">🤝</div>
          <h2 className="text-4xl font-black text-white mb-4">Join Africa's Agricultural Community</h2>
          <p className="text-primary-200 text-lg leading-relaxed mb-8">Connect with thousands of farmers, sellers, suppliers, and buyers. Free to join, powerful to use.</p>
          <div className="space-y-3">
            {['✅ Free account creation', '✅ Access the full marketplace', '✅ Real-time messaging', '✅ Secure order management'].map((f, i) => (
              <p key={i} className="text-primary-200 text-sm">{f}</p>
            ))}
          </div>
        </div>
        <p className="relative text-primary-400 text-sm">© 2024 AgriLink. Connecting African Agriculture.</p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-md py-8">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center text-lg">🌱</div>
              <span className="text-xl font-bold text-gray-900">Agri<span className="text-primary-600">Link</span></span>
            </Link>
          </div>

          <div className="animate-slide-up">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Create your account</h1>
            <p className="text-gray-500 mb-8">Already have one? <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign in</Link></p>

            {/* Step indicator */}
            <div className="flex items-center gap-3 mb-8">
              {[1, 2].map(s => (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-400'}`}>{s}</div>
                  <span className={`text-xs font-medium ${step >= s ? 'text-primary-600' : 'text-gray-400'}`}>{s === 1 ? 'Basic Info' : 'Your Role'}</span>
                  {s === 1 && <div className={`flex-1 h-0.5 ${step > 1 ? 'bg-primary-600' : 'bg-gray-100'}`} />}
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmit}>
              {step === 1 && (
                <div className="space-y-4 animate-slide-up">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                    <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required placeholder="John Doe" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                    <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required placeholder="you@example.com" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                    <div className="relative">
                      <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm({...form, password: e.target.value})} required placeholder="Min. 6 characters" minLength={6} className="input-field pr-12" />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">{showPass ? '🙈' : '👁️'}</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm Password</label>
                    <input type="password" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} required placeholder="Repeat password" className={`input-field ${form.confirmPassword && form.password !== form.confirmPassword ? 'border-red-400 focus:ring-red-400' : ''}`} />
                    {form.confirmPassword && form.password !== form.confirmPassword && <p className="text-red-500 text-xs mt-1">Passwords do not match</p>}
                  </div>
                  <button type="button" onClick={() => setStep(2)} disabled={!form.name || !form.email || !form.password || form.password !== form.confirmPassword} className="btn-primary w-full py-3.5 text-base mt-2">
                    Continue →
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5 animate-slide-up">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">I am a...</label>
                    <div className="grid grid-cols-2 gap-3">
                      {roles.map(r => (
                        <label key={r.value} className={`flex flex-col gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all ${form.role === r.value ? r.color + ' border-opacity-100 shadow-sm' : 'border-gray-100 hover:border-gray-200'}`}>
                          <input type="radio" name="role" value={r.value} checked={form.role === r.value} onChange={e => setForm({...form, role: e.target.value})} className="sr-only" />
                          <span className="text-2xl">{r.icon}</span>
                          <span className="text-sm font-semibold text-gray-900">{r.label}</span>
                          <span className="text-xs text-gray-500">{r.desc}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {['seed_seller', 'supplier'].includes(form.role) && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Business Name</label>
                      <input type="text" value={form.businessName} onChange={e => setForm({...form, businessName: e.target.value})} placeholder="Your business name" className="input-field" />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Phone (optional)</label>
                      <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+1 234 567 890" className="input-field" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Location (optional)</label>
                      <input type="text" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="City, Country" className="input-field" />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-3">← Back</button>
                    <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 text-base">
                      {loading ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Creating...</span> : '🚀 Create Account'}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
