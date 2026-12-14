import { request } from './client'
import type { ContactPayload } from '@/types/api'

export const sendContactMessage = (payload: ContactPayload) =>
  request<{ id: number }>('/contact/', { method: 'POST', body: JSON.stringify(payload) })
