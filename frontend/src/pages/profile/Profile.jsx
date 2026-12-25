import { useState } from 'react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import toast from 'react-hot-toast'

const roleLabels = { admin:'Administrator', farmer:'Farmer', seed_seller:'Seed Seller', supplier:'Supplier', buyer:'Buyer' }
const roleColors = { admin:'from-purple-500 to-indigo-600', farmer:'from-green-500 to-emerald-600', seed_seller:'from-yellow-500 to-orange-500', supplier:'from-blue-500 to-cyan-600', buyer:'from-primary-500 to-teal-500' }

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [tab, setTab] = useState('profile')
  const [saving, setSaving] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '', location: user?.location || '',
    bio: user?.bio || '', businessName: user?.businessName || ''
  })
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [avatarFile, setAvatarFile] = useState(null)

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (avatarFile) fd.append('avatar', avatarFile)
      const { data } = await api.put('/auth/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      updateUser(data.user)
      toast.success('Profile updated successfully! ✅')
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed') }
    setSaving(false)
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passForm.newPassword !== passForm.confirm) { toast.error('Passwords do not match'); return }
    setSaving(true)
    try {
      await api.put('/auth/change-password', { currentPassword: passForm.currentPassword, newPassword: passForm.newPassword })
      toast.success('Password changed successfully! 🔒')
      setPassForm({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password') }
    setSaving(false)
  }

  const avatar = avatarPreview || user?.avatar
  const joinDate = user?.joinedAt ? new Date(user.joinedAt).toLocaleDateString('en-US', { year:'numeric', month:'long' }) : 'Recently'

  return (
    <DashboardLayout title="Profile Settings" subtitle="Manage your account information">
      <div className="max-w-3xl mx-auto">
        {/* Profile header card */}
        <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${roleColors[user?.role]} p-1 mb-6 shadow-lg`}>
          <div className="bg-white rounded-[22px] p-6">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="relative group">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-3xl font-black shadow-lg">
                  {avatar ? <img src={avatar} alt="" className="w-full h-full object-cover" /> : user?.name?.charAt(0)}
                </div>
                <label className="absolute inset-0 bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                  <span className="text-white text-xs font-medium">📷 Change</span>
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="sr-only" />
                </label>
              </div>
              <div className="text-center sm:text-left">
                <h2 className="text-2xl font-black text-gray-900">{user?.name}</h2>
                <p className="text-gray-500 text-sm mb-2">{user?.email}</p>
                <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
                  <span className={`badge bg-gradient-to-r ${roleColors[user?.role]} text-white`}>{roleLabels[user?.role]}</span>
                  {user?.isVerified && <span className="badge bg-green-100 text-green-700">✓ Verified</span>}
                  <span className="badge bg-gray-100 text-gray-600">📅 Joined {joinDate}</span>
                </div>
              </div>
              <div className="sm:ml-auto flex gap-4 text-center">
                {[['Rating', `${user?.rating || 0}⭐`], ['Reviews', user?.totalReviews || 0]].map(([l, v]) => (
                  <div key={l}>
                    <p className="text-xl font-black text-gray-900">{v}</p>
                    <p className="text-xs text-gray-500">{l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-6">
          {[['profile','👤 Profile'], ['password','🔒 Password']].map(([t, l]) => (
            <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${tab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>{l}</button>
          ))}
        </div>

        {tab === 'profile' && (
          <form onSubmit={handleProfileSave} className="card p-6 space-y-5 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+1 234 567 890" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="City, Country" className="input-field" />
              </div>
              {['seed_seller','supplier'].includes(user?.role) && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Business Name</label>
                  <input value={form.businessName} onChange={e => setForm({...form, businessName: e.target.value})} className="input-field" />
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Bio</label>
              <textarea value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} placeholder="Tell buyers and sellers about yourself..." rows={3} className="input-field resize-none" />
            </div>
            <div className="pt-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Profile Photo</label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-primary-100 overflow-hidden flex items-center justify-center text-2xl font-bold text-primary-600">
                  {avatarPreview || user?.avatar ? <img src={avatarPreview || user?.avatar} alt="" className="w-full h-full object-cover" /> : user?.name?.charAt(0)}
                </div>
                <label className="btn-secondary cursor-pointer text-sm py-2">
                  📷 Upload New Photo
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="sr-only" />
                </label>
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full py-3.5">
              {saving ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</span> : '✅ Save Changes'}
            </button>
          </form>
        )}

        {tab === 'password' && (
          <form onSubmit={handlePasswordChange} className="card p-6 space-y-5 animate-fade-in">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
              🔒 Choose a strong password with at least 6 characters including letters and numbers.
            </div>
            {[['currentPassword','Current Password','Enter your current password'],['newPassword','New Password','Min. 6 characters'],['confirm','Confirm New Password','Repeat new password']].map(([k, label, ph]) => (
              <div key={k}>
                <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
                <input type="password" value={passForm[k]} onChange={e => setPassForm({...passForm, [k]: e.target.value})} placeholder={ph} required className={`input-field ${k === 'confirm' && passForm.confirm && passForm.newPassword !== passForm.confirm ? 'border-red-400' : ''}`} />
                {k === 'confirm' && passForm.confirm && passForm.newPassword !== passForm.confirm && <p className="text-red-500 text-xs mt-1">Passwords do not match</p>}
              </div>
            ))}
            <button type="submit" disabled={saving} className="btn-primary w-full py-3.5">
              {saving ? 'Changing Password...' : '🔒 Change Password'}
            </button>
          </form>
        )}
      </div>
    </DashboardLayout>
  )
}
