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
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { vehiclesApi } from '../api/vehicles'
import { formatDate } from '../utils'
import type { Vehicle } from '../types'

const schema = z.object({
  plate_number: z.string().min(1, 'Plate number required'),
  make: z.string().optional(),
  model: z.string().optional(),
  color: z.string().optional(),
  year: z.coerce.number().optional(),
  vehicle_type: z.string(),
})

const TYPE_OPTIONS = [
  { value: 'car', label: 'Car' },
  { value: 'truck', label: 'Truck' },
  { value: 'motorcycle', label: 'Motorcycle' },
  { value: 'ev', label: 'Electric Vehicle' },
  { value: 'van', label: 'Van' },
]

export default function Vehicles() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editVehicle, setEditVehicle] = useState<Vehicle | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['vehicles', page],
    queryFn: () => vehiclesApi.list(page),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const createMut = useMutation({
    mutationFn: (d: any) => vehiclesApi.create(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vehicles'] })
      toast.success('Vehicle added')
      setModalOpen(false)
      reset()
    },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? 'Failed'),
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => vehiclesApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vehicles'] })
      toast.success('Vehicle updated')
      setModalOpen(false)
      setEditVehicle(null)
      reset()
    },
  })

  function openEdit(v: Vehicle) {
    setEditVehicle(v)
    reset({ plate_number: v.plate_number, make: v.make ?? '', model: v.model ?? '', color: v.color ?? '', year: v.year ?? undefined, vehicle_type: v.vehicle_type })
    setModalOpen(true)
  }

  const columns = [
    { key: 'id', header: '#', className: 'w-12' },
    { key: 'plate_number', header: 'Plate', render: (r: Vehicle) => <span className="font-bold font-mono bg-yellow-400 text-black px-2 py-0.5 text-xs">{r.plate_number}</span> },
    { key: 'make', header: 'Make / Model', render: (r: Vehicle) => [r.make, r.model].filter(Boolean).join(' ') || '—' },
    { key: 'color', header: 'Color', render: (r: Vehicle) => r.color ?? '—' },
    { key: 'year', header: 'Year', render: (r: Vehicle) => r.year ?? '—' },
    { key: 'vehicle_type', header: 'Type', render: (r: Vehicle) => <span className="capitalize font-bold">{r.vehicle_type}</span> },
    { key: 'created_at', header: 'Added', render: (r: Vehicle) => formatDate(r.created_at) },
    {
      key: 'actions',
      header: '',
      render: (r: Vehicle) => (
        <Button size="sm" variant="neutral" onClick={() => openEdit(r)}>Edit</Button>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <Card
        title="Vehicles"
        action={<Button onClick={() => { setEditVehicle(null); reset({ vehicle_type: 'car' }); setModalOpen(true) }}>+ Add Vehicle</Button>}
      >
        <Table
          columns={columns}
          data={data?.items ?? []}
          keyExtractor={(r) => r.id}
          loading={isLoading}
          emptyMessage="No vehicles registered"
        />
        {data && (
          <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPageChange={setPage} />
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditVehicle(null); reset() }}
        title={editVehicle ? 'Edit Vehicle' : 'Add Vehicle'}
        footer={
          <>
            <Button variant="neutral" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button form="vehicle-form" type="submit" loading={createMut.isPending || updateMut.isPending}>
              {editVehicle ? 'Save Changes' : 'Add Vehicle'}
            </Button>
          </>
        }
      >
        <form
          id="vehicle-form"
          onSubmit={handleSubmit((d) =>
            editVehicle ? updateMut.mutate({ id: editVehicle.id, data: d }) : createMut.mutate(d)
          )}
          className="space-y-4"
        >
          <Input {...register('plate_number')} label="Plate Number" placeholder="ABC-1234" error={(errors as any).plate_number?.message} className="font-mono uppercase" />
          <div className="grid grid-cols-2 gap-4">
            <Input {...register('make')} label="Make" placeholder="Toyota" />
            <Input {...register('model')} label="Model" placeholder="Camry" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input {...register('color')} label="Color" placeholder="White" />
            <Input {...register('year')} label="Year" type="number" placeholder="2023" />
          </div>
          <Select {...register('vehicle_type')} label="Vehicle Type" options={TYPE_OPTIONS} />
        </form>
      </Modal>
    </div>
  )
}
