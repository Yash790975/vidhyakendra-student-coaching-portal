import { apiClient, ApiResponse } from './client'
import { API_ENDPOINTS, buildUrl } from './config'

// Interfaces based on ACTUAL API response structure
export interface HomeworkAssignment {
  _id: string
  institute_id: string
  title: string
  description: string
  subject_id: {
    _id: string
    subject_name: string
  }
  class_id: string
  section_id: string | null
  batch_id: string | null
  assigned_by: {
    _id: string
    full_name: string
  }
  assigned_date: string
  due_date: string
  total_marks: number
  instructions?: string
  priority: 'low' | 'medium' | 'high'
  status: 'active' | 'closed' | 'archived'
  attachment_urls?: string[]
  createdAt: string
  updatedAt: string
  __v: number
}

export interface HomeworkSubmission {
  _id: string
  id?: string  // API also returns 'id' field
  homework_id: string | {
    _id: string
    title: string
    description: string
    due_date: string
    total_marks: number
    subject_id: {
      _id: string
      subject_name: string
    }
  }
  student_id: string | {
    _id: string
    student_code: string
    full_name: string
  }
  submission_text?: string
  attachment_urls?: string[]
  submission_date: string  // Note: submission_date, not submitted_at
  submitted_at?: string  // Keep for backward compatibility
  status: 'pending' | 'submitted' | 'evaluated' | 'late_submission'
  is_late: boolean
  marks_obtained?: number
  feedback?: string
  evaluated_by?: string | {
    _id: string
    full_name: string
  }
  evaluated_at?: string
  createdAt: string
  updatedAt: string
  __v: number
}

export interface CreateHomeworkRequest {
  institute_id: string
  title: string
  description: string
  subject_id: string
  class_id: string
  section_id?: string
  batch_id?: string
  assigned_by: string
  assigned_date: string
  due_date: string
  total_marks: number
  instructions?: string
  priority?: 'low' | 'medium' | 'high'
  status?: 'active' | 'closed' | 'archived'
  attachments?: File[]
}

export interface CreateSubmissionRequest {
  homework_id: string
  student_id: string
  submission_text?: string
  status?: 'pending' | 'submitted' | 'evaluated' | 'late_submission'
  attachments?: File[]
}

export interface EvaluateSubmissionRequest {
  marks_obtained: number
  feedback?: string
  evaluated_by: string
}

export interface HomeworkFilters {
  institute_id?: string
  class_id?: string
  section_id?: string
  batch_id?: string
  subject_id?: string
  assigned_by?: string
  status?: 'active' | 'closed' | 'archived'
  priority?: 'low' | 'medium' | 'high'
}

export interface SubmissionFilters {
  homework_id?: string
  student_id?: string
  status?: 'pending' | 'submitted' | 'evaluated' | 'late_submission'
  is_late?: boolean
}

