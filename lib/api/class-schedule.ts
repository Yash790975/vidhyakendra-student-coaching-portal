import { apiClient, ApiResponse } from './client'
import { API_ENDPOINTS, buildUrl } from './config'

// Day of week type
export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

// Class Schedule interfaces based on your API response
export interface ClassSchedule {
  _id: string
  class_id: {
    _id: string
    class_name: string
    class_type: string
    class_teacher_id: string | null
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
  } | null
  subject_id: {
    _id: string
    subject_name: string
    subject_code: string
  }
  teacher_id: {
    _id: string
    teacher_code: string
    full_name: string
  }
  academic_year: string
  day_of_week: DayOfWeek
  start_time: string
  end_time: string
  room_number: string
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
  __v: number
}

export interface CreateScheduleRequest {
  class_id: string
  section_id?: string
  subject_id: string
  teacher_id: string
  day_of_week: DayOfWeek
  start_time: string
  end_time: string
  academic_year: string
  room_number: string
}

export interface GetScheduleFilters {
  class_id?: string
  section_id?: string
  day_of_week?: DayOfWeek
  academic_year?: string
}

export const classScheduleApi = {
  // Get all schedules with optional filters
  getAll: async (filters?: GetScheduleFilters): Promise<ApiResponse<ClassSchedule[]>> => {
    return apiClient.get(API_ENDPOINTS.CLASS_SCHEDULE.GET_ALL, filters)
  },

  // Get schedule by ID
  getById: async (id: string): Promise<ApiResponse<ClassSchedule>> => {
    const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.GET_BY_ID, { id })
    return apiClient.get(url)
  },

  // Get schedules by class ID (with optional section and academic year filters)
  getByClass: async (
    classId: string, 
    params?: { section_id?: string; academic_year?: string }
  ): Promise<ApiResponse<ClassSchedule[]>> => {
    const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.GET_BY_CLASS, { class_id: classId })
    return apiClient.get(url, params)
  },

  // Get schedules by teacher ID
  getByTeacher: async (
    teacherId: string,
    params?: { academic_year?: string }
  ): Promise<ApiResponse<ClassSchedule[]>> => {
    const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.GET_BY_TEACHER, { teacher_id: teacherId })
    return apiClient.get(url, params)
  },

  // Get schedules for a specific day
  getByDay: async (
    classId: string,
    day: DayOfWeek,
    params?: { section_id?: string; academic_year?: string }
  ): Promise<ApiResponse<ClassSchedule[]>> => {
    const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.GET_BY_DAY, { class_id: classId, day })
    return apiClient.get(url, params)
  },

  // Create new schedule
  create: async (data: CreateScheduleRequest): Promise<ApiResponse<ClassSchedule>> => {
    return apiClient.post(API_ENDPOINTS.CLASS_SCHEDULE.CREATE, data)
  },

  // Update schedule
  update: async (id: string, data: Partial<CreateScheduleRequest>): Promise<ApiResponse<ClassSchedule>> => {
    const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.UPDATE, { id })
    return apiClient.put(url, data)
  },

  // Delete schedule
  delete: async (id: string): Promise<ApiResponse> => {
    const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.DELETE, { id })
    return apiClient.delete(url)
  },
}








































































// import { apiClient, ApiResponse } from './client'
// import { API_ENDPOINTS, buildUrl } from './config'

// // Day of week type
// export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

// // Class Schedule interfaces based on your API response
// export interface ClassSchedule {
//   _id: string
//   class_id: {
//     _id: string
//     class_name: string
//     class_type: string
//     class_teacher_id: string | null
//     academic_year: string
//   }
//   section_id: {
//     _id: string
//     section_name: string
//     class_teacher_id: {
//       _id: string
//       teacher_code: string
//       full_name: string
//     }
//   } | null
//   subject_id: {
//     _id: string
//     subject_name: string
//     subject_code: string
//   }
//   teacher_id: {
//     _id: string
//     teacher_code: string
//     full_name: string
//   }
//   academic_year: string
//   day_of_week: DayOfWeek
//   start_time: string
//   end_time: string
//   room_number: string
//   status: 'active' | 'inactive'
//   createdAt: string
//   updatedAt: string
//   __v: number
// }

// export interface CreateScheduleRequest {
//   class_id: string
//   section_id?: string
//   subject_id: string
//   teacher_id: string
//   day_of_week: DayOfWeek
//   start_time: string
//   end_time: string
//   academic_year: string
//   room_number: string
// }

// export interface GetScheduleFilters {
//   class_id?: string
//   section_id?: string
//   day_of_week?: DayOfWeek
//   academic_year?: string
// }

// export const classScheduleApi = {
//   // Get all schedules with optional filters
//   getAll: async (filters?: GetScheduleFilters): Promise<ApiResponse<ClassSchedule[]>> => {
//     return apiClient.get(API_ENDPOINTS.CLASS_SCHEDULE.GET_ALL, filters)
//   },

//   // Get schedule by ID
//   getById: async (id: string): Promise<ApiResponse<ClassSchedule>> => {
//     const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.GET_BY_ID, { id })
//     return apiClient.get(url)
//   },

//   // Get schedules by class ID (with optional section and academic year filters)
//   getByClass: async (
//     classId: string, 
//     params?: { section_id?: string; academic_year?: string }
//   ): Promise<ApiResponse<ClassSchedule[]>> => {
//     const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.GET_BY_CLASS, { class_id: classId })
//     return apiClient.get(url, params)
//   },

//   // Get schedules by teacher ID
//   getByTeacher: async (
//     teacherId: string,
//     params?: { academic_year?: string }
//   ): Promise<ApiResponse<ClassSchedule[]>> => {
//     const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.GET_BY_TEACHER, { teacher_id: teacherId })
//     return apiClient.get(url, params)
//   },

//   // Get schedules for a specific day
//   getByDay: async (
//     classId: string,
//     day: DayOfWeek,
//     params?: { section_id?: string; academic_year?: string }
//   ): Promise<ApiResponse<ClassSchedule[]>> => {
//     const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.GET_BY_DAY, { class_id: classId, day })
//     return apiClient.get(url, params)
//   },

//   // Create new schedule
//   create: async (data: CreateScheduleRequest): Promise<ApiResponse<ClassSchedule>> => {
//     return apiClient.post(API_ENDPOINTS.CLASS_SCHEDULE.CREATE, data)
//   },

//   // Update schedule
//   update: async (id: string, data: Partial<CreateScheduleRequest>): Promise<ApiResponse<ClassSchedule>> => {
//     const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.UPDATE, { id })
//     return apiClient.put(url, data)
//   },

//   // Delete schedule
//   delete: async (id: string): Promise<ApiResponse> => {
//     const url = buildUrl(API_ENDPOINTS.CLASS_SCHEDULE.DELETE, { id })
//     return apiClient.delete(url)
//   },
// }