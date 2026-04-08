'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authApi, LoginResponse } from '@/lib/api/auth'
 
interface User {
  // Auth record fields 
  id: string              // studentAuth._id
  studentId: string       // student_id._id
  username: string        // student_id.student_code (used as username)
  name: string            // student_id.full_name
  email: string           // not in response, kept for compatibility

  // Student personal
  studentCode: string     // student_id.student_code
  studentType: string     // student_id.student_type  e.g. "coaching"
  gender: string          // student_id.gender
  dateOfBirth: string     // student_id.date_of_birth
  bloodGroup: string      // student_id.blood_group
  status: string          // student_id.status
  mappingType: string     // student_id.mapping_type

  // Class / Section / Batch
  classId: string         // student_id.class_id._id
  className: string       // student_id.class_id.class_name
  classLevel: string      // student_id.class_id.class_level
  classType: string       // student_id.class_id.class_type
  sectionId: string       // student_id.section_id._id
  sectionName: string     // student_id.section_id.section_name
  batchId: string | null  // student_id.batch_id._id
  batchName: string       // student_id.batch_id.batch_name
  academicYear: string    // student_id.academic_year
  rollNumber: string      // student_id.roll_number

  // Institute
  instituteId: string     // student_id.institute_id._id
  instituteName: string   // student_id.institute_id.institute_name
  instituteCode: string   // student_id.institute_id.institute_code
  instituteType: string   // student_id.institute_id.institute_type

  // Auth meta
  isFirstLogin: boolean   // studentAuth.is_first_login
  lastLoginAt: string     // studentAuth.last_login_at
  authStatus: string      // studentAuth.status
  createdAt: string       // studentAuth.created_at

