// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/sms',
  TIMEOUT: 30000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
}

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/student-auth/verify-login',
    REQUEST_OTP: '/student-auth/request-otp',
    VERIFY_OTP: '/student-auth/verify-otp',
    CHANGE_PASSWORD: '/student-auth/change-password',
    RESET_PASSWORD: '/student-auth/reset-password',
  },

  // Student Auth Management (for admin use)
  STUDENT_AUTH: {
    CREATE: '/student-auth/create',
    GET_ALL: '/student-auth/get-all',
    GET_BY_ID: '/student-auth/get/:id',
    GET_BY_STUDENT_ID: '/student-auth/get-by-student/:studentId',
    GET_BY_USERNAME: '/student-auth/get-by-username/:username',
    UPDATE: '/student-auth/update/:id',
    DELETE: '/student-auth/delete/:id',
  },

  // Classes
  CLASSES: {
    LIST: '/classes',
    DETAIL: '/classes/:id',
    CREATE: '/classes',
    UPDATE: '/classes/:id',
    DELETE: '/classes/:id',
    TIMETABLE: '/classes/:id/timetable',
    STUDENTS: '/classes/:id/students',
  },

  // Class Subject Schedule
  CLASS_SCHEDULE: {
    CREATE: '/class-subject-schedule',
    GET_ALL: '/class-subject-schedule',
    GET_BY_ID: '/class-subject-schedule/:id',
    GET_BY_CLASS: '/class-subject-schedule/class/:class_id',
    GET_BY_TEACHER: '/class-subject-schedule/teacher/:teacher_id',
    GET_BY_DAY: '/class-subject-schedule/class/:class_id/day/:day',
    UPDATE: '/class-subject-schedule/:id',
    DELETE: '/class-subject-schedule/:id',
  },

  // Student Attendance
  ATTENDANCE: {
    CREATE: '/student-attendance/attendance',
    BULK_CREATE: '/student-attendance/attendance/bulk',
    LIST: '/student-attendance/attendance',
    BY_ID: '/student-attendance/attendance/:id',
    BY_STUDENT: '/student-attendance/attendance/student/:student_id',
    BY_CLASS: '/student-attendance/attendance/class/:class_id',
    BY_DATE: '/student-attendance/attendance/date/:date',
    BY_DATE_RANGE: '/student-attendance/attendance/date-range/filter',
    BY_TEACHER: '/student-attendance/attendance/teacher/:teacher_id',
    BY_STATUS: '/student-attendance/attendance/status/:status',
    STUDENT_STATS: '/student-attendance/attendance/student/:student_id/stats',
    UPDATE: '/student-attendance/attendance/:id',
    DELETE: '/student-attendance/attendance/:id',
  },

  // Homework Assignments
  HOMEWORK: {
    CREATE: '/homework-assignments',
    GET_ALL: '/homework-assignments',
    GET_BY_ID: '/homework-assignments/:id',
    GET_BY_CLASS: '/homework-assignments/class/:class_id',
    UPDATE: '/homework-assignments/:id',
    DELETE: '/homework-assignments/:id',
    DELETE_ATTACHMENT: '/homework-assignments/:id/attachment',
  },

  // Homework Submissions
  HOMEWORK_SUBMISSIONS: {
    CREATE: '/homework-submissions',
    GET_ALL: '/homework-submissions',
    GET_BY_ID: '/homework-submissions/:id',
    UPDATE: '/homework-submissions/:id',
    EVALUATE: '/homework-submissions/:id/evaluate',
    DELETE: '/homework-submissions/:id',
    DELETE_ATTACHMENT: '/homework-submissions/:id/attachment',
  },

  // Exams Master
  EXAMS: {
    CREATE: '/exams-master',
    GET_ALL: '/exams-master',
    GET_BY_ID: '/exams-master/:id',
    UPDATE: '/exams-master/:id',
    DELETE: '/exams-master/:id',
  },

  // Exam Schedules
  EXAM_SCHEDULES: {
    CREATE: '/exam-schedules',
    GET_ALL: '/exam-schedules',
    GET_BY_ID: '/exam-schedules/:id',
    GET_BY_EXAM: '/exam-schedules/exam/:exam_id',
    UPDATE: '/exam-schedules/:id',
    DELETE: '/exam-schedules/:id',
  },

  // Student Exam Results
  EXAM_RESULTS: {
    CREATE: '/student-exam-results',
    GET_ALL: '/student-exam-results',
    GET_BY_ID: '/student-exam-results/:id',
    GET_BY_STUDENT: '/student-exam-results/student/:student_id',
    GET_BY_SCHEDULE: '/student-exam-results/exam-schedule/:exam_schedule_id',
    UPDATE: '/student-exam-results/:id',
    DELETE: '/student-exam-results/:id',
  },

  // Notices
  NOTICES: {
    CREATE: '/notices',
    GET_ALL: '/notices',
    GET_BY_ID: '/notices/:id',
    GET_EXPIRED: '/notices/expired',
    GET_BY_STUDENT: '/notices/student/:student_id/institute/:institute_id',
    GET_BY_CLASS: '/notices/class/:class_id/institute/:institute_id',
    UPDATE: '/notices/:id',
    PUBLISH: '/notices/:id/publish',
    ARCHIVE: '/notices/:id/archive',
    DELETE: '/notices/:id',
  },

  // ─────────────────────────────────────────────
  // ASSESSMENTS & TESTS
  // ─────────────────────────────────────────────

  // Assessments (test paper settings)
  ASSESSMENTS: {
    CREATE: '/assessments',
    GET_ALL: '/assessments',
    GET_BY_ID: '/assessments/:id',
    GET_ANALYTICS: '/assessments/:id/analytics',
    UPDATE: '/assessments/:id',
    DELETE: '/assessments/:id',
  },

  // Assessment Questions
  ASSESSMENT_QUESTIONS: {
    ADD: '/assessment-questions',
    GET_BY_ASSESSMENT: '/assessment-questions/assessment/:assessment_id',
    GET_BY_ID: '/assessment-questions/:id',
    UPDATE: '/assessment-questions/:id',
    DELETE: '/assessment-questions/:id',
  },

  // Assessment Attempts (student answer sheets)
  ASSESSMENT_ATTEMPTS: {
    START: '/assessment-attempts/start',
    SUBMIT: '/assessment-attempts/:id/submit',
    EVALUATE: '/assessment-attempts/:id/evaluate',
    GET_BY_ID: '/assessment-attempts/:id',
    GET_BY_ASSESSMENT: '/assessment-attempts/assessment/:assessment_id',
    GET_BY_STUDENT: '/assessment-attempts/student/:student_id',
  },

  // Assessment Answers (per-question responses)
  ASSESSMENT_ANSWERS: {
    SAVE: '/assessment-answers',
    GET_BY_ATTEMPT: '/assessment-answers/attempt/:attempt_id',
    EVALUATE: '/assessment-answers/:id/evaluate',
  },
}

