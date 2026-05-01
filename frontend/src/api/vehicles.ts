import { apiClient } from './client'
import type { PaginatedResponse, Vehicle, VehicleCreate } from '../types'

export const vehiclesApi = {
  list: (page = 1, pageSize = 20) =>
    apiClient.get<PaginatedResponse<Vehicle>>('/vehicles', { params: { page, page_size: pageSize } }).then((r) => r.data),

  get: (id: number) => apiClient.get<Vehicle>(`/vehicles/${id}`).then((r) => r.data),

  create: (data: VehicleCreate) => apiClient.post<Vehicle>('/vehicles', data).then((r) => r.data),

  update: (id: number, data: Partial<VehicleCreate>) =>
    apiClient.put<Vehicle>(`/vehicles/${id}`, data).then((r) => r.data),

  delete: (id: number) => apiClient.delete(`/vehicles/${id}`),
}
