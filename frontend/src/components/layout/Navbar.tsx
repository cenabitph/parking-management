import { useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'

const pageTitle: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/lots': 'Parking Lots',
  '/spots': 'Parking Spots',
  '/sessions': 'Sessions',
  '/citations': 'Citations',
  '/permits': 'Permits',
  '/payments': 'Payments',
  '/vehicles': 'Vehicles',
  '/drivers': 'Drivers / Users',
  '/reports': 'Reports',
}

export function Navbar() {
  const location = useLocation()
  const title = pageTitle[location.pathname] ?? 'Parking Manager'
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark')
      document.body.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
      document.body.classList.remove('dark')
    }
  }, [dark])

  return (
    <header className="h-14 bg-white border-b border-gray-200 dark:bg-gray-900 dark:border-gray-700 flex items-center justify-between px-6 sticky top-0 z-30">
      <h1 className="text-sm font-black uppercase tracking-widest text-gray-900 dark:text-white">
        {title}
      </h1>
      <div className="flex items-center gap-4">
        <button
          onClick={() => setDark((d) => !d)}
          className="w-8 h-8 flex items-center justify-center border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm"
          title="Toggle dark mode"
        >
          {dark ? '☀' : '◑'}
        </button>
        <div className="w-8 h-8 bg-blue-600 flex items-center justify-center">
          <span className="text-white font-bold text-xs">A</span>
        </div>
      </div>
    </header>
  )
}