export const homeworkApi = {
  // Get all assignments
  getAll: async (filters?: HomeworkFilters): Promise<ApiResponse<HomeworkAssignment[]>> => {
    return apiClient.get(API_ENDPOINTS.HOMEWORK.GET_ALL, filters)
  },

  // Get assignment by ID
  getById: async (id: string): Promise<ApiResponse<HomeworkAssignment>> => {
    const url = buildUrl(API_ENDPOINTS.HOMEWORK.GET_BY_ID, { id })
    return apiClient.get(url)
  },

  // Get assignments by class
  getByClass: async (
    classId: string,
    params?: { section_id?: string; batch_id?: string }
  ): Promise<ApiResponse<HomeworkAssignment[]>> => {
    const url = buildUrl(API_ENDPOINTS.HOMEWORK.GET_BY_CLASS, { class_id: classId })
    return apiClient.get(url, params)
  },

  // Create assignment
  create: async (data: CreateHomeworkRequest): Promise<ApiResponse<HomeworkAssignment>> => {
    const formData = new FormData()
    
    Object.keys(data).forEach((key) => {
      if (key === 'attachments' && data.attachments) {
        data.attachments.forEach((file) => {
          formData.append('attachments', file)
        })
      } else {
        const value = (data as any)[key]
        if (value !== undefined && value !== null) {
          formData.append(key, String(value))
        }
      }
    })

    return apiClient.upload(API_ENDPOINTS.HOMEWORK.CREATE, formData)
  },

  // Update assignment
  update: async (
    id: string,
    data: Partial<CreateHomeworkRequest>
  ): Promise<ApiResponse<HomeworkAssignment>> => {
    const url = buildUrl(API_ENDPOINTS.HOMEWORK.UPDATE, { id })
    
    const formData = new FormData()
    Object.keys(data).forEach((key) => {
      if (key === 'attachments' && data.attachments) {
        data.attachments.forEach((file) => {
          formData.append('attachments', file)
        })
      } else {
        const value = (data as any)[key]
        if (value !== undefined && value !== null) {
          formData.append(key, String(value))
        }
      }
    })

    return apiClient.upload(url, formData)
  },

  // Delete assignment
  delete: async (id: string): Promise<ApiResponse> => {
    const url = buildUrl(API_ENDPOINTS.HOMEWORK.DELETE, { id })
    return apiClient.delete(url)
  },

  // Delete single attachment
  deleteAttachment: async (id: string, attachmentUrl: string): Promise<ApiResponse> => {
    const url = buildUrl(API_ENDPOINTS.HOMEWORK.DELETE_ATTACHMENT, { id })
    return apiClient.delete(url, { attachment_url: attachmentUrl })
  },

  // Get all submissions
  getAllSubmissions: async (filters?: SubmissionFilters): Promise<ApiResponse<HomeworkSubmission[]>> => {
    return apiClient.get(API_ENDPOINTS.HOMEWORK_SUBMISSIONS.GET_ALL, filters)
  },

  // Get submission by ID
  getSubmissionById: async (id: string): Promise<ApiResponse<HomeworkSubmission>> => {
    const url = buildUrl(API_ENDPOINTS.HOMEWORK_SUBMISSIONS.GET_BY_ID, { id })
    return apiClient.get(url)
  },

  // Create submission
  createSubmission: async (data: CreateSubmissionRequest): Promise<ApiResponse<HomeworkSubmission>> => {
    const formData = new FormData()
    
    Object.keys(data).forEach((key) => {
      if (key === 'attachments' && data.attachments) {
        data.attachments.forEach((file) => {
          formData.append('attachments', file)
        })
      } else {
        const value = (data as any)[key]
        if (value !== undefined && value !== null) {
          formData.append(key, String(value))
        }
      }
    })

    return apiClient.upload(API_ENDPOINTS.HOMEWORK_SUBMISSIONS.CREATE, formData)
  },

  // Update submission
  updateSubmission: async (
    id: string,
    data: Partial<CreateSubmissionRequest>
  ): Promise<ApiResponse<HomeworkSubmission>> => {
    const url = buildUrl(API_ENDPOINTS.HOMEWORK_SUBMISSIONS.UPDATE, { id })
    
    const formData = new FormData()
    Object.keys(data).forEach((key) => {
      if (key === 'attachments' && data.attachments) {
        data.attachments.forEach((file) => {
          formData.append('attachments', file)
        })
      } else {
        const value = (data as any)[key]
        if (value !== undefined && value !== null) {
          formData.append(key, String(value))
        }
      }
    })

    return apiClient.upload(url, formData)
  },

  // Evaluate submission
  evaluateSubmission: async (
    id: string,
    data: EvaluateSubmissionRequest
  ): Promise<ApiResponse<HomeworkSubmission>> => {
    const url = buildUrl(API_ENDPOINTS.HOMEWORK_SUBMISSIONS.EVALUATE, { id })
    return apiClient.patch(url, data)
  },

  // Delete submission
  deleteSubmission: async (id: string): Promise<ApiResponse> => {
    const url = buildUrl(API_ENDPOINTS.HOMEWORK_SUBMISSIONS.DELETE, { id })
    return apiClient.delete(url)
  },

  // Delete submission attachment
  deleteSubmissionAttachment: async (id: string, attachmentUrl: string): Promise<ApiResponse> => {
    const url = buildUrl(API_ENDPOINTS.HOMEWORK_SUBMISSIONS.DELETE_ATTACHMENT, { id })
    return apiClient.delete(url, { attachment_url: attachmentUrl })
  },
}

























































































