import { apiClient, ApiResponse } from './client'
import { API_ENDPOINTS, buildUrl } from './config'

// ─────────────────────────────────────────────
// INTERFACES — matching actual backend responses
// ─────────────────────────────────────────────

export interface Assessment {
  _id: string
  institute_id: string | { _id: string; institute_name: string; institute_code: string }
  institute_type: string                    // "coaching" | "school" | "both"
  title: string
  description?: string | null
  assessment_type: 'mcq' | 'short_answer' | 'mixed'
  class_id: null                            // always null in coaching
  section_id: null                          // always null in coaching — no sections in coaching
  batch_id: string | {                      // primary grouping unit in coaching
    _id: string
    batch_name: string
    start_time: string                      // e.g. "08:00"
    end_time: string                        // e.g. "10:00"
  } | null
  subject_id: string | {
    _id: string
    subject_name: string
    subject_code: string
  }
  academic_year: string                     // e.g. "2026-27"
  total_marks: number | null
  pass_marks: number | null
  duration_minutes: number | null
  available_from: string | null             // Indian formatted datetime string
  available_until: string | null            // Indian formatted datetime string
  max_attempts: number | null
  show_result_immediately: boolean | null
  show_answer_key: boolean | null
  status: 'draft' | 'published' | 'closed'
  created_by: string | {
    _id: string
    full_name: string
    teacher_code: string
  }
  createdAt: string                         // Indian formatted
  updatedAt: string                         // Indian formatted
}

export interface AssessmentQuestion {
  _id: string
  institute_id: string
  assessment_id: string
  question_text: string
  question_type: 'mcq' | 'short_answer'
  options: Array<{ option_id: string; option_text: string }> | null
  correct_options: string[] | null
  correct_answer_text: string | null
  marks: number
  hint: string | null
  explanation: string | null
  order: number
  createdAt: string
  updatedAt: string
}

export interface AssessmentAttempt {
  _id: string
  institute_id: string | { _id: string; institute_name: string; institute_code: string }
  assessment_id: string | {
    _id: string
    title: string
    total_marks: number
    pass_marks: number
    show_result_immediately: boolean | null
    show_answer_key: boolean | null
    duration_minutes: number | null
  }
  student_id: string | {
    _id: string
    full_name: string
    roll_number: string
  }
  class_id: null                            // always null in coaching
  section_id: null                          // always null in coaching
  batch_id: string | {                      // primary grouping unit in coaching
    _id: string
    batch_name: string
    start_time: string
    end_time: string
  } | null
  attempt_number: number
  started_at: string                        // Indian formatted
  submitted_at: string | null               // Indian formatted
  time_taken_seconds: number | null
  status: 'in_progress' | 'submitted' | 'auto_submitted' | 'abandoned'
  total_marks: number | null
  marks_obtained: number | null
  percentage: number | null
  grade: string | null
  is_pass: boolean | null
  is_evaluated: boolean | null
  evaluated_by: string | {
    _id: string
    full_name: string
    teacher_code: string
  } | null
  evaluated_at: string | null
  remarks: string | null
  createdAt: string
  updatedAt: string
}

export interface AssessmentAnswer {
  _id: string
  institute_id: string | { _id: string; institute_name: string }
  attempt_id: string | {
    _id: string
    attempt_number: number
    status: string
  }
  assessment_id: string | {
    _id: string
    title: string
    assessment_type: string
    total_marks: number
  }
  question_id: string | {
    _id: string
    question_text: string
    question_type: string
    options: Array<{ option_id: string; option_text: string }> | null
    correct_options: string[] | null
    correct_answer_text: string | null
    marks: number
    explanation: string | null
    hint: string | null
    order: number
  }
  student_id: string | {
    _id: string
    full_name: string
    roll_number: string
  }
  selected_options: string[] | null
  answer_text: string | null
  is_skipped: boolean | null
  is_correct: boolean | null
  marks_awarded: number | null
  teacher_marks: number | null
  teacher_feedback: string | null
  createdAt: string
  updatedAt: string
}

