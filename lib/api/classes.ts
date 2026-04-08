import { apiClient, ApiResponse } from './client'
import { API_ENDPOINTS, buildUrl } from './config'

export interface Class {
  id: string
  name: string
  grade: number
  section?: string
  class_teacher_id?: string
  class_teacher_name?: string
  total_students: number
  subjects: string[]
  academic_year: string
} 

export interface Timetable {
  id: string
  class_id: string
  day: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday'
  periods: Array<{
    period_number: number
    subject: string
    teacher: string
    start_time: string
    end_time: string
    room: string
  }>
}

export interface CreateClassRequest {
  name: string
  grade: number
  section?: string
  class_teacher_id?: string
  academic_year: string
}

export const classesApi = {
  // Get all classes
  getAll: async (params?: { academic_year?: string, grade?: number }): Promise<ApiResponse<Class[]>> => {
    return apiClient.get(API_ENDPOINTS.CLASSES.LIST, params)
  },

  // Get class by ID
  getById: async (id: string): Promise<ApiResponse<Class>> => {
    const url = buildUrl(API_ENDPOINTS.CLASSES.DETAIL, { id })
    return apiClient.get(url)
  },

  // Create class
  create: async (data: CreateClassRequest): Promise<ApiResponse<Class>> => {
    return apiClient.post(API_ENDPOINTS.CLASSES.CREATE, data)
  },

  // Update class
  update: async (id: string, data: Partial<CreateClassRequest>): Promise<ApiResponse<Class>> => {
    const url = buildUrl(API_ENDPOINTS.CLASSES.UPDATE, { id })
    return apiClient.put(url, data)
  },

  // Delete class
  delete: async (id: string): Promise<ApiResponse> => {
    const url = buildUrl(API_ENDPOINTS.CLASSES.DELETE, { id })
    return apiClient.delete(url)
  },

  // Get class timetable
  getTimetable: async (id: string): Promise<ApiResponse<Timetable[]>> => {
    const url = buildUrl(API_ENDPOINTS.CLASSES.TIMETABLE, { id })
    return apiClient.get(url)
  },

  // Get class students
  getStudents: async (id: string, params?: { page?: number, limit?: number }): Promise<ApiResponse<any[]>> => {
    const url = buildUrl(API_ENDPOINTS.CLASSES.STUDENTS, { id })
    return apiClient.get(url, params)
  },
}
