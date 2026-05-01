import { NavLink, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { useAuthStore } from '../../store/authStore'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '⊞' },
  { to: '/lots', label: 'Parking Lots', icon: '🅿' },
  { to: '/spots', label: 'Spots', icon: '⬡' },
  { to: '/sessions', label: 'Sessions', icon: '⏱' },
  { to: '/citations', label: 'Citations', icon: '📋' },
  { to: '/permits', label: 'Permits', icon: '🪪' },
  { to: '/payments', label: 'Payments', icon: '💳' },
  { to: '/vehicles', label: 'Vehicles', icon: '🚗' },
  { to: '/drivers', label: 'Drivers', icon: '👤' },
  { to: '/reports', label: 'Reports', icon: '📊' },
]

export function Sidebar() {
  const { user, logout } = useAuthStore()

  return (
    <aside className="w-56 min-h-screen bg-gray-900 flex flex-col fixed left-0 top-0 bottom-0 z-40">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 flex items-center justify-center">
            <span className="text-white font-black text-sm">P</span>
          </div>
          <div>
            <p className="text-white font-black text-sm leading-tight">PARK</p>
            <p className="text-blue-400 font-bold text-xs leading-tight">MANAGER</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-5 py-2.5 text-sm font-bold transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              )
            }
          >
            <span className="w-5 text-center text-base leading-none">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User info */}
      <div className="px-5 py-4 border-t border-gray-800">
        <div className="mb-3">
          <p className="text-white font-bold text-xs truncate">{user?.full_name}</p>
          <p className="text-gray-500 text-xs uppercase font-bold">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          className="w-full text-left text-xs text-red-400 font-bold hover:text-red-300 transition-colors uppercase tracking-wide"
        >
          → Logout
        </button>
      </div>
    </aside>
  )
}
