'use client'

import { useApi } from './useApi'
import { api } from '@/lib/api'

export function useAcademicResults() {
  return useApi(() => api.academics.getResults(), [])
}

export function useExamResult(examId: string) {
  return useApi(() => api.academics.getExamResult(examId), [examId])
}

export function useAcademicSummary() {
  return useApi(() => api.academics.getSummary(), [])
}
