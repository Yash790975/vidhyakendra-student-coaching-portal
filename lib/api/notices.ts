import { apiClient, ApiResponse } from './client'
import { API_ENDPOINTS, buildUrl } from './config'

// Matches notices.model.js exactly
export interface Notice {
  _id: string
  title: string
  content: string
  fullDescription?: string | null
  docUrl?: string | null
  instituteId: string | { _id: string; institute_name: string; institute_code: string }
  createdBy: string | { _id: string; full_name?: string; name?: string }
  createdByModel: 'institute_admins' | 'TeachersMaster'
  createdByRole: 'institute_admin' | 'teacher'
  audience: {
    type: 'all' | 'teachers' | 'students' | 'specific-classes' | 'specific-users'
    classIds?: string[]
    sectionIds?: string[]
    batchIds?: string[]
    studentIds?: string[]
    teacherIds?: string[]
  }
  category: 'urgent' | 'academic' | 'events' | 'news'
  isPinned: boolean
  publishDate?: string | null
  expiryDate?: string | null
  status: 'draft' | 'published' | 'archived' | 'expired'
  createdAt: string
  updatedAt: string
}

export interface NoticeFilters {
  instituteId?: string
  status?: 'draft' | 'published' | 'archived' | 'expired'
  category?: 'urgent' | 'academic' | 'events' | 'news'
  createdByRole?: 'institute_admin' | 'teacher'
}

export const noticesApi = {
  // GET /notices?instituteId=...&status=published
  getAll: async (filters?: NoticeFilters): Promise<ApiResponse<Notice[]>> => {
    return apiClient.get(API_ENDPOINTS.NOTICES.GET_ALL, filters)
  },

  // GET /notices/:id
  getById: async (id: string): Promise<ApiResponse<Notice>> => {
    const url = buildUrl(API_ENDPOINTS.NOTICES.GET_BY_ID, { id })
    return apiClient.get(url)
  },

  // GET /notices/student/:student_id/institute/:institute_id
  getByStudent: async (studentId: string, instituteId: string): Promise<ApiResponse<Notice[]>> => {
    const url = buildUrl(API_ENDPOINTS.NOTICES.GET_BY_STUDENT, {
      student_id: studentId,
      institute_id: instituteId,
    })
    return apiClient.get(url)
  },

  // GET /notices/class/:class_id/institute/:institute_id?section_id=...
  getByClass: async (
    classId: string,
    instituteId: string,
    sectionId?: string
  ): Promise<ApiResponse<Notice[]>> => {
    const url = buildUrl(API_ENDPOINTS.NOTICES.GET_BY_CLASS, {
      class_id: classId,
      institute_id: instituteId,
    })
    return apiClient.get(url, sectionId ? { section_id: sectionId } : undefined)
  },

  // GET /notices/expired?instituteId=...
  getExpired: async (instituteId: string): Promise<ApiResponse<Notice[]>> => {
    return apiClient.get(API_ENDPOINTS.NOTICES.GET_EXPIRED, { instituteId })
  },
}































































// import { apiClient, ApiResponse } from './client'
// import { API_ENDPOINTS, buildUrl } from './config'

// export interface Notice {
//   id: string
//   title: string
//   content: string
//   type: 'announcement' | 'event' | 'holiday' | 'exam' | 'urgent'
//   priority: 'low' | 'medium' | 'high'
//   target_audience: 'all' | 'students' | 'teachers' | 'parents'
//   class_ids?: string[]
//   attachments?: string[]
//   published_by: string
//   published_at: string
//   is_read: boolean
//   pinned: boolean
// }

// export interface CreateNoticeRequest {
//   title: string
//   content: string
//   type: 'announcement' | 'event' | 'holiday' | 'exam' | 'urgent'
//   priority: 'low' | 'medium' | 'high'
//   target_audience: 'all' | 'students' | 'teachers' | 'parents'
//   class_ids?: string[]
//   pinned?: boolean
//   attachments?: File[]
// }

// export interface NoticeListParams {
//   page?: number
//   limit?: number
//   type?: string
//   priority?: string
//   is_read?: boolean
//   pinned?: boolean
// }

// export const noticesApi = {
//   // Get all notices
//   getAll: async (params?: NoticeListParams): Promise<ApiResponse<{ notices: Notice[], total: number }>> => {
//     return apiClient.get(API_ENDPOINTS.NOTICES.LIST, params)
//   },

//   // Get notice by ID
//   getById: async (id: string): Promise<ApiResponse<Notice>> => {
//     const url = buildUrl(API_ENDPOINTS.NOTICES.DETAIL, { id })
//     return apiClient.get(url)
//   },

//   // Create notice
//   create: async (data: CreateNoticeRequest): Promise<ApiResponse<Notice>> => {
//     const formData = new FormData()
    
//     formData.append('title', data.title)
//     formData.append('content', data.content)
//     formData.append('type', data.type)
//     formData.append('priority', data.priority)
//     formData.append('target_audience', data.target_audience)
//     if (data.class_ids) {
//       formData.append('class_ids', JSON.stringify(data.class_ids))
//     }
//     if (data.pinned) formData.append('pinned', String(data.pinned))
    
//     if (data.attachments) {
//       data.attachments.forEach((file) => {
//         formData.append('attachments', file)
//       })
//     }

//     return apiClient.upload(API_ENDPOINTS.NOTICES.CREATE, formData)
//   },

//   // Update notice
//   update: async (id: string, data: Partial<CreateNoticeRequest>): Promise<ApiResponse<Notice>> => {
//     const url = buildUrl(API_ENDPOINTS.NOTICES.UPDATE, { id })
//     return apiClient.put(url, data)
//   },

//   // Delete notice
//   delete: async (id: string): Promise<ApiResponse> => {
//     const url = buildUrl(API_ENDPOINTS.NOTICES.DELETE, { id })
//     return apiClient.delete(url)
//   },

//   // Mark notice as read
//   markAsRead: async (id: string): Promise<ApiResponse> => {
//     const url = buildUrl(API_ENDPOINTS.NOTICES.MARK_READ, { id })
//     return apiClient.post(url)
//   },
// }
