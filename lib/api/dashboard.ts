import { apiClient, ApiResponse } from './client'
import { API_ENDPOINTS } from './config'

export interface DashboardOverview {
  student: {
    name: string
    class: string
    section: string
    roll_number: string
    profile_image?: string
  }
  stats: {
    attendance_percentage: number
    pending_homework: number
    upcoming_exams: number
    overall_grade: string
    overdue_fees: number
  }
  recent_homework: Array<{
    id: string
    title: string
    subject: string
    due_date: string
    status: string
  }>
  today_classes: Array<{
    id: string
    subject: string
    teacher: string
    time: string
    room: string
  }>
  upcoming_exams: Array<{
    id: string
    title: string
    subject: string
    date: string
    time: string
  }>
  recent_notices: Array<{
    id: string
    title: string
    date: string
    priority: string
  }>
}

export interface DashboardStats {
  total_students?: number
  total_teachers?: number
  total_classes?: number
  active_subscriptions?: number
  monthly_revenue?: number
  pending_fees?: number
  attendance_today?: number
  exams_this_week?: number
}    

export const dashboardApi = {
  // Get dashboard overview (for students)
  getOverview: async (): Promise<ApiResponse<DashboardOverview>> => {
    return apiClient.get(API_ENDPOINTS.DASHBOARD.OVERVIEW) 
  },

  // Get dashboard stats (for admin/teachers)
  getStats: async (params?: { date?: string, class_id?: string }): Promise<ApiResponse<DashboardStats>> => {
    return apiClient.get(API_ENDPOINTS.DASHBOARD.STATS, params)  
  },
}
