import clsx from 'clsx'

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral' | 'dark' | 'purple'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  primary: 'bg-blue-600 text-white',
  success: 'bg-green-500 text-white',
  warning: 'bg-yellow-400 text-black',
  danger: 'bg-red-500 text-white',
  neutral: 'bg-gray-200 text-gray-800',
  dark: 'bg-gray-900 text-white',
  purple: 'bg-purple-600 text-white',
}

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span className={clsx('status-badge', variantClasses[variant], className)}>
      {children}
    </span>
  )
}

// Spot status → badge variant mapping
export function SpotStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    available: 'success',
    occupied: 'danger',
    reserved: 'warning',
    out_of_service: 'neutral',
  }
  return <Badge variant={map[status] ?? 'neutral'}>{status.replace(/_/g, ' ')}</Badge>
}

export function SessionStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    active: 'success',
    completed: 'primary',
    cancelled: 'neutral',
  }
  return <Badge variant={map[status] ?? 'neutral'}>{status}</Badge>
}

export function CitationStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    unpaid: 'danger',
    paid: 'success',
    appealed: 'warning',
    dismissed: 'neutral',
    under_review: 'purple',
  }
  return <Badge variant={map[status] ?? 'neutral'}>{status.replace(/_/g, ' ')}</Badge>
}

export function PermitStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    active: 'success',
    expired: 'danger',
    revoked: 'neutral',
  }
  return <Badge variant={map[status] ?? 'neutral'}>{status}</Badge>
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    pending: 'warning',
    completed: 'success',
    failed: 'danger',
    refunded: 'neutral',
  }
  return <Badge variant={map[status] ?? 'neutral'}>{status}</Badge>
}
