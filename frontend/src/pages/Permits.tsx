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
import { PermitStatusBadge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { permitsApi } from '../api/permits'
import { vehiclesApi } from '../api/vehicles'
import { lotsApi } from '../api/lots'
import { formatDate } from '../utils'
import type { Permit, PermitStatus } from '../types'
import clsx from 'clsx'

const TABS: { value: PermitStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'expired', label: 'Expired' },
  { value: 'revoked', label: 'Revoked' },
]

const schema = z.object({
  vehicle_id: z.coerce.number().min(1, 'Select a vehicle'),
  lot_id: z.coerce.number().min(1, 'Select a lot'),
  permit_type: z.string().min(1),
  start_date: z.string().min(1),
  end_date: z.string().min(1),
})

export default function Permits() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [tab, setTab] = useState<PermitStatus | ''>('')
  const [createOpen, setCreateOpen] = useState(false)
  const [revokePermit, setRevokePermit] = useState<Permit | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['permits', page, tab],
    queryFn: () => permitsApi.list(page, 20, tab || undefined),
  })

  const { data: vehicles } = useQuery({ queryKey: ['vehicles', 'all'], queryFn: () => vehiclesApi.list(1, 200) })
  const { data: lots } = useQuery({ queryKey: ['lots', 'all'], queryFn: () => lotsApi.list(1, 100) })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const createMut = useMutation({
    mutationFn: (data: any) => permitsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['permits'] })
      toast.success('Permit issued')
      setCreateOpen(false)
      reset()
    },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? 'Failed'),
  })

  const revokeMut = useMutation({
    mutationFn: (id: number) => permitsApi.revoke(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['permits'] })
      toast.success('Permit revoked')
      setRevokePermit(null)
    },
  })

  const columns = [
    { key: 'id', header: '#', className: 'w-12' },
    { key: 'plate_number', header: 'Plate', render: (r: Permit) => <span className="font-bold font-mono">{r.plate_number}</span> },
    { key: 'lot_name', header: 'Lot', render: (r: Permit) => r.lot_name ?? '—' },
    { key: 'permit_type', header: 'Type', render: (r: Permit) => <span className="capitalize font-bold">{r.permit_type}</span> },
    { key: 'start_date', header: 'Start', render: (r: Permit) => formatDate(r.start_date) },
    { key: 'end_date', header: 'Expires', render: (r: Permit) => formatDate(r.end_date) },
    {
      key: 'days_remaining',
      header: 'Days Left',
      render: (r: Permit) => {
        if (r.status !== 'active') return '—'
        const d = r.days_remaining ?? 0
        return (
          <span className={clsx('font-bold', d <= 7 ? 'text-red-500' : d <= 30 ? 'text-yellow-500' : 'text-green-500')}>
            {d > 0 ? `${d}d` : 'Expired'}
          </span>
        )
      },
    },
    { key: 'status', header: 'Status', render: (r: Permit) => <PermitStatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: '',
      render: (r: Permit) =>
        r.status === 'active' ? (
          <Button size="sm" variant="danger" onClick={() => setRevokePermit(r)}>Revoke</Button>
        ) : null,
    },
  ]

  return (
    <div className="space-y-4">
      <Card
        title="Permits"
        action={<Button onClick={() => setCreateOpen(true)}>+ Issue Permit</Button>}
      >
        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 mb-4 -mt-2">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => { setTab(t.value); setPage(1) }}
              className={clsx(
                'px-4 py-2 text-xs font-bold uppercase tracking-wide border-b-2 transition-colors',
                tab === t.value
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <Table
          columns={columns}
          data={data?.items ?? []}
          keyExtractor={(r) => r.id}
          loading={isLoading}
          emptyMessage="No permits found"
        />
        {data && (
          <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPageChange={setPage} />
        )}
      </Card>

      {/* Issue Permit Modal */}
      <Modal
        open={createOpen}
        onClose={() => { setCreateOpen(false); reset() }}
        title="Issue Permit"
        footer={
          <>
            <Button variant="neutral" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button form="permit-form" type="submit" loading={createMut.isPending}>Issue Permit</Button>
          </>
        }
      >
        <form id="permit-form" onSubmit={handleSubmit((d) => createMut.mutate(d))} className="space-y-4">
          <Select
            {...register('vehicle_id')}
            label="Vehicle"
            options={vehicles?.items.map((v) => ({ value: String(v.id), label: v.plate_number })) ?? []}
            placeholder="Select vehicle"
            error={(errors as any).vehicle_id?.message}
          />
          <Select
            {...register('lot_id')}
            label="Parking Lot"
            options={lots?.items.map((l) => ({ value: String(l.id), label: l.name })) ?? []}
            placeholder="Select lot"
            error={(errors as any).lot_id?.message}
          />
          <Select
            {...register('permit_type')}
            label="Permit Type"
            options={[
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' },
              { value: 'annual', label: 'Annual' },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input {...register('start_date')} label="Start Date" type="date" error={(errors as any).start_date?.message} />
            <Input {...register('end_date')} label="End Date" type="date" error={(errors as any).end_date?.message} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!revokePermit}
        onClose={() => setRevokePermit(null)}
        onConfirm={() => revokePermit && revokeMut.mutate(revokePermit.id)}
        title="Revoke Permit"
        message={`Revoke permit for ${revokePermit?.plate_number} at ${revokePermit?.lot_name}?`}
        confirmLabel="Revoke"
        loading={revokeMut.isPending}
      />
    </div>
  )
}
