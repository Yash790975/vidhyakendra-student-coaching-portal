import { apiClient, ApiResponse } from './client'
import { API_ENDPOINTS, buildUrl } from './config'

// Based on ACTUAL API response structure
export interface ExamMaster {
  _id: string 
  institute_id: string | {
    _id: string
    institute_name: string
  }
  exam_name: string
  exam_code: string
  exam_type: 'half_yearly' | 'annual' | 'monthly' | 'quarterly' | 'term_end'
  academic_year: string
  term?: string
  start_date: string
  end_date: string
  description?: string
  instructions?: string
  status: 'draft' | 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
  created_by: string
  created_by_role: 'institute_admin' | 'principal' | 'teacher'
  createdAt: string
  updatedAt: string
  __v: number
}

export interface ExamSchedule {
  _id: string
  exam_id: string | {
    _id: string
    exam_name: string
    exam_type: string
    academic_year: string
  }
  class_id: string | {
    _id: string
    class_name: string
    academic_year: string
  }
  section_id: string | {
    _id: string
    section_name: string
  } | null
  batch_id: string | null
  subject_id: string | {
    _id: string
    subject_name: string
    subject_code: string
  }
  exam_date: string
  start_time: string
  end_time: string
  duration_minutes: number
  room_number?: string
  total_marks: number
  pass_marks: number
  theory_marks?: number
  practical_marks?: number
  invigilator_id?: string | {
    _id: string
    full_name: string
  }
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled' | 'postponed'
  createdAt: string
  updatedAt: string
  __v: number
}

export interface StudentExamResult {
  _id: string
  exam_schedule_id: string | {
    _id: string
    exam_id: any
    subject_id: any
    exam_date: string
    total_marks: number
  }
  student_id: string | {
    _id: string
    student_code: string
    full_name: string
  }
  theory_marks_obtained?: number
  practical_marks_obtained?: number
  total_marks_obtained?: number
  total_marks: number
  percentage?: number
  grade?: string
  rank?: number
  remarks?: string
  is_absent: boolean
  is_pass?: boolean
  evaluated_by?: string | {
    _id: string
    full_name: string
  }
  evaluated_by_role?: string
  evaluated_at?: string
  createdAt: string
  updatedAt: string
  __v: number
}

export interface CreateExamRequest {
  institute_id: string
  exam_name: string
  exam_code: string
  exam_type: 'half_yearly' | 'annual' | 'monthly' | 'quarterly' | 'term_end'
  academic_year: string
  term?: string
  start_date: string
  end_date: string
  description?: string
  instructions?: string
  status?: 'draft' | 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
  created_by: string
  created_by_role: 'institute_admin' | 'principal' | 'teacher'
}

export interface CreateExamScheduleRequest {
  exam_id: string
  class_id: string
  section_id?: string
  batch_id?: string
  subject_id: string
  exam_date: string
  start_time: string
  end_time: string
  duration_minutes: number
  room_number?: string
  total_marks: number
  pass_marks: number
  theory_marks?: number
  practical_marks?: number
  invigilator_id?: string
  status?: 'scheduled' | 'ongoing' | 'completed' | 'cancelled' | 'postponed'
}

export interface CreateExamResultRequest {
  exam_schedule_id: string
  student_id: string
  theory_marks_obtained?: number
  practical_marks_obtained?: number
  total_marks_obtained?: number
  total_marks: number
  percentage?: number
  grade?: string
  rank?: number
  remarks?: string
  is_absent: boolean
  is_pass?: boolean
  evaluated_by?: string
  evaluated_by_role?: string
}

export interface ExamFilters {
  institute_id?: string
  exam_type?: string
  academic_year?: string
  status?: string
}

export interface ScheduleFilters {
  exam_id?: string
  class_id?: string
  section_id?: string
  subject_id?: string
  status?: string
}

export interface ResultFilters {
  exam_schedule_id?: string
  student_id?: string
  is_absent?: boolean
  is_pass?: boolean
}

