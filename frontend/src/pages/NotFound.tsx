import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-8xl font-black text-gray-200 dark:text-gray-800 select-none">404</div>
        <div className="w-16 h-1 bg-blue-600 mx-auto my-4" />
        <h1 className="text-xl font-black uppercase tracking-widest text-gray-900 dark:text-white">
          Page Not Found
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 mb-6">
          The page you're looking for doesn't exist.
        </p>
        <Link to="/dashboard" className="flat-btn-primary inline-block px-6 py-3 text-sm">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