export interface AssessmentAnalytics {
  assessment_id: string
  title: string
  total_marks: number | null
  pass_marks: number | null
  total_attempted: number
  passed: number
  failed: number
  average_score: number
}

// ─────────────────────────────────────────────
// REQUEST TYPES
// ─────────────────────────────────────────────

export interface StartAttemptRequest {
  institute_id: string
  assessment_id: string
  student_id: string
  batch_id: string                          // required in coaching — replaces class_id + section_id
}

export interface SaveAnswerRequest {
  institute_id: string
  attempt_id: string
  assessment_id: string
  question_id: string
  student_id: string
  selected_options?: string[] | null
  answer_text?: string | null
  is_skipped?: boolean | null
}

// ─────────────────────────────────────────────
// FILTER TYPES
// ─────────────────────────────────────────────

export interface AssessmentFilters {
  institute_id?: string
  batch_id?: string                         // primary filter in coaching — replaces class_id + section_id
  subject_id?: string
  created_by?: string
  status?: 'draft' | 'published' | 'closed'
  assessment_type?: 'mcq' | 'short_answer' | 'mixed'
  academic_year?: string
  available_now?: 'true' | 'false'
}

export interface AttemptFilters {
  student_id?: string
  status?: string
  batch_id?: string                         // section_id removed — not applicable in coaching
}

// ─────────────────────────────────────────────
// API METHODS
// ─────────────────────────────────────────────

export const assessmentsApi = {

  // ========================
  // ASSESSMENTS
  // ========================

  getAllAssessments: async (filters?: AssessmentFilters): Promise<ApiResponse<Assessment[]>> => {
    return apiClient.get(API_ENDPOINTS.ASSESSMENTS.GET_ALL, filters)
  },

  getAssessmentById: async (id: string): Promise<ApiResponse<Assessment>> => {
    const url = buildUrl(API_ENDPOINTS.ASSESSMENTS.GET_BY_ID, { id })
    return apiClient.get(url)
  },

  getAssessmentAnalytics: async (id: string): Promise<ApiResponse<AssessmentAnalytics>> => {
    const url = buildUrl(API_ENDPOINTS.ASSESSMENTS.GET_ANALYTICS, { id })
    return apiClient.get(url)
  },

  // ========================
  // ASSESSMENT QUESTIONS
  // ========================

  getQuestionsByAssessment: async (assessmentId: string): Promise<ApiResponse<AssessmentQuestion[]>> => {
    const url = buildUrl(API_ENDPOINTS.ASSESSMENT_QUESTIONS.GET_BY_ASSESSMENT, { assessment_id: assessmentId })
    return apiClient.get(url)
  },

  getQuestionById: async (id: string): Promise<ApiResponse<AssessmentQuestion>> => {
    const url = buildUrl(API_ENDPOINTS.ASSESSMENT_QUESTIONS.GET_BY_ID, { id })
    return apiClient.get(url)
  },

  // ========================
  // ASSESSMENT ATTEMPTS
  // ========================

  startAttempt: async (data: StartAttemptRequest): Promise<ApiResponse<AssessmentAttempt>> => {
    return apiClient.post(API_ENDPOINTS.ASSESSMENT_ATTEMPTS.START, data)
  },

  // No request body — time_taken_seconds is auto-calculated on the backend
  submitAttempt: async (attemptId: string): Promise<ApiResponse<AssessmentAttempt>> => {
    const url = buildUrl(API_ENDPOINTS.ASSESSMENT_ATTEMPTS.SUBMIT, { id: attemptId })
    return apiClient.put(url)
  },

  getAttemptById: async (id: string): Promise<ApiResponse<AssessmentAttempt>> => {
    const url = buildUrl(API_ENDPOINTS.ASSESSMENT_ATTEMPTS.GET_BY_ID, { id })
    return apiClient.get(url)
  },

  getAttemptsByAssessment: async (
    assessmentId: string,
    filters?: AttemptFilters
  ): Promise<ApiResponse<AssessmentAttempt[]>> => {
    const url = buildUrl(API_ENDPOINTS.ASSESSMENT_ATTEMPTS.GET_BY_ASSESSMENT, { assessment_id: assessmentId })
    return apiClient.get(url, filters)
  },

  getAttemptsByStudent: async (
    studentId: string,
    filters?: { status?: string; assessment_id?: string }
  ): Promise<ApiResponse<AssessmentAttempt[]>> => {
    const url = buildUrl(API_ENDPOINTS.ASSESSMENT_ATTEMPTS.GET_BY_STUDENT, { student_id: studentId })
    return apiClient.get(url, filters)
  },

  // ========================
  // ASSESSMENT ANSWERS
  // ========================

  // Upsert — safe to call multiple times per question
  saveAnswer: async (data: SaveAnswerRequest): Promise<ApiResponse<AssessmentAnswer>> => {
    return apiClient.post(API_ENDPOINTS.ASSESSMENT_ANSWERS.SAVE, data)
  },

  getAnswersByAttempt: async (attemptId: string): Promise<ApiResponse<AssessmentAnswer[]>> => {
    const url = buildUrl(API_ENDPOINTS.ASSESSMENT_ANSWERS.GET_BY_ATTEMPT, { attempt_id: attemptId })
    return apiClient.get(url)
  },
}

