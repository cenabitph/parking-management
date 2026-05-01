import { apiClient } from './client'
import type { PaginatedResponse, ParkingSession, SessionEnter } from '../types'

export const sessionsApi = {
  list: (page = 1, pageSize = 20, activeOnly = false) =>
    apiClient
      .get<PaginatedResponse<ParkingSession>>('/sessions', {
        params: { page, page_size: pageSize, active_only: activeOnly },
      })
      .then((r) => r.data),

  get: (id: number) => apiClient.get<ParkingSession>(`/sessions/${id}`).then((r) => r.data),

  enter: (data: SessionEnter) =>
    apiClient.post<ParkingSession>('/sessions/enter', data).then((r) => r.data),

  exit: (id: number, paymentMethod = 'credit_card') =>
    apiClient
      .patch<ParkingSession>(`/sessions/${id}/exit`, { payment_method: paymentMethod })
      .then((r) => r.data),
}
