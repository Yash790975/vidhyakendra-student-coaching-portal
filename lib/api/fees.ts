import { apiClient, ApiResponse } from './client'
import { buildUrl, buildQueryString } from './config'

// ─── Base URL helpers ────────────────────────────────────────────────
const FEE_STRUCTURE_BASE = '/fee-structures/fee-structure'
const FEE_TERM_BASE      = '/fee-terms/fee-term'
const STUDENT_FEE_BASE   = '/student-fees/student-fee'
const FEE_RECEIPT_BASE   = '/fee-receipts/fee-receipt'

// ─── Types ────────────────────────────────────────────────────────────

export interface FeeHead {
  name: string
  amount: number
  frequency: 'one_time' | 'monthly' | 'quarterly' | 'half_yearly' | 'annual'
  mandatory?: boolean
}

export interface FeeStructure {
  _id: string
  institute_id: { _id: string; institute_name: string; institute_code: string } | string
  academic_year: string | null
  class_id: { _id: string; class_name: string } | string
  section_id: { _id: string; section_name: string } | string | null
  fee_heads: FeeHead[]
  total_annual_amount: number | null
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string | null
}

export interface FeeTerm {
  _id: string
  institute_id: { _id: string; institute_name: string; institute_code: string } | string
  academic_year: string
  term_order: number
  name: string
  start_date: string
  due_date: string
  late_fee_amount: number | null
  status: 'active' | 'inactive'
  created_at?: string
}

export interface FeeSnapshotItem {
  name: string
  amount: number
  frequency: string
}

export interface StudentFee {
  _id: string
  institute_id: string
  student_id: { _id: string; full_name: string; student_code: string } | string
  class_id: { _id: string; class_name: string } | string
  section_id: { _id: string; section_name: string } | string | null
  academic_year: string
  term_id: { _id: string; name: string; term_order: number; due_date: string } | string
  fee_structure_id: { _id: string; academic_year: string } | string
  fee_snapshot: FeeSnapshotItem[]
  total_amount: number
  paid_amount: number
  due_amount: number
  late_fee_applied: number | null
  due_date: string
  status: 'pending' | 'partial' | 'paid' | 'overdue'
  is_late_fee_applied: boolean
  created_at: string
  updated_at: string | null
}

export interface FeeReceipt {
  _id: string
  institute_id: string
  student_id: { _id: string; full_name: string; student_code: string } | string
  student_fee_id: { _id: string; academic_year: string; total_amount: number; status: string; fee_snapshot?: FeeSnapshotItem[] } | string
  term_id: { _id: string; name: string; term_order: number; due_date?: string } | string | null
  receipt_number: string
  amount_paid: number
  payment_method: 'cash' | 'card' | 'online' | 'cheque' | 'upi'
  transaction_id: string | null
  payment_date: string
  collected_by: { _id: string; full_name: string } | string | null
  remarks: string | null
  created_at: string
}

// ─── Request types ────────────────────────────────────────────────────

export interface CreateFeeStructureRequest {
  institute_id: string
  academic_year?: string | null
  class_id: string
  section_id?: string | null
  fee_heads: FeeHead[]
  status?: 'active' | 'inactive'
}

export interface CreateFeeTermRequest {
  institute_id: string
  academic_year: string
  term_order?: number
  name: string
  start_date: string
  due_date: string
  late_fee_amount?: number | null
  status?: 'active' | 'inactive'
}

export interface GenerateStudentFeeRequest {
  institute_id: string
  student_id: string
  class_id: string
  section_id?: string | null
  academic_year: string
  term_id: string
  fee_structure_id: string
}

export interface CreateFeeReceiptRequest {
  institute_id: string
  student_id: string
  student_fee_id: string
  term_id?: string
  amount_paid: number
  payment_method: 'cash' | 'card' | 'online' | 'cheque' | 'upi'
  transaction_id?: string | null
  payment_date: string
  collected_by?: string | null
  remarks?: string | null
}

// ─── Fee Structures API ───────────────────────────────────────────────