// import { apiClient, ApiResponse } from './client'
// import { API_ENDPOINTS, buildUrl } from './config'

// export interface Homework {
//   id: string
//   title: string
//   description: string
//   subject: string
//   class_id: string
//   section_id?: string   
//   assigned_date: string
//   due_date: string
//   total_marks: number
//   attachments?: string[]
//   status: 'assigned' | 'submitted' | 'graded' | 'overdue'
//   submission?: {
//     id: string
//     submitted_at: string
//     marks_obtained?: number
//     feedback?: string
//     attachments?: string[]
//   }
// }

// export interface CreateHomeworkRequest {
//   title: string
//   description: string
//   subject_id: string
//   class_id: string
//   section_id?: string
//   due_date: string
//   total_marks: number
//   attachments?: File[]
// }

// export interface SubmitHomeworkRequest {
//   homework_id: string
//   answer_text?: string
//   attachments?: File[]
// }

// export interface HomeworkListParams {
//   page?: number
//   limit?: number
//   subject_id?: string
//   class_id?: string
//   status?: 'assigned' | 'submitted' | 'graded' | 'overdue'
//   student_id?: string
// }

// export const homeworkApi = {
//   // Get all homework
//   getAll: async (params?: HomeworkListParams): Promise<ApiResponse<{ homework: Homework[], total: number }>> => {
//     return apiClient.get(API_ENDPOINTS.HOMEWORK.LIST, params)
//   },

//   // Get homework by ID
//   getById: async (id: string): Promise<ApiResponse<Homework>> => {
//     const url = buildUrl(API_ENDPOINTS.HOMEWORK.DETAIL, { id })
//     return apiClient.get(url)
//   },

//   // Create homework
//   create: async (data: CreateHomeworkRequest): Promise<ApiResponse<Homework>> => {
//     const formData = new FormData()
    
//     formData.append('title', data.title)
//     formData.append('description', data.description)
//     formData.append('subject_id', data.subject_id)
//     formData.append('class_id', data.class_id)
//     if (data.section_id) formData.append('section_id', data.section_id)
//     formData.append('due_date', data.due_date)
//     formData.append('total_marks', String(data.total_marks))
    
//     if (data.attachments) {
//       data.attachments.forEach((file) => {
//         formData.append('attachments', file)
//       })
//     }

//     return apiClient.upload(API_ENDPOINTS.HOMEWORK.CREATE, formData)
//   },

//   // Update homework
//   update: async (id: string, data: Partial<CreateHomeworkRequest>): Promise<ApiResponse<Homework>> => {
//     const url = buildUrl(API_ENDPOINTS.HOMEWORK.UPDATE, { id })
//     return apiClient.put(url, data)
//   },

//   // Delete homework
//   delete: async (id: string): Promise<ApiResponse> => {
//     const url = buildUrl(API_ENDPOINTS.HOMEWORK.DELETE, { id })
//     return apiClient.delete(url)
//   },

//   // Submit homework
//   submit: async (id: string, data: SubmitHomeworkRequest): Promise<ApiResponse> => {
//     const formData = new FormData()
    
//     if (data.answer_text) formData.append('answer_text', data.answer_text)
    
//     if (data.attachments) {
//       data.attachments.forEach((file) => {
//         formData.append('attachments', file)
//       })
//     }

//     const url = buildUrl(API_ENDPOINTS.HOMEWORK.SUBMIT, { id })
//     return apiClient.upload(url, formData)
//   },

//   // Get homework submissions
//   getSubmissions: async (id: string, params?: { page?: number, limit?: number }): Promise<ApiResponse<any[]>> => {
//     const url = buildUrl(API_ENDPOINTS.HOMEWORK.SUBMISSIONS, { id })
//     return apiClient.get(url, params)
//   },
// }