export const examsApi = {
  // ========================
  // EXAMS MASTER
  // ========================

  // Get all exams
  getAllExams: async (filters?: ExamFilters): Promise<ApiResponse<ExamMaster[]>> => {
    return apiClient.get(API_ENDPOINTS.EXAMS.GET_ALL, filters)
  },

  // Get exam by ID
  getExamById: async (id: string): Promise<ApiResponse<ExamMaster>> => {
    const url = buildUrl(API_ENDPOINTS.EXAMS.GET_BY_ID, { id })
    return apiClient.get(url)
  },

  // Create exam
  createExam: async (data: CreateExamRequest): Promise<ApiResponse<ExamMaster>> => {
    return apiClient.post(API_ENDPOINTS.EXAMS.CREATE, data)
  },

  // Update exam
  updateExam: async (id: string, data: Partial<CreateExamRequest>): Promise<ApiResponse<ExamMaster>> => {
    const url = buildUrl(API_ENDPOINTS.EXAMS.UPDATE, { id })
    return apiClient.put(url, data)
  },

  // Delete exam
  deleteExam: async (id: string): Promise<ApiResponse> => {
    const url = buildUrl(API_ENDPOINTS.EXAMS.DELETE, { id })
    return apiClient.delete(url)
  },

  // ========================
  // EXAM SCHEDULES
  // ========================

  // Get all schedules
  getAllSchedules: async (filters?: ScheduleFilters): Promise<ApiResponse<ExamSchedule[]>> => {
    return apiClient.get(API_ENDPOINTS.EXAM_SCHEDULES.GET_ALL, filters)
  },

  // Get schedule by ID
  getScheduleById: async (id: string): Promise<ApiResponse<ExamSchedule>> => {
    const url = buildUrl(API_ENDPOINTS.EXAM_SCHEDULES.GET_BY_ID, { id })
    return apiClient.get(url)
  },

  // Get schedules by exam ID
  getSchedulesByExam: async (examId: string): Promise<ApiResponse<ExamSchedule[]>> => {
    const url = buildUrl(API_ENDPOINTS.EXAM_SCHEDULES.GET_BY_EXAM, { exam_id: examId })
    return apiClient.get(url)
  },

  // Create schedule
  createSchedule: async (data: CreateExamScheduleRequest): Promise<ApiResponse<ExamSchedule>> => {
    return apiClient.post(API_ENDPOINTS.EXAM_SCHEDULES.CREATE, data)
  },

  // Update schedule
  updateSchedule: async (id: string, data: Partial<CreateExamScheduleRequest>): Promise<ApiResponse<ExamSchedule>> => {
    const url = buildUrl(API_ENDPOINTS.EXAM_SCHEDULES.UPDATE, { id })
    return apiClient.put(url, data)
  },

  // Delete schedule
  deleteSchedule: async (id: string): Promise<ApiResponse> => {
    const url = buildUrl(API_ENDPOINTS.EXAM_SCHEDULES.DELETE, { id })
    return apiClient.delete(url)
  },

  // ========================
  // STUDENT EXAM RESULTS
  // ========================

  // Get all results
  getAllResults: async (filters?: ResultFilters): Promise<ApiResponse<StudentExamResult[]>> => {
    return apiClient.get(API_ENDPOINTS.EXAM_RESULTS.GET_ALL, filters)
  },

  // Get result by ID
  getResultById: async (id: string): Promise<ApiResponse<StudentExamResult>> => {
    const url = buildUrl(API_ENDPOINTS.EXAM_RESULTS.GET_BY_ID, { id })
    return apiClient.get(url)
  },

  // Get results by student ID
  getResultsByStudent: async (studentId: string): Promise<ApiResponse<StudentExamResult[]>> => {
    const url = buildUrl(API_ENDPOINTS.EXAM_RESULTS.GET_BY_STUDENT, { student_id: studentId })
    return apiClient.get(url)
  },

  // Get results by exam schedule
  getResultsBySchedule: async (scheduleId: string): Promise<ApiResponse<StudentExamResult[]>> => {
    const url = buildUrl(API_ENDPOINTS.EXAM_RESULTS.GET_BY_SCHEDULE, { exam_schedule_id: scheduleId })
    return apiClient.get(url)
  },

  // Create result
  createResult: async (data: CreateExamResultRequest): Promise<ApiResponse<StudentExamResult>> => {
    return apiClient.post(API_ENDPOINTS.EXAM_RESULTS.CREATE, data)
  },

  // Update result
  updateResult: async (id: string, data: Partial<CreateExamResultRequest>): Promise<ApiResponse<StudentExamResult>> => {
    const url = buildUrl(API_ENDPOINTS.EXAM_RESULTS.UPDATE, { id })
    return apiClient.put(url, data)
  },

  // Delete result
  deleteResult: async (id: string): Promise<ApiResponse> => {
    const url = buildUrl(API_ENDPOINTS.EXAM_RESULTS.DELETE, { id })
    return apiClient.delete(url)
  },
}



















































































