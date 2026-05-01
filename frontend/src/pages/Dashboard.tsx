import { useQuery } from '@tanstack/react-query'
import { KpiCard } from '../components/ui/Card'
import { Card } from '../components/ui/Card'
import { Table } from '../components/ui/Table'
import { CitationStatusBadge } from '../components/ui/Badge'
import { OccupancyChart } from '../components/charts/OccupancyChart'
import { RevenueChart } from '../components/charts/RevenueChart'
import { reportsApi } from '../api/reports'
import { sessionsApi } from '../api/sessions'
import { citationsApi } from '../api/citations'
import { spotsApi } from '../api/spots'
import { formatCurrency, formatDateTime } from '../utils'
import type { Citation, ParkingSpot } from '../types'
import clsx from 'clsx'

export default function Dashboard() {
  const { data: occupancy, isLoading: loadingOcc } = useQuery({
    queryKey: ['reports', 'occupancy'],
    queryFn: () => reportsApi.occupancy(),
  })

  const { data: revenue, isLoading: loadingRev } = useQuery({
    queryKey: ['reports', 'revenue'],
    queryFn: () => reportsApi.revenue(30),
  })

  const { data: activeSessions } = useQuery({
    queryKey: ['sessions', 'active'],
    queryFn: () => sessionsApi.list(1, 5, true),
    refetchInterval: 30_000,
  })

  const { data: recentCitations } = useQuery({
    queryKey: ['citations', 'recent'],
    queryFn: () => citationsApi.list(1, 5),
  })

  const { data: allSpots } = useQuery({
    queryKey: ['spots', 'all'],
    queryFn: () => spotsApi.list(undefined, 1, 200),
  })

  const totalSpots = allSpots?.total ?? 0
  const availableSpots = allSpots?.items.filter((s) => s.status === 'available').length ?? 0
  const activeSessCount = activeSessions?.total ?? 0
  const totalRevenue = revenue?.total_revenue ?? 0

  // Spot color map
  const spotColor: Record<string, string> = {
    available: 'bg-green-500',
    occupied: 'bg-red-500',
    reserved: 'bg-yellow-400',
    out_of_service: 'bg-gray-400',
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Spots"
          value={totalSpots}
          colorClass="bg-gray-900"
        />
        <KpiCard
          title="Available"
          value={availableSpots}
          subtitle={`${totalSpots ? Math.round((availableSpots / totalSpots) * 100) : 0}% of total`}
          colorClass="bg-green-500"
        />
        <KpiCard
          title="Active Sessions"
          value={activeSessCount}
          colorClass="bg-blue-600"
        />
        <KpiCard
          title="Revenue (30d)"
          value={formatCurrency(totalRevenue)}
          colorClass="bg-purple-600"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Occupancy by Lot">
          {loadingOcc ? (
            <div className="h-64 bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ) : (
            <OccupancyChart data={occupancy ?? []} />
          )}
        </Card>

        <Card title="Revenue — Last 30 Days">
          {loadingRev ? (
            <div className="h-64 bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ) : (
            <RevenueChart data={revenue?.daily ?? []} />
          )}
        </Card>
      </div>

      {/* Live Spot Grid + Recent Citations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Spot Grid */}
        <Card title="Live Spot Overview" className="lg:col-span-2">
          <div className="flex gap-3 mb-3 flex-wrap">
            {Object.entries(spotColor).map(([status, color]) => (
              <div key={status} className="flex items-center gap-1.5">
                <div className={clsx('w-3 h-3', color)} />
                <span className="text-xs font-bold text-gray-600 dark:text-gray-400 capitalize">
                  {status.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-10 sm:grid-cols-15 gap-1 max-h-48 overflow-y-auto">
            {(allSpots?.items ?? []).map((spot: ParkingSpot) => (
              <div
                key={spot.id}
                className={clsx('w-6 h-6 flex items-center justify-center', spotColor[spot.status])}
                title={`${spot.spot_number} — ${spot.status}`}
              />
            ))}
          </div>
        </Card>

        {/* Recent Citations */}
        <Card title="Recent Citations">
          <div className="space-y-2">
            {recentCitations?.items.length === 0 && (
              <p className="text-xs text-gray-400 font-medium">No citations yet.</p>
            )}
            {recentCitations?.items.map((c: Citation) => (
              <div key={c.id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                <div>
                  <p className="text-xs font-bold text-gray-800 dark:text-gray-200">{c.plate_number ?? `#${c.vehicle_id}`}</p>
                  <p className="text-xs text-gray-500">{c.violation_type.replace(/_/g, ' ')}</p>
                </div>
                <CitationStatusBadge status={c.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
