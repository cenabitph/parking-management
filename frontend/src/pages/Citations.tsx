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
import { CitationStatusBadge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { citationsApi } from '../api/citations'
import { vehiclesApi } from '../api/vehicles'
import { formatDateTime, formatCurrency } from '../utils'
import type { Citation, CitationStatus } from '../types'

const VIOLATION_TYPES = [
  { value: 'expired_meter', label: 'Expired Meter' },
  { value: 'no_permit', label: 'No Permit' },
  { value: 'handicap_violation', label: 'Handicap Violation' },
  { value: 'wrong_spot_type', label: 'Wrong Spot Type' },
  { value: 'blocking_fire_lane', label: 'Blocking Fire Lane' },
  { value: 'double_parking', label: 'Double Parking' },
  { value: 'no_parking_zone', label: 'No Parking Zone' },
  { value: 'other', label: 'Other' },
]

const STATUS_OPTIONS = [
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'paid', label: 'Paid' },
  { value: 'appealed', label: 'Appealed' },
  { value: 'dismissed', label: 'Dismissed' },
  { value: 'under_review', label: 'Under Review' },
]

const createSchema = z.object({
  vehicle_id: z.coerce.number().min(1, 'Select a vehicle'),
  violation_type: z.string().min(1),
  fine_amount: z.coerce.number().min(1),
  notes: z.string().optional(),
})

const appealSchema = z.object({ appeal_notes: z.string().min(10, 'Provide detailed appeal notes') })

