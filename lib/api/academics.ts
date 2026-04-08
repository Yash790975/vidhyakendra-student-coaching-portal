import { apiClient, ApiResponse } from './client'
import { API_ENDPOINTS, buildUrl } from './config'

export interface SubjectResult {
  subject: string
  theory_marks: number
  theory_total: number
  practical_marks?: number
  practical_total?: number 
  total_marks: number
  total_possible: number
  grade: string
  remarks: string      
}

export interface ExamResult {
  exam_id: string
  exam_type: 'quarterly' | 'half-yearly' | 'yearly'
  exam_name: string
  academic_year: string
  class: string
  term: string
  conducted_date: string
  subjects: SubjectResult[]
  total_marks: number
  total_possible: number
  percentage: number
  rank?: number
  total_students?: number
  grade: string
  remarks: string
  attendance: number
}

export interface AcademicYearSummary {
  academic_year: string
  class: string
  quarterly_exam?: ExamResult
  half_yearly_exam?: ExamResult
  yearly_exam?: ExamResult
  overall_percentage: number
  overall_grade: string
  overall_rank?: number
  status: 'completed' | 'ongoing'
}

export const academicsApi = {
  // Get all academic results
  getResults: async (params?: { student_id?: string, academic_year?: string }): Promise<ApiResponse<AcademicYearSummary[]>> => {
    return apiClient.get(API_ENDPOINTS.ACADEMICS.RESULTS, params)
  },

  // Get year summary
  getYearSummary: async (year: string, studentId?: string): Promise<ApiResponse<AcademicYearSummary>> => {
    const url = buildUrl(API_ENDPOINTS.ACADEMICS.YEAR_SUMMARY, { year })
    return apiClient.get(url, { student_id: studentId })
  },

  // Get specific exam result
  getExamResult: async (examId: string): Promise<ApiResponse<ExamResult>> => {
    const url = buildUrl(API_ENDPOINTS.ACADEMICS.EXAM_RESULT, { examId })
    return apiClient.get(url)
  },

  // Get report card
  getReportCard: async (studentId: string, year: string): Promise<ApiResponse<AcademicYearSummary>> => {
    const url = buildUrl(API_ENDPOINTS.ACADEMICS.REPORT_CARD, { studentId, year })
    return apiClient.get(url)
  },

  // Get subject performance
  getSubjectPerformance: async (subjectId: string, params?: { student_id?: string, academic_year?: string }): Promise<ApiResponse<any>> => {
    const url = buildUrl(API_ENDPOINTS.ACADEMICS.SUBJECT_PERFORMANCE, { subjectId })
    return apiClient.get(url, params)
  },
}
