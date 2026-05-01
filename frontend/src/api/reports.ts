import { apiClient } from './client'
import type { OccupancyReport, RevenueReport, CitationReport } from '../types'

export const reportsApi = {
  occupancy: (lotId?: number) =>
    apiClient
      .get<OccupancyReport[]>('/reports/occupancy', { params: { lot_id: lotId } })
      .then((r) => r.data),

  revenue: (days = 30) =>
    apiClient.get<RevenueReport>('/reports/revenue', { params: { days } }).then((r) => r.data),

  citations: () => apiClient.get<CitationReport>('/reports/citations').then((r) => r.data),
}
