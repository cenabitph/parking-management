import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Table } from '../components/ui/Table'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Pagination } from '../components/ui/Pagination'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { lotsApi } from '../api/lots'
import { spotsApi } from '../api/spots'
import type { ParkingLot, ParkingSpot } from '../types'
import clsx from 'clsx'

const schema = z.object({
  name: z.string().min(1),
  address: z.string().optional(),
  total_floors: z.coerce.number().min(1),
  hourly_rate: z.coerce.number().min(0),
  daily_max_rate: z.coerce.number().optional(),
  description: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const spotColor: Record<string, string> = {
  available: 'bg-green-500',
  occupied: 'bg-red-500',
  reserved: 'bg-yellow-400',
  out_of_service: 'bg-gray-400',
}

export default function ParkingLots() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editLot, setEditLot] = useState<ParkingLot | null>(null)
  const [floorPlanLot, setFloorPlanLot] = useState<ParkingLot | null>(null)
  const [deleteLot, setDeleteLot] = useState<ParkingLot | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['lots', page],
    queryFn: () => lotsApi.list(page),
  })

  const { data: floorSpots } = useQuery({
    queryKey: ['lots', floorPlanLot?.id, 'spots'],
    queryFn: () => lotsApi.getSpots(floorPlanLot!.id, 1, 200),
    enabled: !!floorPlanLot,
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const createMut = useMutation({
    mutationFn: (data: FormData) => lotsApi.create(data as any),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lots'] })
      toast.success('Parking lot created')
      setModalOpen(false)
      reset()
    },
    onError: () => toast.error('Failed to create lot'),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) => lotsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lots'] })
      toast.success('Parking lot updated')
      setModalOpen(false)
      setEditLot(null)
      reset()
    },
    onError: () => toast.error('Failed to update lot'),
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => lotsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lots'] })
      toast.success('Lot deleted')
      setDeleteLot(null)
    },
    onError: () => toast.error('Failed to delete lot'),
  })

  function openCreate() {
    setEditLot(null)
    reset({})
    setModalOpen(true)
  }

  function openEdit(lot: ParkingLot) {
    setEditLot(lot)
    reset({
      name: lot.name,
      address: lot.address ?? '',
      total_floors: lot.total_floors,
      hourly_rate: lot.hourly_rate,
      daily_max_rate: lot.daily_max_rate ?? undefined,
      description: lot.description ?? '',
    })
    setModalOpen(true)
  }

  function onSubmit(data: FormData) {
    if (editLot) {
      updateMut.mutate({ id: editLot.id, data })
    } else {
      createMut.mutate(data)
    }
  }

  const columns = [
    { key: 'id', header: '#', className: 'w-12' },
    { key: 'name', header: 'Name', render: (row: ParkingLot) => <span className="font-bold">{row.name}</span> },
    { key: 'address', header: 'Address', render: (row: ParkingLot) => row.address ?? '—' },
    { key: 'total_floors', header: 'Floors' },
    { key: 'hourly_rate', header: 'Rate/hr', render: (row: ParkingLot) => `$${row.hourly_rate}` },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: ParkingLot) => (
        <div className="flex gap-2">
          <Button size="sm" variant="neutral" onClick={() => setFloorPlanLot(row)}>
            Floor Plan
          </Button>
          <Button size="sm" variant="primary" onClick={() => openEdit(row)}>Edit</Button>
          <Button size="sm" variant="danger" onClick={() => setDeleteLot(row)}>Delete</Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <Card
        title="Parking Lots"
        action={<Button onClick={openCreate}>+ Add Lot</Button>}
      >
        <Table
          columns={columns}
          data={data?.items ?? []}
          keyExtractor={(r) => r.id}
          loading={isLoading}
          emptyMessage="No parking lots found"
        />
        {data && (
          <Pagination
            page={data.page}
            pages={data.pages}
            total={data.total}
            pageSize={data.page_size}
            onPageChange={setPage}
          />
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditLot(null); reset() }}
        title={editLot ? 'Edit Parking Lot' : 'Add Parking Lot'}
        footer={
          <>
            <Button variant="neutral" onClick={() => { setModalOpen(false); setEditLot(null); reset() }}>Cancel</Button>
            <Button form="lot-form" type="submit" loading={createMut.isPending || updateMut.isPending}>
              {editLot ? 'Save Changes' : 'Create Lot'}
            </Button>
          </>
        }
      >
        <form id="lot-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input {...register('name')} label="Lot Name" error={errors.name?.message} placeholder="Main Street Garage" />
          <Input {...register('address')} label="Address" placeholder="123 Main St" />
          <div className="grid grid-cols-2 gap-4">
            <Input {...register('total_floors')} label="Floors" type="number" min={1} error={errors.total_floors?.message} />
            <Input {...register('hourly_rate')} label="Hourly Rate ($)" type="number" step="0.01" error={errors.hourly_rate?.message} />
          </div>
          <Input {...register('daily_max_rate')} label="Daily Max Rate ($)" type="number" step="0.01" placeholder="Optional" />
          <Input {...register('description')} label="Description" placeholder="Optional notes" />
        </form>
      </Modal>

      {/* Floor Plan Modal */}
      <Modal
        open={!!floorPlanLot}
        onClose={() => setFloorPlanLot(null)}
        title={`Floor Plan — ${floorPlanLot?.name ?? ''}`}
        size="lg"
      >
        <div className="flex gap-3 mb-4 flex-wrap">
          {Object.entries(spotColor).map(([status, color]) => (
            <div key={status} className="flex items-center gap-1.5">
              <div className={clsx('w-3 h-3', color)} />
              <span className="text-xs font-bold text-gray-600 capitalize">{status.replace(/_/g, ' ')}</span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-10 gap-1.5 max-h-72 overflow-y-auto">
          {(floorSpots?.items ?? []).map((spot: ParkingSpot) => (
            <div
              key={spot.id}
              className={clsx('w-8 h-8 flex items-center justify-center text-xs font-bold text-white', spotColor[spot.status])}
              title={`${spot.spot_number} — ${spot.status}`}
            >
              {spot.spot_number.slice(-2)}
            </div>
          ))}
          {floorSpots?.items.length === 0 && (
            <p className="col-span-10 text-center text-gray-400 text-sm py-8">No spots in this lot.</p>
          )}
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteLot}
        onClose={() => setDeleteLot(null)}
        onConfirm={() => deleteLot && deleteMut.mutate(deleteLot.id)}
        title="Delete Parking Lot"
        message={`Are you sure you want to delete "${deleteLot?.name}"? This will remove all spots and sessions.`}
        confirmLabel="Delete"
        loading={deleteMut.isPending}
      />
    </div>
  )
}
