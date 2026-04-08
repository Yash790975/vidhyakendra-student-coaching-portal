'use client'

import { useApi } from './useApi'
import { api } from '@/lib/api'

export function useDashboardData() {
  return useApi(() => api.dashboard.getStats(), [])
}

export function useUpcomingClasses() {
  return useApi(() => api.dashboard.getUpcomingClasses(), [])
}

export function useRecentActivity() {
  return useApi(() => api.dashboard.getRecentActivity(), [])
}
