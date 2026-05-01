import { apiClient } from './client'
import type { PaginatedResponse, ParkingLot, ParkingLotOccupancy, ParkingSpot } from '../types'

export const lotsApi = {
  list: (page = 1, pageSize = 20) =>
    apiClient.get<PaginatedResponse<ParkingLot>>('/lots', { params: { page, page_size: pageSize } }).then((r) => r.data),

  get: (id: number) => apiClient.get<ParkingLot>(`/lots/${id}`).then((r) => r.data),

  create: (data: Omit<ParkingLot, 'id' | 'created_at'>) =>
    apiClient.post<ParkingLot>('/lots', data).then((r) => r.data),

  update: (id: number, data: Partial<ParkingLot>) =>
    apiClient.put<ParkingLot>(`/lots/${id}`, data).then((r) => r.data),

  delete: (id: number) => apiClient.delete(`/lots/${id}`),

  getSpots: (id: number, page = 1, pageSize = 50) =>
    apiClient
      .get<PaginatedResponse<ParkingSpot>>(`/lots/${id}/spots`, { params: { page, page_size: pageSize } })
      .then((r) => r.data),

  getOccupancy: (id: number) =>
    apiClient.get<ParkingLotOccupancy>(`/lots/${id}/occupancy`).then((r) => r.data),
}
