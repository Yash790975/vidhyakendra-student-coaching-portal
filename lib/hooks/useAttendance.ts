'use client'

import { useApi } from './useApi'
import { api } from '@/lib/api'

export function useAttendanceRecords(startDate?: string, endDate?: string) {
  return useApi(() => api.attendance.getRecords(startDate, endDate), [startDate, endDate])
}

export function useMonthlyAttendance(year: number) {
  return useApi(() => api.attendance.getMonthly(year), [year])
}

export function useYearlyAttendance() {
  return useApi(() => api.attendance.getYearly(), [])
}

export function useAttendanceSummary() {
  return useApi(() => api.attendance.getSummary(), [])
}
