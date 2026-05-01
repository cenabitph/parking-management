import { apiClient } from './client'
import type { PaginatedResponse, Permit, PermitCreate, PermitStatus } from '../types'

export const permitsApi = {
  list: (page = 1, pageSize = 20, status?: PermitStatus) =>
    apiClient
      .get<PaginatedResponse<Permit>>('/permits', {
        params: { page, page_size: pageSize, permit_status: status },
      })
      .then((r) => r.data),

  get: (id: number) => apiClient.get<Permit>(`/permits/${id}`).then((r) => r.data),

  create: (data: PermitCreate) => apiClient.post<Permit>('/permits', data).then((r) => r.data),

  revoke: (id: number) => apiClient.delete(`/permits/${id}`),
}
