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
import { Select } from '../components/ui/Select'
import { Input } from '../components/ui/Input'
import { PaymentStatusBadge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { paymentsApi } from '../api/payments'
import { formatCurrency, formatDateTime, capitalize } from '../utils'
import type { Payment } from '../types'

const schema = z.object({
  payment_type: z.string().min(1),
  amount: z.coerce.number().min(0.01),
  payment_method: z.string(),
  session_id: z.coerce.number().optional(),
  citation_id: z.coerce.number().optional(),
  permit_id: z.coerce.number().optional(),
})

export default function Payments() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['payments', page],
    queryFn: () => paymentsApi.history(page),
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const createMut = useMutation({
    mutationFn: (d: any) => paymentsApi.create(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] })
      toast.success('Payment recorded')
      setCreateOpen(false)
      reset()
    },
    onError: () => toast.error('Failed to process payment'),
  })

  // Aggregate by type
  const byType = (data?.items ?? []).reduce<Record<string, number>>((acc, p) => {
    acc[p.payment_type] = (acc[p.payment_type] ?? 0) + p.amount
    return acc
  }, {})

  const columns = [
    { key: 'id', header: '#', className: 'w-12' },
    {
      key: 'payment_type',
      header: 'Type',
      render: (r: Payment) => (
        <span className="font-bold uppercase text-xs">{capitalize(r.payment_type)}</span>
      ),
    },
    { key: 'amount', header: 'Amount', render: (r: Payment) => <span className="font-bold">{formatCurrency(r.amount)}</span> },
    { key: 'payment_method', header: 'Method', render: (r: Payment) => capitalize(r.payment_method) },
    { key: 'status', header: 'Status', render: (r: Payment) => <PaymentStatusBadge status={r.status} /> },
    { key: 'transaction_ref', header: 'Ref', render: (r: Payment) => <span className="font-mono text-xs text-gray-400">{r.transaction_ref?.slice(0, 8) ?? '—'}</span> },
    { key: 'created_at', header: 'Date', render: (r: Payment) => formatDateTime(r.created_at) },
  ]

  return (
    <div className="space-y-4">
      {/* Breakdown KPIs */}
      <div className="grid grid-cols-3 gap-4">
        {['session', 'citation', 'permit'].map((type) => (
          <div key={type} className="bg-white border border-gray-200 dark:bg-gray-900 dark:border-gray-700 p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">{capitalize(type)} Revenue</p>
            <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{formatCurrency(byType[type] ?? 0)}</p>
          </div>
        ))}
      </div>

      <Card
        title="Payment History"
        action={<Button onClick={() => setCreateOpen(true)}>+ Record Payment</Button>}
      >
        <Table
          columns={columns}
          data={data?.items ?? []}
          keyExtractor={(r) => r.id}
          loading={isLoading}
          emptyMessage="No payments found"
        />
        {data && (
          <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPageChange={setPage} />
        )}
      </Card>

      {/* Record Payment Modal */}
      <Modal
        open={createOpen}
        onClose={() => { setCreateOpen(false); reset() }}
        title="Record Payment"
        footer={
          <>
            <Button variant="neutral" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button form="payment-form" type="submit" loading={createMut.isPending} variant="success">Process Payment</Button>
          </>
        }
      >
        <form id="payment-form" onSubmit={handleSubmit((d) => createMut.mutate(d))} className="space-y-4">
          <Select
            {...register('payment_type')}
            label="Payment Type"
            options={[
              { value: 'session', label: 'Parking Session' },
              { value: 'citation', label: 'Citation / Fine' },
              { value: 'permit', label: 'Permit' },
            ]}
          />
          <Input {...register('amount')} label="Amount ($)" type="number" step="0.01" error={(errors as any).amount?.message} />
          <Select
            {...register('payment_method')}
            label="Payment Method"
            options={[
              { value: 'credit_card', label: 'Credit Card' },
              { value: 'debit_card', label: 'Debit Card' },
              { value: 'cash', label: 'Cash' },
              { value: 'mobile_pay', label: 'Mobile Pay' },
            ]}
          />
          <Input {...register('session_id')} label="Session ID (optional)" type="number" placeholder="If paying for a session" />
          <Input {...register('citation_id')} label="Citation ID (optional)" type="number" placeholder="If paying a citation" />
          <Input {...register('permit_id')} label="Permit ID (optional)" type="number" placeholder="If paying for a permit" />
        </form>
      </Modal>
    </div>
  )
}
