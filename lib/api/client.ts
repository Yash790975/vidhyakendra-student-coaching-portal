import { API_CONFIG } from './config'

export interface BackendResponse<T = any> {
  success: boolean
  isException: boolean
  statusCode: number
  result: T 
  message: string
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
  errors?: Record<string, string[]>
}

class ApiClient {
  private baseURL: string
  private timeout: number
  private defaultHeaders: HeadersInit
  private headers: HeadersInit

  constructor() {
    this.baseURL = API_CONFIG.BASE_URL
    this.timeout = API_CONFIG.TIMEOUT
    this.defaultHeaders = API_CONFIG.HEADERS
    this.headers = API_CONFIG.HEADERS
  }

  private getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token')
    }
    return null
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      // Get auth token if exists
      const token = this.getAuthToken()
      
      const headers: HeadersInit = {
        ...this.defaultHeaders,
        ...options.headers,
      }

      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      // Parse backend response
      const backendResponse: BackendResponse<T> = await response.json()

      // Handle backend response format
      if (backendResponse.success) {
        return {
          success: true,
          data: backendResponse.result,
          message: backendResponse.message,
        }
      } else {
        return {
          success: false,
          error: backendResponse.message || 'An error occurred',
          message: backendResponse.message,
          errors: (backendResponse as any).errors, // Support validation errors if present
        }
      }
    } catch (error: any) {
      clearTimeout(timeoutId)
      
      if (error.name === 'AbortError') {
        return {
          success: false,
          error: 'Request timeout',
        }
      }

      console.error('[API Error]', error)
      return {
        success: false,
        error: error.message || 'Network error occurred',
      }
    }
  }

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    const queryString = params 
      ? '?' + new URLSearchParams(params).toString() 
      : ''
    return this.request<T>(`${endpoint}${queryString}`, {
      method: 'GET',
    })
  }

  async post<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  async put<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
    })
  }

  async patch<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    })
  }

  async upload<T>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
    const token = this.getAuthToken()
    
    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      })

      const backendResponse: BackendResponse<T> = await response.json()

      if (backendResponse.success) {
        return {
          success: true,
          data: backendResponse.result,
          message: backendResponse.message,
        }
      } else {
        return {
          success: false,
          error: backendResponse.message || 'Upload failed',
          message: backendResponse.message,
        }
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Upload error',
      }
    }
  }
}

export const apiClient = new ApiClient()



























































// import { API_CONFIG } from './config'

// export interface ApiResponse<T = any> {
//   success: boolean
//   data?: T
//   message?: string
//   error?: string
//   errors?: Record<string, string[]>
// }

// class ApiClient {
//   private baseURL: string
//   private headers: HeadersInit 

//   constructor() {
//     this.baseURL = API_CONFIG.BASE_URL
//     this.headers = API_CONFIG.HEADERS
//   }

//   private getAuthToken(): string | null {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('auth_token')
//     }
//     return null
//   }

//   private async request<T>(
//     endpoint: string,
//     options: RequestInit = {}
//   ): Promise<ApiResponse<T>> {
//     const token = this.getAuthToken()
    
//     const config: RequestInit = {
//       ...options,
//       headers: {
//         ...this.headers,
//         ...options.headers,
//         ...(token ? { Authorization: `Bearer ${token}` } : {}),
//       },
//     }

//     try {
//       const response = await fetch(`${this.baseURL}${endpoint}`, config)
//       const data = await response.json()

//       if (!response.ok) {
//         return {
//           success: false,
//           error: data.message || 'An error occurred',
//           errors: data.errors,
//         }
//       }

//       return {
//         success: true,
//         data: data.data || data,
//         message: data.message,
//       }
//     } catch (error) {
//       console.error('[API Error]', error)
//       return {
//         success: false,
//         error: error instanceof Error ? error.message : 'Network error',
//       }
//     }
//   }

//   async get<T>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
//     const queryString = params 
//       ? '?' + new URLSearchParams(params).toString() 
//       : ''
//     return this.request<T>(`${endpoint}${queryString}`, {
//       method: 'GET',
//     })
//   }

//   async post<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
//     return this.request<T>(endpoint, {
//       method: 'POST',
//       body: JSON.stringify(body),
//     })
//   }

//   async put<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
//     return this.request<T>(endpoint, {
//       method: 'PUT',
//       body: JSON.stringify(body),
//     })
//   }

//   async patch<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
//     return this.request<T>(endpoint, {
//       method: 'PATCH',
//       body: JSON.stringify(body),
//     })
//   }

//   async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
//     return this.request<T>(endpoint, {
//       method: 'DELETE',
//     })
//   }

//   async upload<T>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
//     const token = this.getAuthToken()
    
//     try {
//       const response = await fetch(`${this.baseURL}${endpoint}`, {
//         method: 'POST',
//         headers: {
//           ...(token ? { Authorization: `Bearer ${token}` } : {}),
//         },
//         body: formData,
//       })

//       const data = await response.json()

//       if (!response.ok) {
//         return {
//           success: false,
//           error: data.message || 'Upload failed',
//         }
//       }

//       return {
//         success: true,
//         data: data.data || data,
//         message: data.message,
//       }
//     } catch (error) {
//       return {
//         success: false,
//         error: error instanceof Error ? error.message : 'Upload error',
//       }
//     }
//   }
// }

// export const apiClient = new ApiClient()
