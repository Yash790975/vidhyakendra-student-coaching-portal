import { API_CONFIG } from './config'

// ─── Helper ────────────────────────────────────────────────────────────────
function buildUrl(path: string, params: Record<string, string> = {}): string {
  let url = `${API_CONFIG.BASE_URL}${path}`
  Object.keys(params).forEach((key) => {
    url = url.replace(`:${key}`, params[key])
  })
  return url
}

async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const token = localStorage.getItem('auth_token')
  const url = buildUrl(path, params)

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`)
  const json = await res.json()
  if (!json.success) throw new Error(json.message || 'Request failed')
  return json.result
}

// ─── Types ──────────────────────────────────────────────────────────────────

export interface StudentMaster {
  _id: string
  student_code: string
  student_type: string
  full_name: string
  gender: string
  date_of_birth: string
  blood_group?: string
  status: string
  archived_at: string | null
  createdAt: string
  updatedAt: string
  institute_id?: { _id: string; institute_code: string; institute_name: string }
  class_id?: { _id: string; class_name: string; class_type: string; class_level: string; academic_year: string; status: string }
  section_id?: { _id: string; section_name: string; status: string }
  batch_id?: string | null
  academic_year?: string
  roll_number?: string
  mapping_type?: string
}

export interface StudentContact {
  _id: string
  contact_type: string
  mobile: string
  email?: string
  alternate_mobile?: string
  email_verified: boolean
  mobile_verified: boolean
  is_primary: boolean
}

export interface StudentAddress {
  _id: string
  address_type: string
  address: string
  city: string
  state: string
  pincode: string
}

export interface StudentGuardian {
  _id: string
  name: string
  relation: string
  mobile: string
  email?: string
  occupation?: string
  is_primary: boolean
}

export interface StudentIdentityDoc {
  _id: string
  document_type: string
  file_url: string
  verification_status: 'pending' | 'approved' | 'rejected'
  remarks?: string | null
  verified_by?: { _id: string; name: string; email: string }
}

export interface StudentAcademicDoc {
  _id: string
  document_type: string
  academic_year?: string
  previous_school_name?: string
  previous_board?: string
  class_completed?: string
  file_url: string
  verification_status: 'pending' | 'approved' | 'rejected'
  remarks?: string | null
  verified_by?: { _id: string; name: string; email: string }
}

export interface StudentAcademicMapping {
  _id: string
  class_id?: { _id: string; class_name: string; class_type: string; academic_year: string }
  section_id?: { _id: string; section_name: string }
  batch_id?: string | null
  mapping_type: string
  academic_year: string
  roll_number?: string | null
  joined_at: string
  left_at?: string | null
  status: string
}

export interface StudentAuthInfo {
  _id: string
  username: string
  is_first_login: boolean
  last_login_at?: string
  status: string
  created_at: string
  updated_at: string
}

export interface ClassTeacher {
  _id: string
  teacher_code: string
  full_name: string
  email?: string
  mobile?: string
  // From class_teacher assignment
  role?: string
  academic_year?: string
  assigned_from?: string
  status?: string
  // Section the teacher is assigned to
  section_name?: string
  class_name?: string
}

// Raw shape returned by GET /students/:studentId/class-teacher
interface ClassTeacherApiResult {
  student: {
    _id: string
    student_code: string
    full_name: string
    student_type: string
  }
  enrollment: {
    class: { _id: string; class_name: string; class_type: string; class_level: string; academic_year: string }
    section: { _id: string; section_name: string }
    academic_year: string
    roll_number: string
    mapping_type: string
  }
  class_teacher: {
    assignment_id: string
    teacher: { _id: string; teacher_code: string; full_name: string; email?: string; mobile?: string }
    class: { _id: string; class_name: string; class_type: string; class_level: string; academic_year: string }
    section: { _id: string; section_name: string }
    role: string
    academic_year: string
    assigned_from: string
    assigned_to: string | null
    status: string
  } | null
}

export interface StudentDetailsData {
  student: StudentMaster
  auth: StudentAuthInfo | null
  contacts: StudentContact[]
  addresses: StudentAddress[]
  guardians: StudentGuardian[]
  identityDocs: StudentIdentityDoc[]
  academicDocs: StudentAcademicDoc[]
  academicMapping: StudentAcademicMapping | null
  classTeacher: ClassTeacher | null
}

// ─── API Calls ──────────────────────────────────────────────────────────────

export async function fetchStudentById(studentId: string): Promise<StudentMaster> {
  return get<StudentMaster>(`/students/${studentId}`)
}

export async function fetchStudentAuth(studentId: string): Promise<StudentAuthInfo> {
  return get<StudentAuthInfo>(`/student-auth/get-by-student/${studentId}`)
}

export async function fetchStudentContacts(studentId: string): Promise<StudentContact[]> {
  const result = await get<StudentContact[] | { contacts?: StudentContact[] }>(
    `/student-contact-information/contacts/${studentId}`
  )
  return Array.isArray(result) ? result : (result as any).contacts ?? []
}

export async function fetchStudentAddresses(studentId: string): Promise<StudentAddress[]> {
  const result = await get<StudentAddress[]>(`/student-addresses/student/${studentId}`)
  return Array.isArray(result) ? result : []
}

export async function fetchStudentGuardians(studentId: string): Promise<StudentGuardian[]> {
  const result = await get<StudentGuardian[]>(`/student-guardians/student/${studentId}`)
  return Array.isArray(result) ? result : []
}

export async function fetchStudentIdentityDocs(studentId: string): Promise<StudentIdentityDoc[]> {
  const result = await get<StudentIdentityDoc[]>(
    `/student-identity-documents/identity-document/student/${studentId}`
  )
  return Array.isArray(result) ? result : []
}

export async function fetchStudentAcademicDocs(studentId: string): Promise<StudentAcademicDoc[]> {
  const result = await get<StudentAcademicDoc[]>(
    `/student-academic-documents/academic-document/student/${studentId}`
  )
  return Array.isArray(result) ? result : []
}

export async function fetchStudentActiveMapping(studentId: string): Promise<StudentAcademicMapping | null> {
  try {
    const result = await get<StudentAcademicMapping[]>(
      `/student-academic-mapping/student/${studentId}/active`
    )
    return Array.isArray(result) && result.length > 0 ? result[0] : null
  } catch {
    return null
  }
}

export async function fetchClassTeacher(
  studentId: string,
  academicYear?: string
): Promise<ClassTeacher | null> {
  try {
    const qs = academicYear ? `?academic_year=${encodeURIComponent(academicYear)}` : ''
    // GET /students/:studentId/class-teacher?academic_year=2025-26
    // result = { student, enrollment, class_teacher: { teacher: {...}, ... } }
    const raw = await get<ClassTeacherApiResult>(
      `/students/${studentId}/class-teacher${qs}`
    )

    if (!raw?.class_teacher?.teacher) return null

    const { teacher, role, academic_year, assigned_from, status, section, class: cls } =
      raw.class_teacher

    return {
      _id: teacher._id,
      teacher_code: teacher.teacher_code,
      full_name: teacher.full_name,
      email: teacher.email,
      mobile: teacher.mobile,
      role,
      academic_year,
      assigned_from,
      status,
      section_name: section?.section_name,
      class_name: cls?.class_name,
    }
  } catch {
    return null
  }
}

// ─── Aggregate loader ────────────────────────────────────────────────────────

export async function fetchAllStudentDetails(studentId: string): Promise<StudentDetailsData> {
  const [student, auth, contacts, addresses, guardians, identityDocs, academicDocs, academicMapping] =
    await Promise.allSettled([
      fetchStudentById(studentId),
      fetchStudentAuth(studentId),
      fetchStudentContacts(studentId),
      fetchStudentAddresses(studentId),
      fetchStudentGuardians(studentId),
      fetchStudentIdentityDocs(studentId),
      fetchStudentAcademicDocs(studentId),
      fetchStudentActiveMapping(studentId),
    ])

  const resolvedStudent =
    student.status === 'fulfilled' ? student.value : null

  if (!resolvedStudent) throw new Error('Could not load student details.')

  const resolvedMapping =
    academicMapping.status === 'fulfilled' ? academicMapping.value : null

  const academicYear =
    resolvedMapping?.academic_year ?? resolvedStudent.academic_year

  const classTeacherResult = await fetchClassTeacher(studentId, academicYear)

  return {
    student: resolvedStudent,
    auth: auth.status === 'fulfilled' ? auth.value : null,
    contacts: contacts.status === 'fulfilled' ? contacts.value : [],
    addresses: addresses.status === 'fulfilled' ? addresses.value : [],
    guardians: guardians.status === 'fulfilled' ? guardians.value : [],
    identityDocs: identityDocs.status === 'fulfilled' ? identityDocs.value : [],
    academicDocs: academicDocs.status === 'fulfilled' ? academicDocs.value : [],
    academicMapping: resolvedMapping,
    classTeacher: classTeacherResult,
  }
}



// ─── Combined Students API ─────────────────────────────────────

export const studentsApi = {
  fetchStudentById,
  fetchStudentAuth,
  fetchStudentContacts,
  fetchStudentAddresses,
  fetchStudentGuardians,
  fetchStudentIdentityDocs,
  fetchStudentAcademicDocs,
  fetchStudentActiveMapping,
  fetchClassTeacher,
  fetchAllStudentDetails,
}



















































































// import { apiClient } from './client'
// import { API_CONFIG } from './config'

// // ─── Helper ────────────────────────────────────────────────────────────────
// function buildUrl(path: string, params: Record<string, string> = {}): string {
//   let url = `${API_CONFIG.BASE_URL}${path}`
//   Object.keys(params).forEach((key) => {
//     url = url.replace(`:${key}`, params[key])
//   })
//   return url
// }

// async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
//   const token = localStorage.getItem('auth_token')
//   const url = buildUrl(path, params)

//   const res = await fetch(url, {
//     headers: {
//       'Content-Type': 'application/json',
//       Accept: 'application/json',
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//     },
//   })

//   if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`)
//   const json = await res.json()
//   if (!json.success) throw new Error(json.message || 'Request failed')
//   return json.result
// }