export default function Citations() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<CitationStatus | ''>('')
  const [createOpen, setCreateOpen] = useState(false)
  const [appealCitation, setAppealCitation] = useState<Citation | null>(null)
  const [statusCitation, setStatusCitation] = useState<Citation | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['citations', page, statusFilter],
    queryFn: () => citationsApi.list(page, 20, statusFilter || undefined),
  })

  const { data: vehicles } = useQuery({
    queryKey: ['vehicles', 'all'],
    queryFn: () => vehiclesApi.list(1, 200),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(createSchema),
  })

  const appealForm = useForm({ resolver: zodResolver(appealSchema) })

  const createMut = useMutation({
    mutationFn: (data: any) => citationsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['citations'] })
      toast.success('Citation issued')
      setCreateOpen(false)
      reset()
    },
    onError: (e: any) => toast.error(e.response?.data?.detail ?? 'Failed'),
  })

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: CitationStatus }) =>
      citationsApi.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['citations'] })
      toast.success('Status updated')
      setStatusCitation(null)
    },
  })

  const appealMut = useMutation({
    mutationFn: ({ id, notes }: { id: number; notes: string }) =>
      citationsApi.appeal(id, notes),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['citations'] })
      toast.success('Appeal submitted')
      setAppealCitation(null)
      appealForm.reset()
    },
  })

  const columns = [
    { key: 'id', header: '#', className: 'w-12' },
    { key: 'plate_number', header: 'Plate', render: (r: Citation) => <span className="font-bold font-mono">{r.plate_number ?? `V#${r.vehicle_id}`}</span> },
    { key: 'violation_type', header: 'Violation', render: (r: Citation) => VIOLATION_TYPES.find((v) => v.value === r.violation_type)?.label ?? r.violation_type },
    { key: 'fine_amount', header: 'Fine', render: (r: Citation) => <span className="font-bold">{formatCurrency(r.fine_amount)}</span> },
    { key: 'officer_name', header: 'Officer', render: (r: Citation) => r.officer_name ?? '—' },
    { key: 'issued_at', header: 'Issued', render: (r: Citation) => formatDateTime(r.issued_at) },
    { key: 'status', header: 'Status', render: (r: Citation) => <CitationStatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r: Citation) => (
        <div className="flex gap-1">
          <Button size="sm" variant="neutral" onClick={() => setStatusCitation(r)}>Status</Button>
          {(r.status === 'unpaid' || r.status === 'appealed') && (
            <Button size="sm" variant="warning" onClick={() => setAppealCitation(r)}>Appeal</Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <Card
        title="Citations"
        action={
          <div className="flex gap-2">
            <select
              className="px-3 py-2 border-2 border-gray-300 text-xs font-bold bg-white outline-none dark:bg-gray-800 dark:border-gray-600 dark:text-white"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as any); setPage(1) }}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <Button onClick={() => setCreateOpen(true)}>+ Issue Citation</Button>
          </div>
        }
      >
        <Table
          columns={columns}
          data={data?.items ?? []}
          keyExtractor={(r) => r.id}
          loading={isLoading}
          emptyMessage="No citations found"
        />
        {data && (
          <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPageChange={setPage} />
        )}
      </Card>

      {/* Issue Citation Modal */}
      <Modal
        open={createOpen}
        onClose={() => { setCreateOpen(false); reset() }}
        title="Issue Citation"
        footer={
          <>
            <Button variant="neutral" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button form="citation-form" type="submit" loading={createMut.isPending} variant="danger">Issue Citation</Button>
          </>
        }
      >
        <form id="citation-form" onSubmit={handleSubmit((d) => createMut.mutate(d))} className="space-y-4">
          <Select
            {...register('vehicle_id')}
            label="Vehicle"
            options={vehicles?.items.map((v) => ({ value: String(v.id), label: `${v.plate_number}${v.make ? ` — ${v.make} ${v.model}` : ''}` })) ?? []}
            placeholder="Select vehicle"
            error={(errors as any).vehicle_id?.message}
          />
          <Select
            {...register('violation_type')}
            label="Violation Type"
            options={VIOLATION_TYPES}
            placeholder="Select violation"
            error={(errors as any).violation_type?.message}
          />
          <Input
            {...register('fine_amount')}
            label="Fine Amount ($)"
            type="number"
            step="0.01"
            placeholder="50.00"
            error={(errors as any).fine_amount?.message}
          />
          <Input {...register('notes')} label="Notes (Optional)" placeholder="Additional details..." />
        </form>
      </Modal>

      {/* Update Status Modal */}
      <Modal
        open={!!statusCitation}
        onClose={() => setStatusCitation(null)}
        title={`Update Status — Citation #${statusCitation?.id}`}
        size="sm"
      >
        <div className="space-y-2">
          {STATUS_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              className="w-full justify-center"
              variant={statusCitation?.status === opt.value ? 'primary' : 'neutral'}
              loading={statusMut.isPending}
              onClick={() => statusMut.mutate({ id: statusCitation!.id, status: opt.value as CitationStatus })}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </Modal>

      {/* Appeal Modal */}
      <Modal
        open={!!appealCitation}
        onClose={() => setAppealCitation(null)}
        title={`Appeal Citation #${appealCitation?.id}`}
        footer={
          <>
            <Button variant="neutral" onClick={() => setAppealCitation(null)}>Cancel</Button>
            <Button form="appeal-form" type="submit" loading={appealMut.isPending} variant="warning">Submit Appeal</Button>
          </>
        }
      >
        <form id="appeal-form" onSubmit={appealForm.handleSubmit((d) => appealMut.mutate({ id: appealCitation!.id, notes: d.appeal_notes }))} className="space-y-4">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase mb-1">Violation</p>
            <p className="text-sm font-bold">{VIOLATION_TYPES.find((v) => v.value === appealCitation?.violation_type)?.label}</p>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold uppercase tracking-wide text-gray-700">Appeal Notes</label>
            <textarea
              {...appealForm.register('appeal_notes')}
              rows={4}
              className="px-3 py-2 border-2 border-gray-300 focus:border-blue-600 outline-none text-sm dark:bg-gray-800 dark:text-white dark:border-gray-600"
              placeholder="Explain why this citation should be dismissed..."
            />
            {appealForm.formState.errors.appeal_notes && (
              <p className="text-xs text-red-500">{appealForm.formState.errors.appeal_notes.message as string}</p>
            )}
          </div>
        </form>
      </Modal>
    </div>
  )
}