// import { apiClient, ApiResponse } from './client'
// import { API_ENDPOINTS, buildUrl } from './config'

// export interface Exam {
//   id: string   
//   title: string   
//   description?: string
//   subject: string
//   class_id: string
//   type: 'quiz' | 'mid-term' | 'final' | 'unit-test'
//   scheduled_date: string
//   start_time: string
//   duration: number // in minutes
//   total_marks: number
//   passing_marks: number
//   status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
//   questions_count: number
// }

// export interface ExamQuestion {
//   id: string
//   question_text: string
//   question_type: 'mcq' | 'short' | 'long' | 'true-false'
//   marks: number
//   options?: string[] // for MCQ
//   correct_answer?: string | number // for MCQ
//   order: number
// }

// export interface StartExamResponse {
//   attempt_id: string
//   exam: Exam
//   questions: ExamQuestion[]
//   start_time: string
//   end_time: string
// }

// export interface SubmitExamRequest {
//   attempt_id: string
//   answers: Array<{
//     question_id: string
//     answer: string | number
//   }>
// }

// export interface ExamResult {
//   id: string
//   exam_id: string
//   student_id: string
//   attempt_id: string
//   marks_obtained: number
//   total_marks: number
//   percentage: number
//   grade: string
//   rank?: number
//   submitted_at: string
//   answers: Array<{
//     question_id: string
//     student_answer: string
//     correct_answer: string
//     is_correct: boolean
//     marks_obtained: number
//   }>
// }

// export interface ExamListParams {
//   page?: number
//   limit?: number
//   subject_id?: string
//   class_id?: string
//   status?: 'upcoming' | 'ongoing' | 'completed'
//   type?: string
// }

// export const examsApi = {
//   // Get all exams
//   getAll: async (params?: ExamListParams): Promise<ApiResponse<{ exams: Exam[], total: number }>> => {
//     return apiClient.get(API_ENDPOINTS.EXAMS.LIST, params)
//   },

//   // Get exam by ID
//   getById: async (id: string): Promise<ApiResponse<Exam>> => {
//     const url = buildUrl(API_ENDPOINTS.EXAMS.DETAIL, { id })
//     return apiClient.get(url)
//   },

//   // Get exam questions
//   getQuestions: async (id: string): Promise<ApiResponse<ExamQuestion[]>> => {
//     const url = buildUrl(API_ENDPOINTS.EXAMS.QUESTIONS, { id })
//     return apiClient.get(url)
//   },

//   // Start exam
//   startExam: async (id: string): Promise<ApiResponse<StartExamResponse>> => {
//     const url = buildUrl(API_ENDPOINTS.EXAMS.START, { id })
//     return apiClient.post(url)
//   },

//   // Submit exam
//   submitExam: async (id: string, data: SubmitExamRequest): Promise<ApiResponse<ExamResult>> => {
//     const url = buildUrl(API_ENDPOINTS.EXAMS.SUBMIT, { id })
//     return apiClient.post(url, data)
//   },

//   // Get exam results
//   getResults: async (id: string): Promise<ApiResponse<ExamResult[]>> => {
//     const url = buildUrl(API_ENDPOINTS.EXAMS.RESULTS, { id })
//     return apiClient.get(url)
//   },

//   // Get student's exam attempt
//   getStudentAttempt: async (id: string): Promise<ApiResponse<ExamResult>> => {
//     const url = buildUrl(API_ENDPOINTS.EXAMS.STUDENT_ATTEMPT, { id })
//     return apiClient.get(url)
//   },
// }