// // ─── Types ──────────────────────────────────────────────────────────────────

// export interface StudentMaster {
//   _id: string
//   student_code: string
//   student_type: string
//   full_name: string
//   gender: string
//   date_of_birth: string
//   blood_group?: string
//   status: string
//   archived_at: string | null
//   createdAt: string
//   updatedAt: string
//   institute_id?: { _id: string; institute_code: string; institute_name: string }
//   class_id?: { _id: string; class_name: string; class_type: string; class_level: string; academic_year: string; status: string }
//   section_id?: { _id: string; section_name: string; status: string }
//   batch_id?: string | null
//   academic_year?: string
//   roll_number?: string
//   mapping_type?: string
// }

// export interface StudentContact {
//   _id: string
//   contact_type: string
//   mobile: string
//   email?: string
//   alternate_mobile?: string
//   email_verified: boolean
//   mobile_verified: boolean
//   is_primary: boolean
// }

// export interface StudentAddress {
//   _id: string
//   address_type: string
//   address: string
//   city: string
//   state: string
//   pincode: string
// }

// export interface StudentGuardian {
//   _id: string
//   name: string
//   relation: string
//   mobile: string
//   email?: string
//   occupation?: string
//   is_primary: boolean
// }

// export interface StudentIdentityDoc {
//   _id: string
//   document_type: string
//   file_url: string
//   verification_status: 'pending' | 'approved' | 'rejected'
//   remarks?: string | null
//   verified_by?: { _id: string; name: string; email: string }
// }