// Helper function to build URL with params
export function buildUrl(endpoint: string, params?: Record<string, string | number>): string {
  let url = endpoint
  if (params) {
    Object.keys(params).forEach(key => {
      url = url.replace(`:${key}`, String(params[key]))
    })
  }
  return url
}

// Helper function to build query string
export function buildQueryString(params?: Record<string, any>): string {
  if (!params) return ''
  const queryParams = new URLSearchParams()
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== null) {
      queryParams.append(key, String(params[key]))
    }
  })
  const queryString = queryParams.toString()
  return queryString ? `?${queryString}` : ''
}










































































// // API Configuration
// export const API_CONFIG = {
//   BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/sms',
//   TIMEOUT: 30000,  
//   HEADERS: { 
//     'Content-Type': 'application/json',
//     'Accept': 'application/json',
//   }, 
// } 

// // API Endpoints
// export const API_ENDPOINTS = {
//   // Authentication 
//   AUTH: { 
//     LOGIN: '/student-auth/verify-login',
//     REQUEST_OTP: '/student-auth/request-otp',
//     VERIFY_OTP: '/student-auth/verify-otp',
//     CHANGE_PASSWORD: '/student-auth/change-password',
//     RESET_PASSWORD: '/student-auth/reset-password',
//   },
  
//   // Student Auth Management (for admin use)
//   STUDENT_AUTH: {
//     CREATE: '/student-auth/create',
//     GET_ALL: '/student-auth/get-all',
//     GET_BY_ID: '/student-auth/get/:id',
//     GET_BY_STUDENT_ID: '/student-auth/get-by-student/:studentId',
//     GET_BY_USERNAME: '/student-auth/get-by-username/:username',
//     UPDATE: '/student-auth/update/:id',
//     DELETE: '/student-auth/delete/:id',
//   },

//   // Classes 
//   CLASSES: {
//     LIST: '/classes',
//     DETAIL: '/classes/:id', 
//     CREATE: '/classes',
//     UPDATE: '/classes/:id',
//     DELETE: '/classes/:id',
//     TIMETABLE: '/classes/:id/timetable',
//     STUDENTS: '/classes/:id/students',
//   },

//   // Class Subject Schedule
//   CLASS_SCHEDULE: {
//     CREATE: '/class-subject-schedule',
//     GET_ALL: '/class-subject-schedule',
//     GET_BY_ID: '/class-subject-schedule/:id',
//     GET_BY_CLASS: '/class-subject-schedule/class/:class_id',
//     GET_BY_TEACHER: '/class-subject-schedule/teacher/:teacher_id',
//     GET_BY_DAY: '/class-subject-schedule/class/:class_id/day/:day',
//     UPDATE: '/class-subject-schedule/:id',
//     DELETE: '/class-subject-schedule/:id',
//   },

