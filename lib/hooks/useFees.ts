'use client'

import { useApi, useApiMutation } from './useApi'
import { api } from '@/lib/api'

export function useFeePayments(year?: string) {
  return useApi(() => api.fees.getPayments(year), [year])
}

export function useFeeStructure() {
  return useApi(() => api.fees.getStructure(), [])
}

export function useFeeReceipt(receiptId: string) {
  return useApi(() => api.fees.getReceipt(receiptId), [receiptId])
}

export function useMakePayment() {
  return useApiMutation((data: any) => api.fees.makePayment(data))
}

export function useDownloadReceipt() {
  return useApiMutation((receiptId: string) => api.fees.downloadReceipt(receiptId))
}