// export interface StudentAcademicDoc {
//   _id: string
//   document_type: string
//   academic_year?: string
//   previous_school_name?: string
//   previous_board?: string
//   class_completed?: string
//   file_url: string
//   verification_status: 'pending' | 'approved' | 'rejected'
//   remarks?: string | null
//   verified_by?: { _id: string; name: string; email: string }
// }

// export interface StudentAcademicMapping {
//   _id: string
//   class_id?: { _id: string; class_name: string; class_type: string; academic_year: string }
//   section_id?: { _id: string; section_name: string }
//   batch_id?: string | null
//   mapping_type: string
//   academic_year: string
//   roll_number?: string | null
//   joined_at: string
//   left_at?: string | null
//   status: string
// }

// export interface StudentAuthInfo {
//   _id: string
//   username: string
//   is_first_login: boolean
//   last_login_at?: string
//   status: string
//   created_at: string
//   updated_at: string
// }

// export interface ClassTeacher {
//   teacher_code: string
//   full_name: string
//   email?: string
//   mobile?: string
//   subject?: string
// }

// export interface StudentDetailsData {
//   student: StudentMaster
//   auth: StudentAuthInfo | null
//   contacts: StudentContact[]
//   addresses: StudentAddress[]
//   guardians: StudentGuardian[]
//   identityDocs: StudentIdentityDoc[]
//   academicDocs: StudentAcademicDoc[]
//   academicMapping: StudentAcademicMapping | null
//   classTeacher: ClassTeacher | null
// }

