import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-earth-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md animate-fade-in">
        <div className="text-9xl mb-6 animate-float">🌾</div>
        <h1 className="text-8xl font-black text-primary-600 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Page Not Found</h2>
        <p className="text-gray-500 mb-8 leading-relaxed">
          Looks like this field is empty! The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary px-8 py-3">🏠 Go Home</Link>
          <Link to="/products" className="btn-secondary px-8 py-3">🛒 Browse Market</Link>
        </div>
      </div>
    </div>
  )
}