// ─────────────────────────────────────────────
// UTILITY HELPERS
// ─────────────────────────────────────────────

/** Returns the subject name from a populated or raw subject_id field */
export function getSubjectName(subject: Assessment['subject_id']): string {
  if (!subject) return 'Unknown Subject'
  if (typeof subject === 'string') return subject
  return subject.subject_name
}

/** Returns the batch name (with timings) from a populated or raw batch_id field */
export function getBatchName(
  batch: Assessment['batch_id'],
  withTiming = false
): string {
  if (!batch) return 'Unknown Batch'
  if (typeof batch === 'string') return batch
  if (withTiming) return `${batch.batch_name} (${batch.start_time} – ${batch.end_time})`
  return batch.batch_name
}

/** Returns a human-readable assessment type label */
export function getAssessmentTypeLabel(type: Assessment['assessment_type']): string {
  const map: Record<Assessment['assessment_type'], string> = {
    mcq: 'MCQ',
    short_answer: 'Short Answer',
    mixed: 'Mixed',
  }
  return map[type] ?? type
}

/**
 * Returns the derived display status of an assessment for a student.
 * - 'upcoming'  → published but available_from is in the future
 * - 'available' → published and within the availability window
 * - 'completed' → student has a submitted/auto_submitted attempt
 * - 'closed'    → assessment status is 'closed'
 */
export function getAssessmentStatus(
  assessment: Assessment,
  attempt?: AssessmentAttempt
): 'upcoming' | 'available' | 'completed' | 'closed' {
  if (assessment.status === 'closed') return 'closed'

  if (
    attempt &&
    (attempt.status === 'submitted' || attempt.status === 'auto_submitted')
  ) {
    return 'completed'
  }

  if (assessment.status === 'published') {
    const now = new Date()
    const from = assessment.available_from ? new Date(assessment.available_from) : null
    const until = assessment.available_until ? new Date(assessment.available_until) : null
    if (from && now < from) return 'upcoming'
    if (until && now > until) return 'closed'
    return 'available'
  }

  return 'upcoming'
}































































































// import { apiClient, ApiResponse } from './client'
// import { API_ENDPOINTS, buildUrl } from './config'

// // ─────────────────────────────────────────────
// // INTERFACES — matching actual backend responses
// // ─────────────────────────────────────────────

// export interface Assessment {
//   _id: string 
//   institute_id: string | { _id: string; institute_name: string; institute_code: string }
//   title: string
//   description?: string | null
//   assessment_type: 'mcq' | 'short_answer' | 'mixed'
//   class_id: string | { _id: string; class_name: string }
//   section_id: string | { _id: string; section_name: string } | null
//   batch_id: string | { _id: string; batch_name: string } | null
//   subject_id: string | { _id: string; subject_name: string; subject_code: string }
//   academic_year: string
//   total_marks: number | null
//   pass_marks: number | null
//   duration_minutes: number | null
//   available_from: string | null   // Indian formatted datetime string
//   available_until: string | null  // Indian formatted datetime string
//   max_attempts: number | null
//   show_result_immediately: boolean | null
//   show_answer_key: boolean | null
//   status: 'draft' | 'published' | 'closed'
//   created_by: string | { _id: string; full_name: string; teacher_code: string }
//   createdAt: string   // Indian formatted
//   updatedAt: string   // Indian formatted
// }

