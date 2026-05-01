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
import { SessionStatusBadge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { sessionsApi } from '../api/sessions'
import { spotsApi } from '../api/spots'
import { formatDateTime, formatDuration, formatCurrency } from '../utils'
import type { ParkingSession } from '../types'

const enterSchema = z.object({
  plate_number: z.string().min(1, 'Plate number is required'),
  spot_id: z.coerce.number().min(1, 'Select a spot'),
})
type EnterForm = z.infer<typeof enterSchema>

export default function Sessions() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [activeOnly, setActiveOnly] = useState(false)
  const [enterOpen, setEnterOpen] = useState(false)
  const [exitSession, setExitSession] = useState<ParkingSession | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['sessions', page, activeOnly],
    queryFn: () => sessionsApi.list(page, 20, activeOnly),
    refetchInterval: activeOnly ? 30_000 : undefined,
  })

  const { data: availableSpots } = useQuery({
    queryKey: ['spots', 'available'],
    queryFn: () => spotsApi.list(undefined, 1, 200),
    select: (d) => d.items.filter((s) => s.status === 'available'),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm<EnterForm>({
    resolver: zodResolver(enterSchema),
  })

  const enterMut = useMutation({
    mutationFn: (data: EnterForm) => sessionsApi.enter(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sessions'] })
      qc.invalidateQueries({ queryKey: ['spots'] })
      toast.success('Vehicle entered successfully')
      setEnterOpen(false)
      reset()
    },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? 'Failed to enter vehicle'),
  })

  const exitMut = useMutation({
    mutationFn: (id: number) => sessionsApi.exit(id),
    onSuccess: (session) => {
      qc.invalidateQueries({ queryKey: ['sessions'] })
      qc.invalidateQueries({ queryKey: ['spots'] })
      toast.success(`Vehicle exited — Fee: ${formatCurrency(session.fee ?? 0)}`)
      setExitSession(null)
    },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? 'Failed to exit vehicle'),
  })

  const columns = [
    { key: 'id', header: '#', className: 'w-12' },
    { key: 'plate_number', header: 'Plate', render: (r: ParkingSession) => <span className="font-bold font-mono">{r.plate_number ?? '—'}</span> },
    { key: 'spot', header: 'Spot', render: (r: ParkingSession) => r.spot_number ? `${r.lot_name} › ${r.spot_number}` : '—' },
    { key: 'entry_time', header: 'Entry', render: (r: ParkingSession) => formatDateTime(r.entry_time) },
    { key: 'exit_time', header: 'Exit', render: (r: ParkingSession) => r.exit_time ? formatDateTime(r.exit_time) : <span className="text-green-500 font-bold text-xs">ACTIVE</span> },
    { key: 'duration', header: 'Duration', render: (r: ParkingSession) => r.duration_minutes ? formatDuration(r.duration_minutes) : '—' },
    { key: 'fee', header: 'Fee', render: (r: ParkingSession) => r.fee != null ? <span className="font-bold">{formatCurrency(r.fee)}</span> : '—' },
    { key: 'status', header: 'Status', render: (r: ParkingSession) => <SessionStatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: '',
      render: (r: ParkingSession) =>
        r.status === 'active' ? (
          <Button size="sm" variant="danger" onClick={() => setExitSession(r)}>
            Exit
          </Button>
        ) : null,
    },
  ]

  return (
    <div className="space-y-4">
      <Card
        title="Parking Sessions"
        action={
          <div className="flex gap-2 items-center">
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={activeOnly}
                onChange={(e) => { setActiveOnly(e.target.checked); setPage(1) }}
                className="w-4 h-4"
              />
              Active Only
            </label>
            <Button onClick={() => setEnterOpen(true)}>+ Enter Vehicle</Button>
          </div>
        }
      >
        <Table
          columns={columns}
          data={data?.items ?? []}
          keyExtractor={(r) => r.id}
          loading={isLoading}
          emptyMessage="No sessions found"
        />
        {data && (
          <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPageChange={setPage} />
        )}
      </Card>

      {/* Enter Vehicle Modal */}
      <Modal
        open={enterOpen}
        onClose={() => { setEnterOpen(false); reset() }}
        title="Enter Vehicle"
        footer={
          <>
            <Button variant="neutral" onClick={() => setEnterOpen(false)}>Cancel</Button>
            <Button form="enter-form" type="submit" loading={enterMut.isPending} variant="success">
              Enter Vehicle
            </Button>
          </>
        }
      >
        <form id="enter-form" onSubmit={handleSubmit((d) => enterMut.mutate(d))} className="space-y-4">
          <Input
            {...register('plate_number')}
            label="Plate Number"
            placeholder="ABC-1234"
            error={errors.plate_number?.message}
            className="font-mono uppercase"
          />
          <Select
            {...register('spot_id')}
            label="Parking Spot"
            options={
              (availableSpots ?? []).map((s) => ({
                value: String(s.id),
                label: `Spot ${s.spot_number} — Floor ${s.floor} (${s.spot_type})`,
              }))
            }
            placeholder="Select an available spot"
            error={errors.spot_id?.message}
          />
        </form>
      </Modal>

      {/* Exit Vehicle Confirm */}
      <ConfirmDialog
        open={!!exitSession}
        onClose={() => setExitSession(null)}
        onConfirm={() => exitSession && exitMut.mutate(exitSession.id)}
        title="Exit Vehicle"
        message={`Exit vehicle ${exitSession?.plate_number ?? ''}? The parking fee will be automatically calculated.`}
        confirmLabel="Confirm Exit"
        loading={exitMut.isPending}
      />
    </div>
  )
}
