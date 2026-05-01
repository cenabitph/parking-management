import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '../components/ui/Card'
import { Table } from '../components/ui/Table'
import { Badge } from '../components/ui/Badge'
import { Pagination } from '../components/ui/Pagination'
import { driversApi } from '../api/drivers'
import { formatDate } from '../utils'
import type { User } from '../types'
import clsx from 'clsx'

const ROLE_COLORS: Record<string, string> = {
  admin: 'danger',
  officer: 'primary',
  driver: 'neutral',
}

export default function Drivers() {
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['drivers', page],
    queryFn: () => driversApi.list(page),
  })

  const columns = [
    { key: 'id', header: '#', className: 'w-12' },
    {
      key: 'full_name',
      header: 'Name',
      render: (r: User) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-600 flex items-center justify-center text-white text-xs font-black flex-shrink-0">
            {r.full_name.charAt(0).toUpperCase()}
          </div>
          <span className="font-bold">{r.full_name}</span>
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (r: User) => <span className="text-gray-600 dark:text-gray-400">{r.email}</span> },
    { key: 'phone', header: 'Phone', render: (r: User) => r.phone ?? '—' },
    {
      key: 'role',
      header: 'Role',
      render: (r: User) => (
        <Badge variant={ROLE_COLORS[r.role] as any}>{r.role}</Badge>
      ),
    },
    {
      key: 'is_active',
      header: 'Status',
      render: (r: User) => (
        <Badge variant={r.is_active ? 'success' : 'danger'}>
          {r.is_active ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    { key: 'created_at', header: 'Joined', render: (r: User) => formatDate(r.created_at) },
  ]

  return (
    <div className="space-y-4">
      <Card title="Drivers & Users">
        <Table
          columns={columns}
          data={data?.items ?? []}
          keyExtractor={(r) => r.id}
          loading={isLoading}
          emptyMessage="No users found"
        />
        {data && (
          <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPageChange={setPage} />
        )}
      </Card>
    </div>
  )
}