// export interface AssessmentQuestion {
//   _id: string
//   institute_id: string
//   assessment_id: string
//   question_text: string
//   question_type: 'mcq' | 'short_answer'
//   options: Array<{ option_id: string; option_text: string }> | null
//   correct_options: string[] | null
//   correct_answer_text: string | null
//   marks: number
//   hint: string | null
//   explanation: string | null
//   order: number
//   createdAt: string
//   updatedAt: string
// }

// export interface AssessmentAttempt {
//   _id: string
//   institute_id: string | { _id: string; institute_name: string; institute_code: string }
//   assessment_id: string | {
//     _id: string
//     title: string
//     total_marks: number
//     pass_marks: number
//     show_result_immediately: boolean | null
//     show_answer_key: boolean | null
//     duration_minutes: number | null
//   }
//   student_id: string | { _id: string; full_name: string; roll_number: string }
//   class_id: string | { _id: string; class_name: string } | null
//   section_id: string | { _id: string; section_name: string } | null
//   batch_id: string | { _id: string; batch_name: string } | null
//   attempt_number: number
//   started_at: string      // Indian formatted
//   submitted_at: string | null  // Indian formatted
//   time_taken_seconds: number | null
//   status: 'in_progress' | 'submitted' | 'auto_submitted' | 'abandoned'
//   total_marks: number | null
//   marks_obtained: number | null
//   percentage: number | null
//   grade: string | null
//   is_pass: boolean | null
//   is_evaluated: boolean | null
//   evaluated_by: string | { _id: string; full_name: string; teacher_code: string } | null
//   evaluated_at: string | null
//   remarks: string | null
//   createdAt: string
//   updatedAt: string
// }

// export interface AssessmentAnswer {
//   _id: string
//   institute_id: string | { _id: string; institute_name: string }
//   attempt_id: string | { _id: string; attempt_number: number; status: string }
//   assessment_id: string | { _id: string; title: string; assessment_type: string; total_marks: number }
//   question_id: string | {
//     _id: string
//     question_text: string
//     question_type: string
//     options: Array<{ option_id: string; option_text: string }> | null
//     correct_options: string[] | null
//     correct_answer_text: string | null
//     marks: number
//     explanation: string | null
//     hint: string | null
//     order: number
//   }
//   student_id: string | { _id: string; full_name: string; roll_number: string }
//   selected_options: string[] | null
//   answer_text: string | null
//   is_skipped: boolean | null
//   is_correct: boolean | null
//   marks_awarded: number | null
//   teacher_marks: number | null
//   teacher_feedback: string | null
//   createdAt: string
//   updatedAt: string
// }

// export interface AssessmentAnalytics {
//   assessment_id: string
//   title: string
//   total_marks: number | null
//   pass_marks: number | null
//   total_attempted: number
//   passed: number
//   failed: number
//   average_score: number
// }

// // ─────────────────────────────────────────────
// // REQUEST TYPES
// // ─────────────────────────────────────────────

// export interface StartAttemptRequest {
//   institute_id: string
//   assessment_id: string
//   student_id: string
//   class_id?: string | null
//   section_id?: string | null
//   batch_id?: string | null
// }

// export interface SaveAnswerRequest {
//   institute_id: string
//   attempt_id: string
//   assessment_id: string
//   question_id: string
//   student_id: string
//   selected_options?: string[] | null
//   answer_text?: string | null
//   is_skipped?: boolean | null
// }

// // ─────────────────────────────────────────────
// // FILTER TYPES
// // ─────────────────────────────────────────────

// export interface AssessmentFilters {
//   institute_id?: string
//   class_id?: string
//   section_id?: string
//   batch_id?: string
//   subject_id?: string
//   created_by?: string
//   status?: 'draft' | 'published' | 'closed'
//   assessment_type?: 'mcq' | 'short_answer' | 'mixed'
//   academic_year?: string
//   available_now?: 'true' | 'false'
// }

