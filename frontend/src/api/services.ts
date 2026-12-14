import { request } from './client'
import type { Paginated, Service } from '@/types/api'

export const getServices = () => request<Paginated<Service>>('/services/?page_size=50')
