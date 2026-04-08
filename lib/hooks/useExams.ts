'use client'

import { useApi, useApiMutation } from './useApi'
import { api } from '@/lib/api'

export function useExamsList(filters?: { status?: string; subject?: string }) {
  return useApi(() => api.exams.getAll(filters), [filters])
}

export function useExamDetail(id: string) {
  return useApi(() => api.exams.getById(id), [id])
}

export function useExamQuestions(examId: string) {
  return useApi(() => api.exams.getQuestions(examId), [examId])
}

export function useSubmitExam() {
  return useApiMutation((data: { examId: string; answers: any[] }) =>
    api.exams.submitAnswers(data.examId, data.answers)
  )
}

export function useExamResults(examId: string) {
  return useApi(() => api.exams.getResults(examId), [examId])
}
