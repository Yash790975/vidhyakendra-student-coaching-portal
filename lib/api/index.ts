// Export all API modules
export * from './config'
export * from './client'
export * from './auth'
export * from './dashboard'
export * from './students'
export * from './homework'
export * from './exams'
export * from './assessments'
export * from './attendance'
export * from './fees'
export * from './academics'
export * from './notices'
export * from './classes'

// Import all API services for convenience
import { authApi } from './auth'
import { dashboardApi } from './dashboard'
import { studentsApi } from './students'
import { homeworkApi } from './homework'
import { examsApi } from './exams'
import { assessmentsApi } from './assessments'
import { attendanceApi } from './attendance'
import { feeStructureApi, feeTermApi, studentFeeApi, feeReceiptApi } from './fees'
import { academicsApi } from './academics'
import { noticesApi } from './notices'
import { classesApi } from './classes'

// Export combined API object
export const api = {
  auth: authApi,
  dashboard: dashboardApi,
  students: studentsApi,
  homework: homeworkApi,
  exams: examsApi,
  assessments: assessmentsApi,
  attendance: attendanceApi,
  fees: {
    structures: feeStructureApi,
    terms: feeTermApi,
    studentFees: studentFeeApi,
    receipts: feeReceiptApi,
  },
  academics: academicsApi,
  notices: noticesApi,
  classes: classesApi,
}






































































// // Export all API modules
// export * from './config'
// export * from './client'
// export * from './auth'
// export * from './dashboard'
// export * from './students'
// export * from './homework'
// export * from './exams'
// export * from './attendance'
// export * from './fees'
// export * from './academics'
// export * from './notices'
// export * from './classes'

// // Import all API services for convenience
// import { authApi } from './auth'
// import { dashboardApi } from './dashboard'
// import { studentsApi } from './students'
// import { homeworkApi } from './homework'
// import { examsApi } from './exams'
// import { attendanceApi } from './attendance'
// import { feeStructureApi, feeTermApi, studentFeeApi, feeReceiptApi } from './fees'
// import { academicsApi } from './academics'
// import { noticesApi } from './notices'
// import { classesApi } from './classes'

// // Export combined API object
// export const api = {
//   auth: authApi,
//   dashboard: dashboardApi,
//   students: studentsApi,
//   homework: homeworkApi,
//   exams: examsApi,
//   attendance: attendanceApi,
//   fees: {
//     structures: feeStructureApi,
//     terms: feeTermApi,
//     studentFees: studentFeeApi,
//     receipts: feeReceiptApi,
//   },
//   academics: academicsApi,
//   notices: noticesApi,
//   classes: classesApi, 
// }