export const feeStructureApi = {
  getAll: (filters?: {
    institute_id?: string
    class_id?: string
    academic_year?: string
    status?: 'active' | 'inactive'
  }): Promise<ApiResponse<FeeStructure[]>> =>
    apiClient.get(`${FEE_STRUCTURE_BASE}${buildQueryString(filters)}`),

  getById: (id: string): Promise<ApiResponse<FeeStructure>> =>
    apiClient.get(`${FEE_STRUCTURE_BASE}/${id}`),

  getByClass: ( 
    classId: string,
    filters?: { academic_year?: string; status?: 'active' | 'inactive' }
  ): Promise<ApiResponse<FeeStructure[]>> =>
    apiClient.get(`${FEE_STRUCTURE_BASE}/class/${classId}${buildQueryString(filters)}`),

  create: (data: CreateFeeStructureRequest): Promise<ApiResponse<FeeStructure>> =>
    apiClient.post(FEE_STRUCTURE_BASE, data),

  update: (id: string, data: Partial<CreateFeeStructureRequest>): Promise<ApiResponse<FeeStructure>> =>
    apiClient.put(`${FEE_STRUCTURE_BASE}/${id}`, data),

  delete: (id: string): Promise<ApiResponse<FeeStructure>> =>
    apiClient.delete(`${FEE_STRUCTURE_BASE}/${id}`),
}

// ─── Fee Terms API ────────────────────────────────────────────────────

export const feeTermApi = {
  getAll: (filters?: {
    institute_id?: string
    academic_year?: string
    status?: 'active' | 'inactive'
  }): Promise<ApiResponse<FeeTerm[]>> =>
    apiClient.get(`${FEE_TERM_BASE}${buildQueryString(filters)}`),

  getById: (id: string): Promise<ApiResponse<FeeTerm>> =>
    apiClient.get(`${FEE_TERM_BASE}/${id}`),

  getByInstituteAndYear: (
    instituteId: string,
    academicYear: string
  ): Promise<ApiResponse<FeeTerm[]>> =>
    apiClient.get(`${FEE_TERM_BASE}/institute/${instituteId}/year/${academicYear}`),

  create: (data: CreateFeeTermRequest): Promise<ApiResponse<FeeTerm>> =>
    apiClient.post(FEE_TERM_BASE, data),

  createBulk: (terms: CreateFeeTermRequest[]): Promise<ApiResponse<FeeTerm[]>> =>
    apiClient.post(`${FEE_TERM_BASE}/bulk`, terms),

  update: (id: string, data: Partial<CreateFeeTermRequest>): Promise<ApiResponse<FeeTerm>> =>
    apiClient.put(`${FEE_TERM_BASE}/${id}`, data),

  delete: (id: string): Promise<ApiResponse<FeeTerm>> =>
    apiClient.delete(`${FEE_TERM_BASE}/${id}`),
}

// ─── Student Fees API ─────────────────────────────────────────────────

export const studentFeeApi = {
  getAll: (filters?: {
    institute_id?: string
    student_id?: string
    academic_year?: string
    class_id?: string
    status?: 'pending' | 'partial' | 'paid' | 'overdue'
  }): Promise<ApiResponse<StudentFee[]>> =>
    apiClient.get(`${STUDENT_FEE_BASE}${buildQueryString(filters)}`),

  getById: (id: string): Promise<ApiResponse<StudentFee>> =>
    apiClient.get(`${STUDENT_FEE_BASE}/${id}`),

  getByStudentId: (
    studentId: string,
    filters?: { academic_year?: string; status?: string }
  ): Promise<ApiResponse<StudentFee[]>> =>
    apiClient.get(`${STUDENT_FEE_BASE}/student/${studentId}${buildQueryString(filters)}`),

  create: (data: any): Promise<ApiResponse<StudentFee>> =>
    apiClient.post(STUDENT_FEE_BASE, data),

  generate: (data: GenerateStudentFeeRequest): Promise<ApiResponse<StudentFee>> =>
    apiClient.post(`${STUDENT_FEE_BASE}/generate`, data),

  update: (id: string, data: Partial<StudentFee>): Promise<ApiResponse<StudentFee>> =>
    apiClient.put(`${STUDENT_FEE_BASE}/${id}`, data),

  applyLateFee: (id: string, lateFeeAmount: number): Promise<ApiResponse<StudentFee>> =>
    apiClient.patch(`${STUDENT_FEE_BASE}/${id}/apply-late-fee`, { late_fee_amount: lateFeeAmount }),

  delete: (id: string): Promise<ApiResponse<StudentFee>> =>
    apiClient.delete(`${STUDENT_FEE_BASE}/${id}`),
}

// ─── Fee Receipts API ─────────────────────────────────────────────────