// // ─── API Calls ──────────────────────────────────────────────────────────────

// export async function fetchStudentById(studentId: string): Promise<StudentMaster> {
//   return get<StudentMaster>(`/students/${studentId}`)
// }

// export async function fetchStudentAuth(studentId: string): Promise<StudentAuthInfo> {
//   return get<StudentAuthInfo>(`/student-auth/get-by-student/${studentId}`)
// }

// export async function fetchStudentContacts(studentId: string): Promise<StudentContact[]> {
//   const result = await get<StudentContact[] | { contacts?: StudentContact[] }>(
//     `/student-contact-information/contacts/${studentId}`
//   )
//   return Array.isArray(result) ? result : (result as any).contacts ?? []
// }

// export async function fetchStudentAddresses(studentId: string): Promise<StudentAddress[]> {
//   const result = await get<StudentAddress[]>(`/student-addresses/student/${studentId}`)
//   return Array.isArray(result) ? result : []
// }

// export async function fetchStudentGuardians(studentId: string): Promise<StudentGuardian[]> {
//   const result = await get<StudentGuardian[]>(`/student-guardians/student/${studentId}`)
//   return Array.isArray(result) ? result : []
// }

// export async function fetchStudentIdentityDocs(studentId: string): Promise<StudentIdentityDoc[]> {
//   const result = await get<StudentIdentityDoc[]>(
//     `/student-identity-documents/identity-document/student/${studentId}`
//   )
//   return Array.isArray(result) ? result : []
// }

// export async function fetchStudentAcademicDocs(studentId: string): Promise<StudentAcademicDoc[]> {
//   const result = await get<StudentAcademicDoc[]>(
//     `/student-academic-documents/academic-document/student/${studentId}`
//   )
//   return Array.isArray(result) ? result : []
// }

// export async function fetchStudentActiveMapping(studentId: string): Promise<StudentAcademicMapping | null> {
//   try {
//     const result = await get<StudentAcademicMapping[]>(
//       `/student-academic-mapping/student/${studentId}/active`
//     )
//     return Array.isArray(result) && result.length > 0 ? result[0] : null
//   } catch {
//     return null
//   }
// }

// export async function fetchClassTeacher(
//   studentId: string,
//   academicYear?: string
// ): Promise<ClassTeacher | null> {
//   try {
//     const qs = academicYear ? `?academic_year=${encodeURIComponent(academicYear)}` : ''
//     const token = localStorage.getItem('auth_token')
//     const url = `${API_CONFIG.BASE_URL}/students/${studentId}/class-teacher${qs}`
//     const res = await fetch(url, {
//       headers: {
//         'Content-Type': 'application/json',
//         Accept: 'application/json',
//         ...(token ? { Authorization: `Bearer ${token}` } : {}),
//       },
//     })
//     if (!res.ok) return null
//     const json = await res.json()
//     return json.success ? (json.result ?? null) : null
//   } catch {
//     return null
//   }
// }

// // ─── Aggregate loader ────────────────────────────────────────────────────────

// export async function fetchAllStudentDetails(studentId: string): Promise<StudentDetailsData> {
//   const [student, auth, contacts, addresses, guardians, identityDocs, academicDocs, academicMapping] =
//     await Promise.allSettled([
//       fetchStudentById(studentId),
//       fetchStudentAuth(studentId),
//       fetchStudentContacts(studentId),
//       fetchStudentAddresses(studentId),
//       fetchStudentGuardians(studentId),
//       fetchStudentIdentityDocs(studentId),
//       fetchStudentAcademicDocs(studentId),
//       fetchStudentActiveMapping(studentId),
//     ])

//   const resolvedStudent =
//     student.status === 'fulfilled' ? student.value : null

//   if (!resolvedStudent) throw new Error('Could not load student details.')

//   const resolvedMapping =
//     academicMapping.status === 'fulfilled' ? academicMapping.value : null

