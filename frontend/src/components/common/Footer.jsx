import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <span className="text-lg">🌱</span>
              </div>
              <span className="text-xl font-bold text-white">Agri<span className="text-primary-400">Link</span></span>
            </Link>
            <p className="text-sm leading-relaxed mb-4">Connecting farmers, seed sellers, suppliers, and buyers through technology. Modernizing African agriculture.</p>
            <div className="flex gap-3">
              {['facebook', 'twitter', 'instagram', 'linkedin'].map(s => (
                <a key={s} href="#" className="w-9 h-9 bg-gray-800 hover:bg-primary-600 rounded-lg flex items-center justify-center transition-colors">
                  <span className="text-xs capitalize">{s[0].toUpperCase()}</span>
                </a>
              ))}
            </div>
          </div>

          {[
            { title: 'Marketplace', links: [['Products', '/products'], ['Seeds', '/products?category=seeds'], ['Equipment', '/products?category=equipment'], ['Produce', '/products?category=produce']] },
            { title: 'Platform', links: [['Register', '/register'], ['Login', '/login'], ['Dashboard', '/dashboard'], ['How It Works', '/#how']] },
            { title: 'Support', links: [['FAQ', '#'], ['Contact', '#'], ['Terms', '#'], ['Privacy', '#']] }
          ].map(({ title, links }) => (
            <div key={title}>
              <h4 className="text-white font-semibold mb-4">{title}</h4>
              <ul className="space-y-2">
                {links.map(([label, href]) => (
                  <li key={label}><Link to={href} className="text-sm hover:text-primary-400 transition-colors">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm">© {new Date().getFullYear()} AgriLink. All rights reserved.</p>
          <p className="text-sm flex items-center gap-1">Made with <span className="text-red-400">❤️</span> for African Agriculture</p>
        </div>
      </div>
    </footer>
  )
}
