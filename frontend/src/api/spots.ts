import { apiClient } from './client'
import type { PaginatedResponse, ParkingSpot, SpotStatus } from '../types'

export const spotsApi = {
  list: (lotId?: number, page = 1, pageSize = 50) =>
    apiClient
      .get<PaginatedResponse<ParkingSpot>>('/spots', {
        params: { lot_id: lotId, page, page_size: pageSize },
      })
      .then((r) => r.data),

  get: (id: number) => apiClient.get<ParkingSpot>(`/spots/${id}`).then((r) => r.data),

  create: (data: Omit<ParkingSpot, 'id'>) =>
    apiClient.post<ParkingSpot>('/spots', data).then((r) => r.data),

  updateStatus: (id: number, status: SpotStatus) =>
    apiClient.patch<ParkingSpot>(`/spots/${id}/status`, { status }).then((r) => r.data),
}
