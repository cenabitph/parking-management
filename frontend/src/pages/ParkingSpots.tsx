import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { SpotStatusBadge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { spotsApi } from '../api/spots'
import { lotsApi } from '../api/lots'
import type { ParkingSpot, SpotStatus, SpotType } from '../types'
import clsx from 'clsx'

const spotColor: Record<string, string> = {
  available: 'bg-green-500 hover:bg-green-600',
  occupied: 'bg-red-500 hover:bg-red-600',
  reserved: 'bg-yellow-400 hover:bg-yellow-500',
  out_of_service: 'bg-gray-400 hover:bg-gray-500',
}

const schema = z.object({
  lot_id: z.coerce.number().min(1, 'Select a lot'),
  spot_number: z.string().min(1),
  floor: z.coerce.number().min(1),
  spot_type: z.string(),
  status: z.string(),
})
type FormData = z.infer<typeof schema>

export default function ParkingSpots() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [view, setView] = useState<'grid' | 'table'>('grid')
  const [filterLot, setFilterLot] = useState<number | undefined>()
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null)
  const [addModalOpen, setAddModalOpen] = useState(false)

  const { data: lots } = useQuery({
    queryKey: ['lots', 'all'],
    queryFn: () => lotsApi.list(1, 100),
  })

  const { data, isLoading } = useQuery({
    queryKey: ['spots', filterLot, page],
    queryFn: () => spotsApi.list(filterLot, page, 60),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { floor: 1, spot_type: 'regular', status: 'available' },
  })

  const createMut = useMutation({
    mutationFn: (data: FormData) => spotsApi.create(data as any),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['spots'] })
      toast.success('Spot created')
      setAddModalOpen(false)
      reset()
    },
  })

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: SpotStatus }) =>
      spotsApi.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['spots'] })
      toast.success('Spot status updated')
      setSelectedSpot(null)
    },
  })

  const spotTypeOptions = [
    { value: 'regular', label: 'Regular' },
    { value: 'handicap', label: 'Handicap' },
    { value: 'ev', label: 'EV Charging' },
    { value: 'reserved', label: 'Reserved' },
    { value: 'motorcycle', label: 'Motorcycle' },
  ]

  const statusOptions = [
    { value: 'available', label: 'Available' },
    { value: 'occupied', label: 'Occupied' },
    { value: 'reserved', label: 'Reserved' },
    { value: 'out_of_service', label: 'Out of Service' },
  ]

  return (
    <div className="space-y-4">
      <Card
        title="Parking Spots"
        action={
          <div className="flex gap-2">
            <button
              onClick={() => setView('grid')}
              className={clsx('px-3 py-1.5 text-xs font-bold border transition-colors', view === 'grid' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100')}
            >
              Grid
            </button>
            <button
              onClick={() => setView('table')}
              className={clsx('px-3 py-1.5 text-xs font-bold border transition-colors', view === 'table' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-100')}
            >
              Table
            </button>
            <Button onClick={() => setAddModalOpen(true)}>+ Add Spot</Button>
          </div>
        }
      >
        {/* Filters */}
        <div className="flex gap-3 mb-4 flex-wrap">
          <select
            className="px-3 py-2 border-2 border-gray-300 text-xs font-bold bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-white outline-none"
            value={filterLot ?? ''}
            onChange={(e) => { setFilterLot(e.target.value ? Number(e.target.value) : undefined); setPage(1) }}
          >
            <option value="">All Lots</option>
            {lots?.items.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>

          {/* Legend */}
          <div className="flex gap-3 items-center ml-auto">
            {Object.entries(spotColor).map(([s, c]) => (
              <div key={s} className="flex items-center gap-1">
                <div className={clsx('w-3 h-3', c.split(' ')[0])} />
                <span className="text-xs font-bold text-gray-500 capitalize">{s.replace(/_/g, ' ')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Grid View */}
        {view === 'grid' && (
          <div className="grid grid-cols-8 sm:grid-cols-12 md:grid-cols-16 gap-1.5">
            {isLoading
              ? Array.from({ length: 48 }).map((_, i) => (
                  <div key={i} className="w-10 h-10 bg-gray-200 dark:bg-gray-700 animate-pulse" />
                ))
              : (data?.items ?? []).map((spot: ParkingSpot) => (
                  <button
                    key={spot.id}
                    onClick={() => setSelectedSpot(spot)}
                    className={clsx(
                      'w-10 h-10 flex items-center justify-center text-white font-bold text-xs transition-colors cursor-pointer border-0',
                      spotColor[spot.status]
                    )}
                    title={`${spot.spot_number} — ${spot.status} — ${spot.spot_type}`}
                  >
                    {spot.spot_number.slice(-2)}
                  </button>
                ))}
          </div>
        )}

        {/* Table View */}
        {view === 'table' && (
          <div className="overflow-x-auto border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-900 text-white">
                  {['#', 'Spot No.', 'Lot', 'Floor', 'Type', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? Array.from({ length: 8 }).map((_, i) => (
                      <tr key={i}>
                        {Array.from({ length: 7 }).map((_, j) => (
                          <td key={j} className="px-4 py-3">
                            <div className="h-4 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />
                          </td>
                        ))}
                      </tr>
                    ))
                  : (data?.items ?? []).map((spot: ParkingSpot, i: number) => (
                      <tr key={spot.id} className={clsx('border-t border-gray-100 dark:border-gray-800', i % 2 === 0 ? 'bg-white dark:bg-gray-900' : 'bg-gray-50')}>
                        <td className="px-4 py-3 text-gray-500">{spot.id}</td>
                        <td className="px-4 py-3 font-bold">{spot.spot_number}</td>
                        <td className="px-4 py-3">{spot.lot_id}</td>
                        <td className="px-4 py-3">{spot.floor}</td>
                        <td className="px-4 py-3 capitalize">{spot.spot_type}</td>
                        <td className="px-4 py-3"><SpotStatusBadge status={spot.status} /></td>
                        <td className="px-4 py-3">
                          <Button size="sm" variant="neutral" onClick={() => setSelectedSpot(spot)}>Edit Status</Button>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        )}

        {data && (
          <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPageChange={setPage} />
        )}
      </Card>

      {/* Spot Detail Modal */}
      <Modal
        open={!!selectedSpot}
        onClose={() => setSelectedSpot(null)}
        title={`Spot ${selectedSpot?.spot_number ?? ''}`}
        size="sm"
        footer={<Button variant="neutral" onClick={() => setSelectedSpot(null)}>Close</Button>}
      >
        {selectedSpot && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs font-bold text-gray-500 uppercase">Type</p><p className="font-bold capitalize">{selectedSpot.spot_type}</p></div>
              <div><p className="text-xs font-bold text-gray-500 uppercase">Floor</p><p className="font-bold">{selectedSpot.floor}</p></div>
              <div><p className="text-xs font-bold text-gray-500 uppercase">Current Status</p><SpotStatusBadge status={selectedSpot.status} /></div>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase mb-2">Update Status</p>
              <div className="grid grid-cols-2 gap-2">
                {statusOptions.map((opt) => (
                  <Button
                    key={opt.value}
                    size="sm"
                    variant={selectedSpot.status === opt.value ? 'primary' : 'neutral'}
                    loading={statusMut.isPending}
                    onClick={() => statusMut.mutate({ id: selectedSpot.id, status: opt.value as SpotStatus })}
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Spot Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => { setAddModalOpen(false); reset() }}
        title="Add Parking Spot"
        footer={
          <>
            <Button variant="neutral" onClick={() => setAddModalOpen(false)}>Cancel</Button>
            <Button form="spot-form" type="submit" loading={createMut.isPending}>Create Spot</Button>
          </>
        }
      >
        <form id="spot-form" onSubmit={handleSubmit((d) => createMut.mutate(d))} className="space-y-4">
          <Select
            {...register('lot_id')}
            label="Parking Lot"
            options={lots?.items.map((l) => ({ value: String(l.id), label: l.name })) ?? []}
            placeholder="Select a lot"
            error={errors.lot_id?.message}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input {...register('spot_number')} label="Spot Number" placeholder="A-01" error={errors.spot_number?.message} />
            <Input {...register('floor')} label="Floor" type="number" min={1} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select {...register('spot_type')} label="Type" options={spotTypeOptions} />
            <Select {...register('status')} label="Status" options={statusOptions} />
          </div>
        </form>
      </Modal>
    </div>
  )
}