  // Legacy / optional
  grade?: string
  profileImage?: string
}

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string; isFirstLogin?: boolean }>
  logout: () => void
  isLoading: boolean
  updateUserAfterPasswordChange: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('student_user')
    const token = localStorage.getItem('auth_token')
    if (storedUser && token) {
      try {
        setUser(JSON.parse(storedUser))
      } catch {
        localStorage.removeItem('student_user')
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (
    username: string,
    password: string
  ): Promise<{ success: boolean; error?: string; isFirstLogin?: boolean }> => {
    try {
      const response = await authApi.login({ username, password })

      console.log('Login response:', response)

      if (response.success && response.data) {
        const loginData = response.data

        console.log('Login data:', loginData)

        if (!loginData.token) {
          return { success: false, error: 'Invalid response from server: missing token' }
        }

        // API returns studentAuth directly (not as array)
        const rawResult = loginData.result || loginData.studentAuth
        const studentAuthData = Array.isArray(rawResult) ? rawResult[0] : rawResult

        if (!studentAuthData || !studentAuthData.student_id) {
          console.error('Missing student data in response', studentAuthData)
          return { success: false, error: 'Invalid response from server: missing student data' }
        }

        const s     = studentAuthData.student_id  // shorthand
        const inst  = s.institute_id || {}
        const cls   = s.class_id     || {}
        const sec   = s.section_id   || {}
        const batch = s.batch_id     || {}        // ✅ batch object

        // Persist token + raw response
        localStorage.setItem('auth_token', loginData.token)
        localStorage.setItem('is_first_login', String(studentAuthData.is_first_login ?? false))
        localStorage.setItem('login_response', JSON.stringify(loginData))

        // Build full User object
        const userObj: User = {
          // Auth record
          id:           studentAuthData._id             ?? '',
          studentId:    s._id                           ?? '',
          username:     studentAuthData.username         ?? s.student_code ?? '',
          name:         s.full_name                     ?? 'Student',
          email:        '',   // not in response

          // Student personal
          studentCode:  s.student_code                  ?? '',
          studentType:  s.student_type                  ?? '',
          gender:       s.gender                        ?? '',
          dateOfBirth:  s.date_of_birth                 ?? '',
          bloodGroup:   s.blood_group                   ?? '',
          status:       s.status                        ?? 'active',
          mappingType:  s.mapping_type                  ?? '',

          // Class / Section / Batch
          classId:      cls._id                         ?? '',
          className:    cls.class_name                  ?? '',
          classLevel:   cls.class_level                 ?? '',
          classType:    cls.class_type                  ?? '',
          sectionId:    sec._id                         ?? '',
          sectionName:  sec.section_name                ?? '',
          batchId:      batch._id                       ?? null,  // ✅ correctly extracts _id
          batchName:    batch.batch_name                ?? '',    // ✅ correctly extracts batch_name
          academicYear: s.academic_year || (cls.academic_year   ?? ''),
          rollNumber:   s.roll_number                   ?? '',

          // Institute
          instituteId:   inst._id                      ?? '',
          instituteName: inst.institute_name            ?? '',
          instituteCode: inst.institute_code            ?? '',
          instituteType: inst.institute_type            ?? '',

          // Auth meta
          isFirstLogin:  studentAuthData.is_first_login ?? false,
          lastLoginAt:   studentAuthData.last_login_at  ?? '',
          authStatus:    studentAuthData.status          ?? 'active',
          createdAt:     studentAuthData.created_at      ?? '',

          // Legacy
          grade:         cls.class_name,
          profileImage:  undefined,
        }

        // Only allow coaching or both student types
        const allowedTypes = ['coaching', 'both']
        if (!allowedTypes.includes(userObj.studentType)) {
          return { success: false, error: 'Access denied. This portal is only for coaching students.' }
        }

        setUser(userObj)
        localStorage.setItem('student_user', JSON.stringify(userObj))

        console.log('User object created:', userObj)

        return { success: true, isFirstLogin: studentAuthData.is_first_login ?? false }
      }

      return {
        success: false,
        error: response.error || response.message || 'Login failed',
      }
    } catch (error: any) {
      console.error('Login error:', error)
      return { success: false, error: error.message || 'An error occurred during login' }
    }
  }

  const updateUserAfterPasswordChange = () => {
    if (user) {
      const updated = { ...user, isFirstLogin: false }
      setUser(updated)
      localStorage.setItem('student_user', JSON.stringify(updated))
      localStorage.setItem('is_first_login', 'false')
    }
  }

  const logout = () => {
    authApi.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, updateUserAfterPasswordChange }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return context
}
























































































































// 'use client'

// import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
// import { authApi, LoginResponse } from '@/lib/api/auth'

// interface User {
//   id: string
//   name: string
//   email: string 
//   studentId: string
//   username: string
//   grade?: string
//   profileImage?: string
//   isFirstLogin: boolean
//   // New fields from updated response
//   classId?: string
//   className?: string
//   sectionId?: string
//   sectionName?: string
//   academicYear?: string
//   rollNumber?: string
// }

// interface AuthContextType {
//   user: User | null
//   login: (username: string, password: string) => Promise<{ success: boolean; error?: string; isFirstLogin?: boolean }>
//   logout: () => void
//   isLoading: boolean
//   updateUserAfterPasswordChange: () => void
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined)

// export function AuthProvider({ children }: { children: ReactNode }) {
//   const [user, setUser] = useState<User | null>(null)
//   const [isLoading, setIsLoading] = useState(true)

//   useEffect(() => {
//     // Check if user is already logged in
//     const storedUser = localStorage.getItem('student_user')
//     const token = localStorage.getItem('auth_token')
    
//     if (storedUser && token) {
//       setUser(JSON.parse(storedUser))
//     }
//     setIsLoading(false)
//   }, [])

//   const login = async (username: string, password: string): Promise<{ success: boolean; error?: string; isFirstLogin?: boolean }> => {
//     try {
//       const response = await authApi.login({ username, password })
      
//       console.log('Login response:', response) // Debug log
      
//       if (response.success && response.data) {
//         const loginData = response.data
        
//         console.log('Login data:', loginData) // Debug log
        
//         // Validate required fields
//         if (!loginData.token) {
//           console.error('Missing token in response')
//           return { 
//             success: false, 
//             error: 'Invalid response from server: missing token' 
//           }
//         } 
        
//         // For the new response structure, check for result instead of studentAuth
//         const studentAuthData = loginData.result || loginData.studentAuth
        
//         if (!studentAuthData || !studentAuthData.student_id) {
//           console.error('Missing student data in response')
//           return { 
//             success: false, 
//             error: 'Invalid response from server: missing student data' 
//           }
//         }
        
