import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { OccupancyChart } from '../components/charts/OccupancyChart'
import { RevenueChart } from '../components/charts/RevenueChart'
import { CitationDonutChart } from '../components/charts/CitationChart'
import { reportsApi } from '../api/reports'
import { formatCurrency, capitalize } from '../utils'

function exportCSV(data: object[], filename: string) {
  if (!data.length) return
  const headers = Object.keys(data[0])
  const rows = data.map((r) => headers.map((h) => (r as any)[h]).join(','))
  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function Reports() {
  const [revenueDays, setRevenueDays] = useState(30)

  const { data: occupancy, isLoading: loadOcc } = useQuery({
    queryKey: ['reports', 'occupancy'],
    queryFn: () => reportsApi.occupancy(),
  })

  const { data: revenue, isLoading: loadRev } = useQuery({
    queryKey: ['reports', 'revenue', revenueDays],
    queryFn: () => reportsApi.revenue(revenueDays),
  })

  const { data: citations, isLoading: loadCit } = useQuery({
    queryKey: ['reports', 'citations'],
    queryFn: () => reportsApi.citations(),
  })

  return (
    <div className="space-y-6">
      {/* Occupancy Report */}
      <Card
        title="Occupancy Report"
        action={
          <Button
            size="sm"
            variant="neutral"
            onClick={() => occupancy && exportCSV(occupancy, 'occupancy-report.csv')}
          >
            Export CSV
          </Button>
        }
      >
        {loadOcc ? (
          <div className="h-64 bg-gray-100 dark:bg-gray-800 animate-pulse" />
        ) : (
          <>
            <OccupancyChart data={occupancy ?? []} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              {(occupancy ?? []).map((lot) => (
                <div key={lot.lot_id} className="border border-gray-200 dark:border-gray-700 p-3">
                  <p className="text-xs font-bold text-gray-500 uppercase truncate">{lot.lot_name}</p>
                  <p className="text-xl font-black text-gray-900 dark:text-white">{lot.occupancy_rate}%</p>
                  <p className="text-xs text-gray-400">{lot.occupied}/{lot.total} occupied</p>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* Revenue Report */}
      <Card
        title="Revenue Report"
        action={
          <div className="flex gap-2">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                onClick={() => setRevenueDays(d)}
                className={`px-3 py-1.5 text-xs font-bold border transition-colors ${
                  revenueDays === d
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}
              >
                {d}d
              </button>
            ))}
            <Button
              size="sm"
              variant="neutral"
              onClick={() => revenue?.daily && exportCSV(revenue.daily, 'revenue-report.csv')}
            >
              Export CSV
            </Button>
          </div>
        }
      >
        {loadRev ? (
          <div className="h-64 bg-gray-100 dark:bg-gray-800 animate-pulse" />
        ) : (
          <>
            <div className="flex gap-4 mb-4">
              <div className="border-l-4 border-blue-600 pl-3">
                <p className="text-xs font-bold text-gray-500 uppercase">Total Revenue</p>
                <p className="text-2xl font-black text-gray-900 dark:text-white">{formatCurrency(revenue?.total_revenue ?? 0)}</p>
              </div>
              {Object.entries(revenue?.by_type ?? {}).map(([type, amount]) => (
                <div key={type} className="border-l-4 border-gray-300 pl-3">
                  <p className="text-xs font-bold text-gray-500 uppercase">{capitalize(type)}</p>
                  <p className="text-xl font-black text-gray-900 dark:text-white">{formatCurrency(amount)}</p>
                </div>
              ))}
            </div>
            <RevenueChart data={revenue?.daily ?? []} />
          </>
        )}
      </Card>

      {/* Citations Report */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Citations by Violation Type">
          {loadCit ? (
            <div className="h-64 bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ) : (
            <CitationDonutChart data={citations?.by_violation_type ?? {}} />
          )}
        </Card>

        <Card title="Citation Summary">
          {loadCit ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-6 bg-gray-100 dark:bg-gray-800 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-6">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Total Citations</p>
                  <p className="text-3xl font-black text-gray-900 dark:text-white">{citations?.total_citations ?? 0}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase">Total Fines</p>
                  <p className="text-3xl font-black text-red-500">{formatCurrency(citations?.total_fines_issued ?? 0)}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-gray-500 uppercase mb-2">By Status</p>
                <div className="space-y-1">
                  {Object.entries(citations?.by_status ?? {}).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between py-1 border-b border-gray-100 dark:border-gray-800">
                      <span className="text-xs font-bold capitalize text-gray-700 dark:text-gray-300">{status.replace(/_/g, ' ')}</span>
                      <span className="text-xs font-black text-gray-900 dark:text-white">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
