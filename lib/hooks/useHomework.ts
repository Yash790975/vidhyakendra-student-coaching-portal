'use client'

import { useApi, useApiMutation } from './useApi'
import { api } from '@/lib/api'

export function useHomeworkList(filters?: { status?: string; subject?: string }) {
  return useApi(() => api.homework.getAll(filters), [filters])
}

export function useHomeworkDetail(id: string) {
  return useApi(() => api.homework.getById(id), [id])
}

export function useSubmitHomework() {
  return useApiMutation((data: { homeworkId: string; submission: string; attachments?: File[] }) =>
    api.homework.submit(data.homeworkId, data.submission, data.attachments)
  )
}

export function useUpdateHomeworkStatus() {
  return useApiMutation((data: { homeworkId: string; status: string }) =>
    api.homework.updateStatus(data.homeworkId, data.status)
  )
}