//         const student = studentAuthData.student_id
        
//         // Store token
//         localStorage.setItem('auth_token', loginData.token)
//         localStorage.setItem('is_first_login', String(studentAuthData.is_first_login || false))
        
//         // IMPORTANT: Store complete login response for class schedule access
//         localStorage.setItem('login_response', JSON.stringify(loginData))
        
//         // Create user object from actual response structure with class and section info
//         const userObj: User = {
//           id: student._id,
//           name: student.full_name || 'Student',
//           email: '', // Not provided in response
//           studentId: student._id,
//           username: student.student_code,
//           grade: student.class_id?.class_name || '',
//           isFirstLogin: studentAuthData.is_first_login || false,
//           profileImage: undefined,
//           // New fields from updated response
//           classId: student.class_id?._id,
//           className: student.class_id?.class_name,
//           sectionId: student.section_id?._id,
//           sectionName: student.section_id?.section_name,
//           academicYear: student.academic_year || student.class_id?.academic_year,
//           rollNumber: student.roll_number,
//         }
        
//         setUser(userObj)
//         localStorage.setItem('student_user', JSON.stringify(userObj))
        
//         console.log('User object created:', userObj) // Debug log
        
//         return { 
//           success: true, 
//           isFirstLogin: studentAuthData.is_first_login || false
//         }
//       } else {
//         return { 
//           success: false, 
//           error: response.error || response.message || 'Login failed' 
//         }
//       }
//     } catch (error: any) {
//       console.error('Login error:', error)
//       return { 
//         success: false, 
//         error: error.message || 'An error occurred during login' 
//       }
//     }
//   }

//   const updateUserAfterPasswordChange = () => {
//     if (user) {
//       const updatedUser = { ...user, isFirstLogin: false }
//       setUser(updatedUser)
//       localStorage.setItem('student_user', JSON.stringify(updatedUser))
//       localStorage.setItem('is_first_login', 'false')
//     }
//   }

//   const logout = () => {
//     authApi.logout()
//     setUser(null)
//   }

//   return (
//     <AuthContext.Provider value={{ user, login, logout, isLoading, updateUserAfterPasswordChange }}>
//       {children}
//     </AuthContext.Provider>
//   )
// }

// export function useAuth() {   
//   const context = useContext(AuthContext)
//   if (context === undefined) {
//     throw new Error('useAuth must be used within an AuthProvider')
//   }
//   return context
// }




























































































// 'use client'

// import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

// interface User {
//   id: string
//   name: string
//   email: string 
//   studentId: string
//   grade: string
//   profileImage?: string
// }

// interface AuthContextType {
//   user: User | null
//   login: (email: string, password: string) => Promise<boolean>
//   logout: () => void
//   isLoading: boolean
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined)

// export function AuthProvider({ children }: { children: ReactNode }) {
//   const [user, setUser] = useState<User | null>(null)
//   const [isLoading, setIsLoading] = useState(true)

//   useEffect(() => {
//     const storedUser = localStorage.getItem('student-user')
//     if (storedUser) {
//       setUser(JSON.parse(storedUser))
//     }
//     setIsLoading(false)
//   }, [])

//   const login = async (email: string, password: string): Promise<boolean> => {
//     // Mock authentication - in a real app, this would call an API
//     if (email && password) {
//       const mockUser: User = {
//         id: '1',
//         name: 'Alex Johnson',
//         email: email,
//         studentId: 'STU2024001',
//         grade: 'Grade 10',
//         profileImage: undefined,
//       }
//       setUser(mockUser)
//       localStorage.setItem('student-user', JSON.stringify(mockUser))
//       return true
//     }
//     return false
//   }

//   const logout = () => {
//     setUser(null)
//     localStorage.removeItem('student-user')
//   }

//   return (
//     <AuthContext.Provider value={{ user, login, logout, isLoading }}>
//       {children}
//     </AuthContext.Provider>
//   )
// }

// export function useAuth() {
//   const context = useContext(AuthContext)
//   if (context === undefined) {
//     throw new Error('useAuth must be used within an AuthProvider')
//   }
//   return context
// }
