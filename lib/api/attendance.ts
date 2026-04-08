import { apiClient, ApiResponse } from './client'
import { API_ENDPOINTS, buildUrl } from './config'

// Updated interfaces based on actual API response
export interface AttendanceRecord {
  _id: string
  student_id: {
    _id: string
    student_code: string
    student_type: string
    full_name: string
  }
  class_id: {
    _id: string
    class_name: string
    class_type: string
    class_teacher_id: string | null
    class_level: string
    academic_year: string
  }
  section_id: {
    _id: string
    section_name: string
    class_teacher_id: {
      _id: string
      teacher_code: string
      full_name: string
    }
  }
  batch_id: string | null
  date: string
  status: 'present' | 'absent' | 'leave'
  marked_by: {
    _id: string
    email: string
    mobile: string
    full_name: string
  }
  createdAt: string
  updatedAt: string
  __v: number
}

export interface CreateAttendanceRequest {
  student_id: string
  class_id: string
  section_id: string
  batch_id?: string | null
  date: string
  status: 'present' | 'absent' | 'leave'
  marked_by: string
}

export interface BulkAttendanceRequest {
  attendances: CreateAttendanceRequest[]
}

export interface AttendanceListParams {
  class_id?: string
  section_id?: string
  student_id?: string
  status?: 'present' | 'absent' | 'leave'
  start_date?: string
  end_date?: string
}

export interface StudentAttendanceStats {
  total: number
  present: number
  absent: number
  leave: number
  percentage: number
}

export const attendanceApi = {
  // ========================
  // CREATE
  // ========================

  create: async (
    data: CreateAttendanceRequest
  ): Promise<ApiResponse<AttendanceRecord>> => {
    return apiClient.post(API_ENDPOINTS.ATTENDANCE.CREATE, data)
  },

  bulkCreate: async (
    data: BulkAttendanceRequest
  ): Promise<ApiResponse> => {
    return apiClient.post(API_ENDPOINTS.ATTENDANCE.BULK_CREATE, data)
  },

  // ========================
  // READ
  // ========================

  // Get all attendance
  getAll: async (
    params?: AttendanceListParams
  ): Promise<ApiResponse<AttendanceRecord[]>> => {
    return apiClient.get(API_ENDPOINTS.ATTENDANCE.LIST, params)
  },

  // Get by record id
  getById: async (
    id: string
  ): Promise<ApiResponse<AttendanceRecord>> => {
    const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_ID, { id })
    return apiClient.get(url)
  },

  // By student
  getByStudent: async (
    studentId: string
  ): Promise<ApiResponse<AttendanceRecord[]>> => {
    const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_STUDENT, {
      student_id: studentId,
    })
    return apiClient.get(url)
  },

  // By class
  getByClass: async (
    classId: string
  ): Promise<ApiResponse<AttendanceRecord[]>> => {
    const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_CLASS, {
      class_id: classId,
    })
    return apiClient.get(url)
  },

  // By date
  getByDate: async (
    date: string
  ): Promise<ApiResponse<AttendanceRecord[]>> => {
    const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_DATE, { date })
    return apiClient.get(url)
  },

  // By date range
  getByDateRange: async (
    start_date: string,
    end_date: string
  ): Promise<ApiResponse<AttendanceRecord[]>> => {
    return apiClient.get(API_ENDPOINTS.ATTENDANCE.BY_DATE_RANGE, {
      start_date,
      end_date,
    })
  },

  // By teacher
  getByTeacher: async (
    teacherId: string
  ): Promise<ApiResponse<AttendanceRecord[]>> => {
    const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_TEACHER, {
      teacher_id: teacherId,
    })
    return apiClient.get(url)
  },

  // By status
  getByStatus: async (
    status: 'present' | 'absent' | 'leave'
  ): Promise<ApiResponse<AttendanceRecord[]>> => {
    const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_STATUS, { status })
    return apiClient.get(url)
  },

  // ========================
  // STATS
  // ========================

  getStudentStats: async (
    studentId: string,
    params?: { start_date?: string; end_date?: string }
  ): Promise<ApiResponse<StudentAttendanceStats>> => {
    const url = buildUrl(API_ENDPOINTS.ATTENDANCE.STUDENT_STATS, {
      student_id: studentId,
    })
    return apiClient.get(url, params)
  },

  // ========================
  // UPDATE
  // ========================

  update: async (
    id: string,
    data: { status?: 'present' | 'absent' | 'leave'; marked_by?: string }
  ): Promise<ApiResponse<AttendanceRecord>> => {
    const url = buildUrl(API_ENDPOINTS.ATTENDANCE.UPDATE, { id })
    return apiClient.put(url, data)
  },

  // ========================
  // DELETE
  // ========================

  delete: async (id: string): Promise<ApiResponse> => {
    const url = buildUrl(API_ENDPOINTS.ATTENDANCE.DELETE, { id })
    return apiClient.delete(url)
  },
}











































































































