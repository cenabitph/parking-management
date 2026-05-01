import clsx from 'clsx'
import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  title?: string
  action?: ReactNode
}

export function Card({ children, className, title, action }: CardProps) {
  return (
    <div className={clsx('flat-card', className)}>
      {(title || action) && (
        <div className="flex items-center justify-between mb-4">
          {title && <h2 className="text-base font-bold text-gray-900 dark:text-white uppercase tracking-wide">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </div>
  )
}

interface KpiCardProps {
  title: string
  value: string | number
  subtitle?: string
  colorClass?: string
  icon?: ReactNode
}

export function KpiCard({ title, value, subtitle, colorClass = 'bg-blue-600', icon }: KpiCardProps) {
  return (
    <div className="bg-white border border-gray-200 dark:bg-gray-900 dark:border-gray-700 flex overflow-hidden">
      <div className={clsx('w-2 flex-shrink-0', colorClass)} />
      <div className="p-5 flex-1">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest dark:text-gray-400">{title}</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-1 dark:text-gray-400">{subtitle}</p>}
      </div>
      {icon && <div className="p-5 flex items-center text-gray-300 dark:text-gray-700">{icon}</div>}
    </div>
  )
}