//   // Student Attendance
//   ATTENDANCE: {
//     CREATE: '/student-attendance/attendance',
//     BULK_CREATE: '/student-attendance/attendance/bulk',
//     LIST: '/student-attendance/attendance',
//     BY_ID: '/student-attendance/attendance/:id',
//     BY_STUDENT: '/student-attendance/attendance/student/:student_id',
//     BY_CLASS: '/student-attendance/attendance/class/:class_id',
//     BY_DATE: '/student-attendance/attendance/date/:date',
//     BY_DATE_RANGE: '/student-attendance/attendance/date-range/filter',
//     BY_TEACHER: '/student-attendance/attendance/teacher/:teacher_id',
//     BY_STATUS: '/student-attendance/attendance/status/:status',
//     STUDENT_STATS: '/student-attendance/attendance/student/:student_id/stats',
//     UPDATE: '/student-attendance/attendance/:id',
//     DELETE: '/student-attendance/attendance/:id',
//   },

//   // Homework Assignments
//   HOMEWORK: {
//     CREATE: '/homework-assignments',
//     GET_ALL: '/homework-assignments',
//     GET_BY_ID: '/homework-assignments/:id',
//     GET_BY_CLASS: '/homework-assignments/class/:class_id',
//     UPDATE: '/homework-assignments/:id',
//     DELETE: '/homework-assignments/:id',
//     DELETE_ATTACHMENT: '/homework-assignments/:id/attachment',
//   },

//   // Homework Submissions
//   HOMEWORK_SUBMISSIONS: {
//     CREATE: '/homework-submissions',
//     GET_ALL: '/homework-submissions',
//     GET_BY_ID: '/homework-submissions/:id',
//     UPDATE: '/homework-submissions/:id',
//     EVALUATE: '/homework-submissions/:id/evaluate',
//     DELETE: '/homework-submissions/:id',
//     DELETE_ATTACHMENT: '/homework-submissions/:id/attachment',
//   },

//   // Exams Master
//   EXAMS: {
//     CREATE: '/exams-master',
//     GET_ALL: '/exams-master',
//     GET_BY_ID: '/exams-master/:id',
//     UPDATE: '/exams-master/:id',
//     DELETE: '/exams-master/:id',
//   },

//   // Exam Schedules
//   EXAM_SCHEDULES: {
//     CREATE: '/exam-schedules',
//     GET_ALL: '/exam-schedules',
//     GET_BY_ID: '/exam-schedules/:id',
//     GET_BY_EXAM: '/exam-schedules/exam/:exam_id',
//     UPDATE: '/exam-schedules/:id',
//     DELETE: '/exam-schedules/:id',
//   },

//   // Student Exam Results
//   EXAM_RESULTS: {
//     CREATE: '/student-exam-results',
//     GET_ALL: '/student-exam-results',
//     GET_BY_ID: '/student-exam-results/:id',
//     GET_BY_STUDENT: '/student-exam-results/student/:student_id',
//     GET_BY_SCHEDULE: '/student-exam-results/exam-schedule/:exam_schedule_id',
//     UPDATE: '/student-exam-results/:id',
//     DELETE: '/student-exam-results/:id',
//   },

//   // Notices
//   NOTICES: {
//     CREATE: '/notices',
//     GET_ALL: '/notices',
//     GET_BY_ID: '/notices/:id',
//     GET_EXPIRED: '/notices/expired',
//     GET_BY_STUDENT: '/notices/student/:student_id/institute/:institute_id',
//     GET_BY_CLASS: '/notices/class/:class_id/institute/:institute_id',
//     UPDATE: '/notices/:id',
//     PUBLISH: '/notices/:id/publish',
//     ARCHIVE: '/notices/:id/archive',
//     DELETE: '/notices/:id',
//   },
// }

// // Helper function to build URL with params
// export function buildUrl(endpoint: string, params?: Record<string, string | number>): string {
//   let url = endpoint
//   if (params) {
//     Object.keys(params).forEach(key => {
//       url = url.replace(`:${key}`, String(params[key]))
//     })
//   }
//   return url
// }

// // Helper function to build query string
// export function buildQueryString(params?: Record<string, any>): string {
//   if (!params) return ''
//   const queryParams = new URLSearchParams()
//   Object.keys(params).forEach(key => {
//     if (params[key] !== undefined && params[key] !== null) {
//       queryParams.append(key, String(params[key]))
//     }
//   })
//   const queryString = queryParams.toString()
//   return queryString ? `?${queryString}` : ''
// }