//   const academicYear =
//     resolvedMapping?.academic_year ?? resolvedStudent.academic_year

//   const classTeacherResult = await fetchClassTeacher(studentId, academicYear)

//   return {
//     student: resolvedStudent,
//     auth: auth.status === 'fulfilled' ? auth.value : null,
//     contacts: contacts.status === 'fulfilled' ? contacts.value : [],
//     addresses: addresses.status === 'fulfilled' ? addresses.value : [],
//     guardians: guardians.status === 'fulfilled' ? guardians.value : [],
//     identityDocs: identityDocs.status === 'fulfilled' ? identityDocs.value : [],
//     academicDocs: academicDocs.status === 'fulfilled' ? academicDocs.value : [],
//     academicMapping: resolvedMapping,
//     classTeacher: classTeacherResult,
//   }
// }












































































































// import { apiClient, ApiResponse } from './client'
// import { API_ENDPOINTS, buildUrl } from './config'

// export interface Student {
//   id: string
//   admission_number: string
//   first_name: string
//   last_name: string
//   email: string
//   phone?: string
//   date_of_birth: string 
//   gender: 'male' | 'female' | 'other'
//   blood_group?: string
//   address: string
//   city: string
//   state: string
//   pincode: string
//   current_class: string
//   current_section: string
//   admission_date: string
//   status: 'active' | 'inactive' | 'graduated' | 'transferred'
//   profile_image?: string
//   parent_name?: string
//   parent_phone?: string
//   parent_email?: string
// }

// export interface CreateStudentRequest {
//   first_name: string
//   last_name: string
//   email: string
//   phone?: string
//   date_of_birth: string
//   gender: 'male' | 'female' | 'other'
//   blood_group?: string
//   address: string
//   city: string
//   state: string
//   pincode: string
//   class_id: string
//   section_id: string
//   admission_date: string
//   parent_name: string
//   parent_phone: string
//   parent_email: string
// }

// export interface UpdateStudentRequest extends Partial<CreateStudentRequest> {
//   status?: 'active' | 'inactive' | 'graduated' | 'transferred'
// }

// export interface StudentListParams {
//   page?: number
//   limit?: number
//   class_id?: string
//   section_id?: string
//   status?: string
//   search?: string
// }

// export interface PromoteStudentRequest {
//   new_class_id: string
//   new_section_id: string
//   academic_year: string
// }

// export const studentsApi = {
//   // Get all students
//   getAll: async (params?: StudentListParams): Promise<ApiResponse<{ students: Student[], total: number, page: number, limit: number }>> => {
//     return apiClient.get(API_ENDPOINTS.STUDENTS.LIST, params)
//   },

//   // Get student by ID
//   getById: async (id: string): Promise<ApiResponse<Student>> => {
//     const url = buildUrl(API_ENDPOINTS.STUDENTS.DETAIL, { id })
//     return apiClient.get(url)
//   },

//   // Get current student profile
//   getProfile: async (): Promise<ApiResponse<Student>> => {
//     return apiClient.get(API_ENDPOINTS.STUDENTS.PROFILE)
//   },

//   // Create student
//   create: async (data: CreateStudentRequest): Promise<ApiResponse<Student>> => {
//     return apiClient.post(API_ENDPOINTS.STUDENTS.CREATE, data)
//   },

//   // Update student
//   update: async (id: string, data: UpdateStudentRequest): Promise<ApiResponse<Student>> => {
//     const url = buildUrl(API_ENDPOINTS.STUDENTS.UPDATE, { id })
//     return apiClient.put(url, data)
//   },

//   // Delete student
//   delete: async (id: string): Promise<ApiResponse> => {
//     const url = buildUrl(API_ENDPOINTS.STUDENTS.DELETE, { id })
//     return apiClient.delete(url)
//   },
   
//   // Get academic history
//   getAcademicHistory: async (id: string): Promise<ApiResponse<any[]>> => {
//     const url = buildUrl(API_ENDPOINTS.STUDENTS.ACADEMIC_HISTORY, { id })
//     return apiClient.get(url)
//   },

//   // Promote student
//   promote: async (id: string, data: PromoteStudentRequest): Promise<ApiResponse> => {
//     const url = buildUrl(API_ENDPOINTS.STUDENTS.PROMOTION, { id })
//     return apiClient.post(url, data)
//   },
// }