// export interface AttemptFilters {
//   student_id?: string
//   status?: string
//   section_id?: string
//   batch_id?: string
// }

// // ─────────────────────────────────────────────
// // API METHODS
// // ─────────────────────────────────────────────

// export const assessmentsApi = {

//   // ========================
//   // ASSESSMENTS
//   // ========================

//   getAllAssessments: async (filters?: AssessmentFilters): Promise<ApiResponse<Assessment[]>> => {
//     return apiClient.get(API_ENDPOINTS.ASSESSMENTS.GET_ALL, filters)
//   },

//   getAssessmentById: async (id: string): Promise<ApiResponse<Assessment>> => {
//     const url = buildUrl(API_ENDPOINTS.ASSESSMENTS.GET_BY_ID, { id })
//     return apiClient.get(url)
//   },

//   getAssessmentAnalytics: async (id: string): Promise<ApiResponse<AssessmentAnalytics>> => {
//     const url = buildUrl(API_ENDPOINTS.ASSESSMENTS.GET_ANALYTICS, { id })
//     return apiClient.get(url)
//   },

//   // ========================
//   // ASSESSMENT QUESTIONS
//   // ========================

//   getQuestionsByAssessment: async (assessmentId: string): Promise<ApiResponse<AssessmentQuestion[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ASSESSMENT_QUESTIONS.GET_BY_ASSESSMENT, { assessment_id: assessmentId })
//     return apiClient.get(url)
//   },

//   getQuestionById: async (id: string): Promise<ApiResponse<AssessmentQuestion>> => {
//     const url = buildUrl(API_ENDPOINTS.ASSESSMENT_QUESTIONS.GET_BY_ID, { id })
//     return apiClient.get(url)
//   },

//   // ========================
//   // ASSESSMENT ATTEMPTS
//   // ========================

//   startAttempt: async (data: StartAttemptRequest): Promise<ApiResponse<AssessmentAttempt>> => {
//     return apiClient.post(API_ENDPOINTS.ASSESSMENT_ATTEMPTS.START, data)
//   },

//   // No request body — time_taken_seconds is auto-calculated on the backend
//   submitAttempt: async (attemptId: string): Promise<ApiResponse<AssessmentAttempt>> => {
//     const url = buildUrl(API_ENDPOINTS.ASSESSMENT_ATTEMPTS.SUBMIT, { id: attemptId })
//     return apiClient.put(url)
//   },

//   getAttemptById: async (id: string): Promise<ApiResponse<AssessmentAttempt>> => {
//     const url = buildUrl(API_ENDPOINTS.ASSESSMENT_ATTEMPTS.GET_BY_ID, { id })
//     return apiClient.get(url)
//   },

//   getAttemptsByAssessment: async (assessmentId: string, filters?: AttemptFilters): Promise<ApiResponse<AssessmentAttempt[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ASSESSMENT_ATTEMPTS.GET_BY_ASSESSMENT, { assessment_id: assessmentId })
//     return apiClient.get(url, filters)
//   },

//   getAttemptsByStudent: async (studentId: string, filters?: { status?: string; assessment_id?: string }): Promise<ApiResponse<AssessmentAttempt[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ASSESSMENT_ATTEMPTS.GET_BY_STUDENT, { student_id: studentId })
//     return apiClient.get(url, filters)
//   },

//   // ========================
//   // ASSESSMENT ANSWERS
//   // ========================

//   // Upsert — safe to call multiple times per question
//   saveAnswer: async (data: SaveAnswerRequest): Promise<ApiResponse<AssessmentAnswer>> => {
//     return apiClient.post(API_ENDPOINTS.ASSESSMENT_ANSWERS.SAVE, data)
//   },

//   getAnswersByAttempt: async (attemptId: string): Promise<ApiResponse<AssessmentAnswer[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ASSESSMENT_ANSWERS.GET_BY_ATTEMPT, { attempt_id: attemptId })
//     return apiClient.get(url)
//   },
// }