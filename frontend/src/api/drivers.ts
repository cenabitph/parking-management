import { apiClient } from './client'
import type { PaginatedResponse, User } from '../types'

export const driversApi = {
  list: (page = 1, pageSize = 20) =>
    apiClient.get<PaginatedResponse<User>>('/drivers', { params: { page, page_size: pageSize } }).then((r) => r.data),

  get: (id: number) => apiClient.get<User>(`/drivers/${id}`).then((r) => r.data),

  update: (id: number, data: Partial<User>) =>
    apiClient.put<User>(`/drivers/${id}`, data).then((r) => r.data),
}