export const feeReceiptApi = {
  getAll: (filters?: {
    institute_id?: string
    student_id?: string
  }): Promise<ApiResponse<FeeReceipt[]>> =>
    apiClient.get(`${FEE_RECEIPT_BASE}${buildQueryString(filters)}`),

  getById: (id: string): Promise<ApiResponse<FeeReceipt>> =>
    apiClient.get(`${FEE_RECEIPT_BASE}/${id}`),

  getByStudentId: (studentId: string): Promise<ApiResponse<FeeReceipt[]>> =>
    apiClient.get(`${FEE_RECEIPT_BASE}/student/${studentId}`),

  getByStudentFeeId: (studentFeeId: string): Promise<ApiResponse<FeeReceipt[]>> =>
    apiClient.get(`${FEE_RECEIPT_BASE}/student-fee/${studentFeeId}`),

  create: (data: CreateFeeReceiptRequest): Promise<ApiResponse<FeeReceipt>> =>
    apiClient.post(FEE_RECEIPT_BASE, data),

  delete: (id: string): Promise<ApiResponse<FeeReceipt>> =>
    apiClient.delete(`${FEE_RECEIPT_BASE}/${id}`),
}















































































// //change this file to use the new api client and endpoints

// import { apiClient, ApiResponse } from './client'
// import { API_ENDPOINTS, buildUrl } from './config'

// export interface FeePayment { 
//   id: string
//   receipt_number: string
//   student_id: string
//   academic_year: string
//   class: string
//   term: string
//   items: Array<{
//     category: string
//     description: string
//     amount: number
//   }>
//   total_amount: number
//   paid_amount: number
//   due_amount: number
//   status: 'paid' | 'pending' | 'overdue' | 'partial'
//   due_date: string
//   paid_date?: string
//   payment_method?: 'cash' | 'card' | 'online' | 'cheque'
//   transaction_id?: string
//   late_fee?: number
//   discount?: number
//   remarks?: string
// }

// export interface FeeStructure {
//   academic_year: string
//   class: string
//   tuition_fee: number
//   admission_fee: number
//   exam_fee: number
//   library_fee: number
//   sports_fee: number
//   lab_fee: number
//   transport_fee: number
//   other_fees: number
//   total_annual_fee: number
// }

// export interface MakePaymentRequest {
//   fee_id: string
//   amount: number
//   payment_method: 'cash' | 'card' | 'online' | 'cheque'
//   transaction_id?: string
//   remarks?: string
// }

// export interface FeeListParams {
//   page?: number
//   limit?: number
//   student_id?: string
//   academic_year?: string
//   status?: 'paid' | 'pending' | 'overdue' | 'partial'
// }

// export const feesApi = {
//   // Get all fee payments
//   getAll: async (params?: FeeListParams): Promise<ApiResponse<{ payments: FeePayment[], total: number }>> => {
//     return apiClient.get(API_ENDPOINTS.FEES.LIST, params)
//   },

//   // Get fee structure
//   getStructure: async (academic_year?: string): Promise<ApiResponse<FeeStructure>> => {
//     return apiClient.get(API_ENDPOINTS.FEES.STRUCTURE, { academic_year })
//   },

//   // Get pending fees
//   getPending: async (): Promise<ApiResponse<FeePayment[]>> => {
//     return apiClient.get(API_ENDPOINTS.FEES.PENDING)
//   },

//   // Get overdue fees
//   getOverdue: async (): Promise<ApiResponse<FeePayment[]>> => {
//     return apiClient.get(API_ENDPOINTS.FEES.OVERDUE)
//   },

//   // Get payment history
//   getHistory: async (params?: { academic_year?: string, student_id?: string }): Promise<ApiResponse<FeePayment[]>> => {
//     return apiClient.get(API_ENDPOINTS.FEES.HISTORY, params)
//   },

//   // Make payment
//   makePayment: async (data: MakePaymentRequest): Promise<ApiResponse<FeePayment>> => {
//     return apiClient.post(API_ENDPOINTS.FEES.PAYMENT, data)
//   },

//   // Get receipt
//   getReceipt: async (id: string): Promise<ApiResponse<FeePayment>> => {
//     const url = buildUrl(API_ENDPOINTS.FEES.RECEIPT, { id })
//     return apiClient.get(url)
//   },

//   // Download receipt (returns blob)
//   downloadReceipt: async (id: string): Promise<Blob | null> => {
//     const url = buildUrl(API_ENDPOINTS.FEES.RECEIPT, { id })
//     try {
//       const response = await fetch(`${url}/download`, {
//         headers: {
//           Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
//         },
//       })
//       if (response.ok) {
//         return await response.blob()
//       }
//     } catch (error) {
//       console.error('Download error:', error)
//     }
//     return null
//   },
// }