// import { apiClient, ApiResponse } from './client'
// import { API_ENDPOINTS, buildUrl } from './config'

// export interface AttendanceRecord {
//   _id: string
//   student_id: string
//   class_id: string
//   section_id: string
//   batch_id?: string | null
//   date: string
//   status: 'present' | 'absent' | 'leave'
//   marked_by: string
//   createdAt?: string
//   updatedAt?: string
// }

// export interface CreateAttendanceRequest {
//   student_id: string
//   class_id: string
//   section_id: string
//   batch_id?: string | null
//   date: string
//   status: 'present' | 'absent' | 'leave'
//   marked_by: string
// }

// export interface BulkAttendanceRequest {
//   attendances: CreateAttendanceRequest[]
// }

// export interface AttendanceListParams {
//   class_id?: string
//   section_id?: string
//   student_id?: string
//   status?: 'present' | 'absent' | 'leave'
//   start_date?: string
//   end_date?: string
// }

// export interface StudentAttendanceStats {
//   total: number
//   present: number
//   absent: number
//   leave: number
//   percentage: number
// }

// export const attendanceApi = {
//   // ========================
//   // CREATE
//   // ========================

//   create: async (
//     data: CreateAttendanceRequest
//   ): Promise<ApiResponse<AttendanceRecord>> => {
//     return apiClient.post(API_ENDPOINTS.ATTENDANCE.CREATE, data)
//   },

//   bulkCreate: async (
//     data: BulkAttendanceRequest
//   ): Promise<ApiResponse> => {
//     return apiClient.post(API_ENDPOINTS.ATTENDANCE.BULK_CREATE, data)
//   },

//   // ========================
//   // READ
//   // ========================

//   // Get all attendance
//   getAll: async (
//     params?: AttendanceListParams
//   ): Promise<ApiResponse<AttendanceRecord[]>> => {
//     return apiClient.get(API_ENDPOINTS.ATTENDANCE.LIST, params)
//   },

//   // Get by record id
//   getById: async (
//     id: string
//   ): Promise<ApiResponse<AttendanceRecord>> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_ID, { id })
//     return apiClient.get(url)
//   },

//   // By student
//   getByStudent: async (
//     studentId: string
//   ): Promise<ApiResponse<AttendanceRecord[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_STUDENT, {
//       student_id: studentId,
//     })
//     return apiClient.get(url)
//   },

//   // By class
//   getByClass: async (
//     classId: string
//   ): Promise<ApiResponse<AttendanceRecord[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_CLASS, {
//       class_id: classId,
//     })
//     return apiClient.get(url)
//   },

//   // By date
//   getByDate: async (
//     date: string
//   ): Promise<ApiResponse<AttendanceRecord[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_DATE, { date })
//     return apiClient.get(url)
//   },

//   // By date range
//   getByDateRange: async (
//     start_date: string,
//     end_date: string
//   ): Promise<ApiResponse<AttendanceRecord[]>> => {
//     return apiClient.get(API_ENDPOINTS.ATTENDANCE.BY_DATE_RANGE, {
//       start_date,
//       end_date,
//     })
//   },

//   // By teacher
//   getByTeacher: async (
//     teacherId: string
//   ): Promise<ApiResponse<AttendanceRecord[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_TEACHER, {
//       teacher_id: teacherId,
//     })
//     return apiClient.get(url)
//   },

