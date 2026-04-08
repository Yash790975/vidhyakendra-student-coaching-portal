import { apiClient, ApiResponse } from './client'
import { API_ENDPOINTS } from './config'

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse { 
  token: string
  is_first_login: boolean
  studentAuth: {
    _id: string
    student_id: {
      _id: string
      institute_id: string
      student_code: string
      student_type: string
      full_name: string
      gender: string
      date_of_birth: string
      blood_group: string
      status: string
      archived_at: string | null
      createdAt: string
      updatedAt: string
      __v: number
    }
    username: string
    is_first_login: boolean
    last_login_at: string
    status: string
    created_at: string
    updated_at: string
    __v: number
  }
}

export interface RequestOTPRequest {
  username: string
}

export interface VerifyOTPRequest {
  username: string
  otp: string
}

export interface ChangePasswordRequest {
  username: string
  old_password: string
  new_password: string
}

export interface ResetPasswordRequest {
  username: string
  otp: string
  new_password: string
}

export const authApi = {
  // Login - Verify credentials
  login: async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    return apiClient.post(API_ENDPOINTS.AUTH.LOGIN, data)
  },

  // Logout
  logout: async (): Promise<ApiResponse> => {
    const response: ApiResponse = {
      success: true,
      message: 'Logged out successfully',
    }
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('student_user')
      localStorage.removeItem('is_first_login')
    }
    
    return response
  },

  // Request OTP for password reset
  requestOTP: async (data: RequestOTPRequest): Promise<ApiResponse> => {
    return apiClient.post(API_ENDPOINTS.AUTH.REQUEST_OTP, data)
  },

  // Verify OTP
  verifyOTP: async (data: VerifyOTPRequest): Promise<ApiResponse> => {
    return apiClient.post(API_ENDPOINTS.AUTH.VERIFY_OTP, data)
  },

  // Change Password (when user knows old password)
  changePassword: async (data: ChangePasswordRequest): Promise<ApiResponse> => {
    return apiClient.post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, data)
  },

  // Reset Password (with OTP - forgot password flow)
  resetPassword: async (data: ResetPasswordRequest): Promise<ApiResponse> => {
    return apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, data)
  },
}












































// import { apiClient, ApiResponse } from './client'
// import { API_ENDPOINTS } from './config'

// export interface LoginRequest {
//   email: string
//   password: string
//   role: 'student' | 'teacher' | 'admin' | 'super_admin'
// }

// export interface LoginResponse {
//   token: string
//   refreshToken: string
//   user: {
//     id: string
//     email: string
//     name: string
//     role: string
//     institute_id?: string
//   }
// }

// export interface ForgotPasswordRequest {
//   email: string
// }

// export interface ResetPasswordRequest {
//   token: string
//   password: string
//   confirmPassword: string
// }

// export interface VerifyOTPRequest {
//   email: string
//   otp: string
// }

// export const authApi = {
//   // Login
//   login: async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
//     return apiClient.post(API_ENDPOINTS.AUTH.LOGIN, data)
//   },

//   // Logout
//   logout: async (): Promise<ApiResponse> => {
//     const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT)
//     if (response.success) {
//       localStorage.removeItem('auth_token')
//       localStorage.removeItem('refresh_token') 
//     }
//     return response
//   },

//   // Refresh Token
//   refreshToken: async (refreshToken: string): Promise<ApiResponse<{ token: string }>> => {
//     return apiClient.post(API_ENDPOINTS.AUTH.REFRESH_TOKEN, { refreshToken })
//   },

//   // Forgot Password
//   forgotPassword: async (data: ForgotPasswordRequest): Promise<ApiResponse> => {
//     return apiClient.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, data)
//   },

//   // Reset Password
//   resetPassword: async (data: ResetPasswordRequest): Promise<ApiResponse> => {
//     return apiClient.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, data)
//   },

//   // Verify OTP
//   verifyOTP: async (data: VerifyOTPRequest): Promise<ApiResponse> => {
//     return apiClient.post(API_ENDPOINTS.AUTH.VERIFY_OTP, data)
//   },
// }
