import { apiClient } from './client'
import type { PaginatedResponse, Citation, CitationCreate, CitationStatus } from '../types'

export const citationsApi = {
  list: (page = 1, pageSize = 20, status?: CitationStatus) =>
    apiClient
      .get<PaginatedResponse<Citation>>('/citations', {
        params: { page, page_size: pageSize, citation_status: status },
      })
      .then((r) => r.data),

  get: (id: number) => apiClient.get<Citation>(`/citations/${id}`).then((r) => r.data),

  create: (data: CitationCreate) =>
    apiClient.post<Citation>('/citations', data).then((r) => r.data),

  updateStatus: (id: number, status: CitationStatus) =>
    apiClient.patch<Citation>(`/citations/${id}/status`, { status }).then((r) => r.data),

  appeal: (id: number, appealNotes: string) =>
    apiClient.post<Citation>(`/citations/${id}/appeal`, { appeal_notes: appealNotes }).then((r) => r.data),
}