//   // By status
//   getByStatus: async (
//     status: 'present' | 'absent' | 'leave'
//   ): Promise<ApiResponse<AttendanceRecord[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.BY_STATUS, { status })
//     return apiClient.get(url)
//   },

//   // ========================
//   // STATS
//   // ========================

//   getStudentStats: async (
//     studentId: string,
//     params?: { start_date?: string; end_date?: string }
//   ): Promise<ApiResponse<StudentAttendanceStats>> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.STUDENT_STATS, {
//       student_id: studentId,
//     })
//     return apiClient.get(url, params)
//   },

//   // ========================
//   // UPDATE
//   // ========================

//   update: async (
//     id: string,
//     data: { status?: 'present' | 'absent' | 'leave'; marked_by?: string }
//   ): Promise<ApiResponse<AttendanceRecord>> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.UPDATE, { id })
//     return apiClient.put(url, data)
//   },

//   // ========================
//   // DELETE
//   // ========================

//   delete: async (id: string): Promise<ApiResponse> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.DELETE, { id })
//     return apiClient.delete(url)
//   },
// }



































































































// import { apiClient, ApiResponse } from './client'
// import { API_ENDPOINTS, buildUrl } from './config'

// export interface AttendanceRecord {
//   id: string
//   student_id: string
//   date: string
//   status: 'present' | 'absent' | 'late' | 'excused'
//   marked_by: string
//   marked_at: string
//   remarks?: string 
//   class_id: string
//   period?: string
// }

// export interface MarkAttendanceRequest {
//   date: string
//   class_id: string
//   section_id?: string
//   attendance: Array<{
//     student_id: string
//     status: 'present' | 'absent' | 'late' | 'excused'
//     remarks?: string
//   }>
// }

// export interface MonthlyAttendance {
//   month: string
//   year: number
//   total_days: number
//   present_days: number
//   absent_days: number
//   late_days: number
//   excused_days: number
//   percentage: number
// }

// export interface YearlyAttendance {
//   academic_year: string
//   class: string
//   total_days: number
//   present_days: number
//   absent_days: number
//   late_days: number
//   excused_days: number
//   percentage: number
// }

// export interface AttendanceListParams {
//   student_id?: string
//   class_id?: string
//   section_id?: string
//   start_date?: string
//   end_date?: string
//   status?: 'present' | 'absent' | 'late' | 'excused'
// }

// export const attendanceApi = {
//   // Get attendance records
//   getAll: async (params?: AttendanceListParams): Promise<ApiResponse<AttendanceRecord[]>> => {
//     return apiClient.get(API_ENDPOINTS.ATTENDANCE.LIST, params)
//   },

//   // Mark attendance 
//   mark: async (data: MarkAttendanceRequest): Promise<ApiResponse> => {
//     return apiClient.post(API_ENDPOINTS.ATTENDANCE.MARK, data)
//   },

//   // Get student attendance
//   getStudentAttendance: async (studentId: string, params?: { start_date?: string, end_date?: string }): Promise<ApiResponse<AttendanceRecord[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.STUDENT, { id: studentId })
//     return apiClient.get(url, params)
//   },

//   // Get class attendance
//   getClassAttendance: async (classId: string, params?: { date?: string }): Promise<ApiResponse<AttendanceRecord[]>> => {
//     const url = buildUrl(API_ENDPOINTS.ATTENDANCE.CLASS, { id: classId })
//     return apiClient.get(url, params)
//   },

//   // Get monthly attendance
//   getMonthly: async (params?: { student_id?: string, month?: number, year?: number }): Promise<ApiResponse<MonthlyAttendance[]>> => {
//     return apiClient.get(API_ENDPOINTS.ATTENDANCE.MONTHLY, params)
//   },

//   // Get yearly attendance
//   getYearly: async (params?: { student_id?: string, academic_year?: string }): Promise<ApiResponse<YearlyAttendance[]>> => {
//     return apiClient.get(API_ENDPOINTS.ATTENDANCE.YEARLY, params)
//   },
// }
