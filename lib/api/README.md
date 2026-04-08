# API Integration Guide

This directory contains the complete API implementation for VidhyaKendra school management system.

## Directory Structure

```
lib/
├── api/
│   ├── index.ts          # Main export file
│   ├── config.ts         # API configuration and endpoints
│   ├── client.ts         # HTTP client with auth handling
│   ├── auth.ts           # Authentication APIs
│   ├── dashboard.ts      # Dashboard stats APIs
│   ├── students.ts       # Student management APIs
│   ├── homework.ts       # Homework APIs
│   ├── exams.ts          # Exam APIs
│   ├── fees.ts           # Fee management APIs
│   ├── attendance.ts     # Attendance APIs
│   ├── academics.ts      # Academic results APIs
│   ├── notices.ts        # Notices APIs
│   └── classes.ts        # Classes/Schedule APIs
└── hooks/
    ├── useApi.ts         # Generic API hooks
    ├── useDashboard.ts   # Dashboard hooks
    ├── useHomework.ts    # Homework hooks
    ├── useExams.ts       # Exam hooks
    ├── useFees.ts        # Fees hooks
    ├── useAttendance.ts  # Attendance hooks
    └── useAcademics.ts   # Academics hooks
```

## Quick Start

### 1. Configure API Base URL

Update `/lib/api/config.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'https://api.vidhyakendra.com',
  TIMEOUT: 30000,
}
```

### 2. Using in Components

```typescript
'use client'

import { useHomeworkList } from '@/lib/hooks/useHomework'

export default function HomeworkPage() {
  const { data, loading, error, refetch } = useHomeworkList()

  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div>
      {data?.map((hw) => (
        <div key={hw.id}>{hw.title}</div>
      ))}
    </div>
  )
}
```

### 3. Direct API Calls

```typescript
import { api } from '@/lib/api'

// In async function or server component
const homework = await api.homework.getAll()
const exam = await api.exams.getById('exam-123')
```

## Available Hooks

### Dashboard
- `useDashboardData()` - Get dashboard statistics
- `useUpcomingClasses()` - Get today's classes
- `useRecentActivity()` - Get recent activity

### Homework
- `useHomeworkList(filters)` - List all homework
- `useHomeworkDetail(id)` - Get homework details
- `useSubmitHomework()` - Submit homework (mutation)
- `useUpdateHomeworkStatus()` - Update status (mutation)

### Exams
- `useExamsList(filters)` - List all exams
- `useExamDetail(id)` - Get exam details
- `useExamQuestions(examId)` - Get exam questions
- `useSubmitExam()` - Submit exam answers (mutation)
- `useExamResults(examId)` - Get exam results

### Fees
- `useFeePayments(year)` - Get fee payments
- `useFeeStructure()` - Get fee structure
- `useFeeReceipt(receiptId)` - Get receipt details
- `useMakePayment()` - Make payment (mutation)
- `useDownloadReceipt()` - Download receipt (mutation)

### Attendance
- `useAttendanceRecords(startDate, endDate)` - Get attendance records
- `useMonthlyAttendance(year)` - Get monthly summary
- `useYearlyAttendance()` - Get yearly summary
- `useAttendanceSummary()` - Get overall summary

### Academics
- `useAcademicResults()` - Get all academic results
- `useExamResult(examId)` - Get specific exam result
- `useAcademicSummary()` - Get academic summary

## API Methods

### Authentication
```typescript
await api.auth.login({ username, password })
await api.auth.register({ ...userData })
await api.auth.logout()
await api.auth.forgotPassword(email)
await api.auth.resetPassword({ token, password })
```

### Homework
```typescript
await api.homework.getAll({ status: 'pending' })
await api.homework.getById(id)
await api.homework.submit(id, submission, files)
await api.homework.updateStatus(id, status)
```

### Exams
```typescript
await api.exams.getAll({ status: 'upcoming' })
await api.exams.getById(id)
await api.exams.getQuestions(examId)
await api.exams.submitAnswers(examId, answers)
await api.exams.getResults(examId)
```

### Fees
```typescript
await api.fees.getPayments('2023-2024')
await api.fees.getStructure()
await api.fees.makePayment(paymentData)
await api.fees.downloadReceipt(receiptId)
```

## Error Handling

All hooks automatically handle errors:

```typescript
const { data, loading, error } = useHomeworkList()

if (error) {
  // Error is automatically caught and returned as string
  console.error(error)
}
```

For mutations, check the result:

```typescript
const { mutate } = useSubmitHomework()

const result = await mutate({ homeworkId, submission })

if (result.success) {
  // Success
  toast.success('Submitted!')
} else {
  // Error
  toast.error(result.error)
}
```

## Loading States

```typescript
const { data, loading } = useHomeworkList()

if (loading) {
  return <Skeleton />
}
```

## Refetching Data

```typescript
const { data, refetch } = useHomeworkList()

// Refetch after mutation
await submitHomework(data)
refetch()
```

## File Uploads

```typescript
const files = [...] // File[]

await api.homework.submit(id, submission, files)
```

## Environment Variables

Required environment variables:

```env
NEXT_PUBLIC_API_URL=https://api.vidhyakendra.com
```

## Examples

Check `/app/examples/` directory for complete working examples:
- `dashboard-with-api.tsx` - Dashboard implementation
- `homework-with-api.tsx` - Homework with submission
- `exam-with-api.tsx` - Exam taking with timer

## Backend Requirements

Your backend must:
1. Accept requests at configured BASE_URL
2. Support bearer token authentication
3. Return responses matching the TypeScript interfaces
4. Handle file uploads via multipart/form-data
5. Return errors in format: `{ error: "message" }`
