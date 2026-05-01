import { apiClient } from './client'
import type { PaginatedResponse, Payment, PaymentCreate } from '../types'

export const paymentsApi = {
  create: (data: PaymentCreate) => apiClient.post<Payment>('/payments', data).then((r) => r.data),

  get: (id: number) => apiClient.get<Payment>(`/payments/${id}`).then((r) => r.data),

  history: (page = 1, pageSize = 20) =>
    apiClient
      .get<PaginatedResponse<Payment>>('/payments/history', {
        params: { page, page_size: pageSize },
      })
      .then((r) => r.data),
}
