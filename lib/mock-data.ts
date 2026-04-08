export interface Homework {
  id: string
  subject: string
  title: string
  description: string
  fullDescription: string
  dueDate: string
  status: 'pending' | 'submitted' | 'overdue' | 'graded'
  grade?: number
  submittedAt?: string
  submissionFile?: string
  attachment?: {
    type: 'pdf' | 'image' | 'video' | 'document'
    url: string
    name: string
  }
  teacherName: string
  teacherNotes?: string
  maxMarks?: number
}

export interface AttendanceRecord {
  id: string
  date: string
  status: 'present' | 'absent' | 'late' | 'excused'
  subject?: string
  class?: string
  period?: string
}

export interface MonthlyAttendance {
  month: string
  year: number
  totalDays: number
  presentDays: number
  absentDays: number
  lateDays: number
  excusedDays: number
  percentage: number
}

export interface YearlyAttendance {
  year: string
  class: string
  totalDays: number
  presentDays: number
  absentDays: number
  lateDays: number
  excusedDays: number
  percentage: number
}

export interface ClassSchedule {
  id: string
  subject: string
  teacher: string
  room: string
  time: string
  day: string
}

export interface Notice {
  id: string
  title: string
  content: string
  date: string
  category: 'academic' | 'event' | 'announcement' | 'urgent'
  author: string
  isPinned?: boolean
  imageUrl?: string
  fullDescription?: string
}

export interface Exam {
  id: string
  title: string
  subject: string
  class: string
  duration: number
  totalMarks: number
  passingMarks: number
  status: 'upcoming' | 'ongoing' | 'completed'
  startTime?: string
  questions: ExamQuestion[]
  studentAttempt?: {
    answers: { questionId: number; answer: string | number }[]
    score?: number
    percentage?: number
    timeTaken?: number
    submittedAt?: string
  }
}

export interface ExamQuestion {
  id: number
  type: 'mcq' | 'short'
  question: string
  options?: string[]
  correctAnswer: string | number
  marks: number
}

export interface Grade {
  id: string
  subject: string
  assignment: string
  grade: number
  maxGrade: number
  weight: number
  date: string
}

export interface FeeItem {
  id: string
  category: string
  description: string
  amount: number
}

export interface FeePayment {
  id: string
  receiptNumber: string
  term: string
  academicYear: string
  class?: string
  items: FeeItem[]
  totalAmount: number
  paidAmount: number
  dueAmount: number
  status: 'paid' | 'pending' | 'overdue' | 'partial'
  dueDate: string
  paidDate?: string
  paymentMethod?: 'cash' | 'card' | 'online' | 'cheque'
  transactionId?: string
  lateFee?: number
  discount?: number
  remarks?: string
}

export interface FeeStructure {
  academicYear: string
  class: string
  tuitionFee: number
  admissionFee: number
  examFee: number
  libraryFee: number
  sportsFee: number
  labFee: number
  transportFee: number
  otherFees: number
  totalAnnualFee: number
}

export interface SubjectResult {
  subject: string
  theoryMarks: number
  theoryTotal: number
  practicalMarks?: number
  practicalTotal?: number
  totalMarks: number
  totalPossible: number
  grade: string
  remarks: string
}

export interface ExamResult {
  examId: string
  examType: 'quarterly' | 'half-yearly' | 'yearly'
  examName: string
  academicYear: string
  class: string
  term: string
  conductedDate: string
  subjects: SubjectResult[]
  totalMarks: number
  totalPossible: number
  percentage: number
  rank?: number
  totalStudents?: number
  grade: string
  remarks: string
  attendance: number
}

export interface AcademicYearSummary {
  academicYear: string
  class: string
  quarterlyExam?: ExamResult
  halfYearlyExam?: ExamResult
  yearlyExam?: ExamResult
  overallPercentage: number
  overallGrade: string
  overallRank?: number
  status: 'completed' | 'ongoing'
}

export interface StudentDetails {
  studentCode: string
  fullName: string
  gender: 'male' | 'female' | 'other'
  dateOfBirth: string
  bloodGroup?: string
  status: 'active' | 'inactive' | 'blocked' | 'archived'
  studentType: 'school' | 'coaching'
  auth: {
    username: string
    isFirstLogin: boolean
    lastLoginAt: string
    status: 'active' | 'blocked' | 'disabled'
  }
  contactInfo: {
    mobile: string
    email: string
    alternateMobile?: string
    contactType: 'student' | 'father' | 'mother' | 'guardian'
    mobileVerified: boolean
    emailVerified: boolean
    isPrimary: boolean
  }[]
  addresses: {
    addressType: 'current' | 'permanent'
    address: string
    city: string
    state: string
    pincode: string
  }[]
  guardians: {
    name: string
    relation: 'father' | 'mother' | 'guardian' | 'grandfather' | 'grandmother' | 'brother' | 'sister' | 'other'
    mobile: string
    email?: string
    occupation?: string
    isPrimary: boolean
  }[]
  academic: {
    classId: string
    className: string
    sectionId: string
    sectionName: string
    batchId?: string
    academicYear: string
    rollNumber: string
    joinedAt: string
    status: 'active' | 'promoted' | 'completed' | 'dropped' | 'repeated'
    classTeacher?: {
      name: string
      email: string
      phone: string
      subject: string
    }
  }
  identityDocuments: {
    documentType: 'birth_certificate' | 'aadhaar_card' | 'pan_card' | 'passport' | 'student_photo'
    fileUrl: string
    verificationStatus: 'pending' | 'approved' | 'rejected'
    remarks?: string
  }[]
  academicDocuments: {
    documentType: 'transfer_certificate' | 'leaving_certificate' | 'marksheet' | 'migration_certificate' | 'bonafide_certificate' | 'character_certificate'
    academicYear?: string
    previousSchoolName?: string
    previousBoard?: 'CBSE' | 'ICSE' | 'STATE' | 'IB' | 'OTHER'
    classCompleted?: string
    fileUrl: string
    verificationStatus: 'pending' | 'approved' | 'rejected'
    remarks?: string
  }[]
}

export const mockStudentDetails: StudentDetails = {
  studentCode: 'STU2024001',
  fullName: 'Alex Johnson',
  gender: 'male',
  dateOfBirth: '2008-05-15',
  bloodGroup: 'O+',
  status: 'active',
  studentType: 'school',
  auth: {
    username: 'vidhyakendra_grade10_stu2024001',
    isFirstLogin: false,
    lastLoginAt: '2024-01-29T08:30:00',
    status: 'active',
  },
  contactInfo: [
    {
      contactType: 'student',
      mobile: '+91 9876543210',
      email: 'alex.johnson@vidhyakendra.edu',
      mobileVerified: true,
      emailVerified: true,
      isPrimary: true,
    },
    {
      contactType: 'father',
      mobile: '+91 9876543211',
      email: 'robert.johnson@email.com',
      mobileVerified: true,
      emailVerified: true,
      isPrimary: false,
    },
  ],
  addresses: [
    {
      addressType: 'current',
      address: '123 Green Park Avenue, Block B',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
    },
    {
      addressType: 'permanent',
      address: '456 Lake View Road, Sector 15',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
    },
  ],
  guardians: [
    {
      name: 'Robert Johnson',
      relation: 'father',
      mobile: '+91 9876543211',
      email: 'robert.johnson@email.com',
      occupation: 'Software Engineer',
      isPrimary: true,
    },
    {
      name: 'Sarah Johnson',
      relation: 'mother',
      mobile: '+91 9876543212',
      email: 'sarah.johnson@email.com',
      occupation: 'Teacher',
      isPrimary: false,
    },
  ],
  academic: {
    classId: 'class-10',
    className: 'Grade 10',
    sectionId: 'section-a',
    sectionName: 'Section A',
    academicYear: '2024-2025',
    rollNumber: '15',
    joinedAt: '2024-04-01',
    status: 'active',
    classTeacher: {
      name: 'Mrs. Priya Sharma',
      email: 'priya.sharma@vidhyakendra.edu',
      phone: '+91 9876543213',
      subject: 'Mathematics',
    },
  },
  identityDocuments: [
    {
      documentType: 'birth_certificate',
      fileUrl: '/documents/birth-cert.pdf',
      verificationStatus: 'approved',
    },
    {
      documentType: 'aadhaar_card',
      fileUrl: '/documents/aadhaar.pdf',
      verificationStatus: 'approved',
    },
    {
      documentType: 'student_photo',
      fileUrl: '/documents/photo.jpg',
      verificationStatus: 'approved',
    },
  ],
  academicDocuments: [
    {
      documentType: 'marksheet',
      academicYear: '2023-2024',
      previousSchoolName: 'Sunrise Public School',
      previousBoard: 'CBSE',
      classCompleted: 'Grade 9',
      fileUrl: '/documents/grade9-marksheet.pdf',
      verificationStatus: 'approved',
    },
    {
      documentType: 'transfer_certificate',
      previousSchoolName: 'Sunrise Public School',
      previousBoard: 'CBSE',
      fileUrl: '/documents/tc.pdf',
      verificationStatus: 'approved',
    },
    {
      documentType: 'character_certificate',
      previousSchoolName: 'Sunrise Public School',
      fileUrl: '/documents/character-cert.pdf',
      verificationStatus: 'approved',
    },
  ],
}

export const mockHomework: Homework[] = [
  {
  id: '1',
  subject: 'Mathematics',
  title: 'Quadratic Equations Worksheet',
  description: 'Complete exercises 1-20 from chapter 5. Show all work and include graphs.',
  fullDescription: 'Complete all exercises 1-20 from chapter 5 on Quadratic Equations. For each problem, you must show your complete work including all steps of calculation. Graph the solutions where required and ensure all axes are properly labeled with appropriate scales. Pay special attention to problems 15-20 as they involve real-world applications. Submit your work in a neat, organized format with clear headings for each problem. You may use graph paper for the graphing exercises.',
  dueDate: '2024-01-30',
  status: 'pending',
  teacherName: 'Mrs. Priya Sharma',
  teacherNotes: 'Focus on completing the graphing exercises carefully. Remember to label all axes clearly and show your step-by-step calculations. Review the example problems we covered in class before attempting the worksheet.',
  maxMarks: 50,
  attachment: {
    type: 'image',
    url: '/assignments/math-worksheet.jpg',
    name: 'Quadratic_Equations_Worksheet.jpg',
  },
  },
  {
  id: '2',
  subject: 'English',
  title: 'Essay: Climate Change Impact',
  description: 'Write a 1000-word essay analyzing the impact of climate change on coastal communities.',
  fullDescription: 'Write a comprehensive 1000-word essay analyzing the multifaceted impact of climate change on coastal communities worldwide. Your essay should include an introduction with a clear thesis statement, at least three body paragraphs discussing different impacts (such as rising sea levels, extreme weather events, economic consequences, and social displacement), and a conclusion summarizing your findings. Use proper MLA citation format and include a works cited page. Your essay should demonstrate critical thinking and analysis, not just description. Consider both immediate and long-term impacts, as well as potential solutions or adaptation strategies being implemented.',
  dueDate: '2024-02-02',
  status: 'pending',
  teacherName: 'Mr. Rajesh Kumar',
  teacherNotes: 'Use proper citations and include at least 3 credible sources from academic journals or reputable news organizations. Follow MLA format strictly. Avoid using first person unless absolutely necessary. Focus on analysis rather than just description.',
  maxMarks: 100,
  attachment: {
    type: 'pdf',
    url: 'https://example.com/essay-guidelines.pdf',
    name: 'Essay_Writing_Guidelines.pdf',
  },
  },
  {
  id: '3',
  subject: 'Physics',
  title: 'Lab Report: Pendulum Motion',
  description: 'Submit comprehensive lab report including hypothesis, methodology, results, and conclusion.',
  fullDescription: 'Submit a complete laboratory report on the Pendulum Motion experiment we conducted in class. Your report must include the following sections: Title and objective, hypothesis, materials and apparatus used, detailed methodology with diagrams, raw data tables, calculations and analysis, graphical representation of results, sources of error and uncertainty analysis, conclusion relating back to your hypothesis, and references. The report should be typed, double-spaced, with proper scientific notation and units. Include clear, labeled diagrams of the experimental setup. Your analysis should discuss the relationship between pendulum length and period, comparing theoretical predictions with experimental results.',
  dueDate: '2024-01-28',
  status: 'overdue',
  teacherName: 'Dr. Amit Patel',
  teacherNotes: 'Include detailed error analysis and discuss all sources of experimental errors including systematic and random errors. Show all calculations with proper units. Your graphs must have proper titles, labeled axes with units, and a legend if necessary.',
  maxMarks: 75,
  attachment: {
    type: 'video',
    url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    name: 'Lab_Demonstration_Video.mp4',
  },
  },
  {
    id: '4',
    subject: 'History',
    title: 'World War II Timeline',
    description: 'Create a detailed timeline of major events from 1939-1945.',
    dueDate: '2024-01-25',
    status: 'submitted',
    submittedAt: '2024-01-24',
  },
  {
    id: '5',
    subject: 'Chemistry',
    title: 'Chemical Bonding Quiz',
    description: 'Complete the online quiz on ionic and covalent bonds.',
    dueDate: '2024-01-22',
    status: 'graded',
    grade: 92,
    submittedAt: '2024-01-22',
  },
]

// Generate attendance records for current academic year
const generateAttendanceRecords = (): AttendanceRecord[] => {
  const records: AttendanceRecord[] = []
  let id = 1
  
  // January 2024
  for (let day = 2; day <= 31; day++) {
    if (day % 7 === 0 || day % 7 === 6) continue // Skip weekends
    const status = day === 7 ? 'absent' : day === 15 ? 'late' : day === 25 ? 'late' : 'present'
    records.push({
      id: String(id++),
      date: `2024-01-${String(day).padStart(2, '0')}`,
      status,
      subject: status === 'absent' ? 'Sick Leave' : undefined,
      class: 'Grade 10-A'
    })
  }
  
  // December 2023
  for (let day = 1; day <= 22; day++) {
    if (day % 7 === 0 || day % 7 === 6) continue
    const status = day === 12 ? 'absent' : day === 18 ? 'late' : 'present'
    records.push({
      id: String(id++),
      date: `2023-12-${String(day).padStart(2, '0')}`,
      status,
      subject: status === 'absent' ? 'Family Function' : undefined,
      class: 'Grade 10-A'
    })
  }
  
  // November 2023
  for (let day = 1; day <= 30; day++) {
    if (day % 7 === 0 || day % 7 === 6) continue
    const status = day === 8 ? 'excused' : day === 20 ? 'late' : 'present'
    records.push({
      id: String(id++),
      date: `2023-11-${String(day).padStart(2, '0')}`,
      status,
      subject: status === 'excused' ? 'School Festival' : undefined,
      class: 'Grade 10-A'
    })
  }
  
  return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export const mockAttendance: AttendanceRecord[] = generateAttendanceRecords()

export const mockMonthlyAttendance: MonthlyAttendance[] = [
  { month: 'January', year: 2024, totalDays: 22, presentDays: 19, absentDays: 1, lateDays: 2, excusedDays: 0, percentage: 86.4 },
  { month: 'December', year: 2023, totalDays: 18, presentDays: 16, absentDays: 1, lateDays: 1, excusedDays: 0, percentage: 88.9 },
  { month: 'November', year: 2023, totalDays: 21, presentDays: 19, absentDays: 0, lateDays: 1, excusedDays: 1, percentage: 90.5 },
  { month: 'October', year: 2023, totalDays: 23, presentDays: 22, absentDays: 0, lateDays: 1, excusedDays: 0, percentage: 95.7 },
  { month: 'September', year: 2023, totalDays: 22, presentDays: 21, absentDays: 1, lateDays: 0, excusedDays: 0, percentage: 95.5 },
  { month: 'August', year: 2023, totalDays: 23, presentDays: 20, absentDays: 2, lateDays: 1, excusedDays: 0, percentage: 87.0 },
]

export const mockYearlyAttendance: YearlyAttendance[] = [
  { year: '2023-2024', class: 'Grade 10-A', totalDays: 180, presentDays: 165, absentDays: 8, lateDays: 5, excusedDays: 2, percentage: 91.7 },
  { year: '2022-2023', class: 'Grade 9-A', totalDays: 185, presentDays: 172, absentDays: 7, lateDays: 4, excusedDays: 2, percentage: 93.0 },
  { year: '2021-2022', class: 'Grade 8-B', totalDays: 175, presentDays: 160, absentDays: 10, lateDays: 3, excusedDays: 2, percentage: 91.4 },
]

export const mockSchedule: ClassSchedule[] = [
  { id: '1', subject: 'Mathematics', teacher: 'Mr. Smith', room: '201', time: '08:00 - 09:00', day: 'Monday' },
  { id: '2', subject: 'English', teacher: 'Ms. Davis', room: '105', time: '09:15 - 10:15', day: 'Monday' },
  { id: '3', subject: 'Physics', teacher: 'Dr. Brown', room: '303', time: '10:30 - 11:30', day: 'Monday' },
  { id: '4', subject: 'History', teacher: 'Mrs. Wilson', room: '208', time: '12:15 - 13:15', day: 'Monday' },
  { id: '5', subject: 'Chemistry', teacher: 'Dr. Martinez', room: '304', time: '13:30 - 14:30', day: 'Monday' },
  { id: '6', subject: 'Physical Education', teacher: 'Coach Taylor', room: 'Gym', time: '14:45 - 15:45', day: 'Monday' },
]

export const mockNotices: Notice[] = [
  {
  id: '1',
  title: 'Mid-term Examinations Schedule',
  content: 'Mid-term examinations will be held from February 15-22. Detailed schedule will be posted next week.',
  fullDescription: 'Dear Students and Parents, Mid-term examinations for the academic year 2024-2025 will be conducted from February 15th to 22nd. The detailed examination timetable will be uploaded to the school portal by February 1st. Students are advised to prepare thoroughly and follow the exam guidelines. All theory exams will be held in the morning session (9:00 AM - 12:00 PM) and practical exams in the afternoon session (1:30 PM - 4:00 PM).',
  date: '2024-01-28',
  category: 'academic',
  author: 'Academic Office',
  isPinned: true,
  imageUrl: '/notices/exam-schedule.jpg',
  },
  {
  id: '2',
  title: 'Science Fair Registration Open',
  content: 'Register for the Annual Science Fair by February 5th. Prizes for top 3 projects in each category!',
  fullDescription: 'The VidhyaKendra Annual Science Fair 2024 is here! We invite all students from Grade 6 to Grade 12 to showcase their innovative scientific projects. Registration is now open and will close on February 5th. Categories include Physics, Chemistry, Biology, Environmental Science, and Technology. Winners will receive certificates, trophies, and exciting prizes. Top projects will be featured in our school newsletter and website. For registration and guidelines, please visit the science department or contact Mr. Rajesh Kumar.',
  date: '2024-01-27',
  category: 'event',
  author: 'Science Department',
  isPinned: true,
  imageUrl: '/notices/science-fair.jpg',
  },
  {
  id: '3',
  title: 'School Closure - Weather Advisory',
  content: 'Due to severe weather conditions, school will be closed on January 30th. Stay safe!',
  fullDescription: 'Important Weather Advisory: Due to severe weather conditions and heavy rainfall warnings issued by the meteorological department, VidhyaKendra School will remain closed on January 30th, 2024. The safety of our students and staff is our top priority. All classes, examinations, and activities scheduled for this day are postponed. Please stay indoors and follow safety precautions. The school will resume normal operations on January 31st. Updates will be shared via SMS and school portal.',
  date: '2024-01-26',
  category: 'urgent',
  author: 'Administration',
  isPinned: true,
  },
  {
    id: '4',
    title: 'New Library Hours',
    content: 'The library will now be open until 6 PM on weekdays. Extended hours for exam preparation.',
    date: '2024-01-25',
    category: 'announcement',
    author: 'Library',
  },
  {
    id: '5',
    title: 'Parent-Teacher Meeting',
    content: 'Parent-teacher meetings scheduled for February 10th. Please confirm attendance with class teacher.',
    date: '2024-01-24',
    category: 'event',
    author: 'Administration',
  },
]

export const mockExams: Exam[] = [
  {
    id: '1',
    title: 'Mathematics - Chapter 5 Test',
    subject: 'Mathematics',
    class: '10-A',
    duration: 45,
    totalMarks: 50,
    passingMarks: 20,
    status: 'upcoming',
    startTime: '2024-02-15 10:00 AM',
    questions: [
      {
        id: 1,
        type: 'mcq',
        question: 'What is the formula for a quadratic equation?',
        options: ['ax + b = 0', 'ax² + bx + c = 0', 'a² + b² = c²', 'x + y = z'],
        correctAnswer: 1,
        marks: 2,
      },
      {
        id: 2,
        type: 'short',
        question: 'Explain the discriminant in quadratic equations.',
        correctAnswer: 'b² - 4ac',
        marks: 3,
      },
      {
        id: 3,
        type: 'mcq',
        question: 'The roots of a quadratic equation are real and equal when discriminant is:',
        options: ['Positive', 'Zero', 'Negative', 'Infinity'],
        correctAnswer: 1,
        marks: 2,
      },
    ],
  },
  {
    id: '2',
    title: 'English Grammar Quiz',
    subject: 'English',
    class: '10-A',
    duration: 30,
    totalMarks: 40,
    passingMarks: 16,
    status: 'completed',
    startTime: '2024-01-20 11:00 AM',
    questions: [
      {
        id: 1,
        type: 'mcq',
        question: 'Which of the following is a pronoun?',
        options: ['Run', 'He', 'Beautiful', 'Quickly'],
        correctAnswer: 1,
        marks: 2,
      },
      {
        id: 2,
        type: 'mcq',
        question: 'What is the past tense of "go"?',
        options: ['Goed', 'Gone', 'Went', 'Going'],
        correctAnswer: 2,
        marks: 2,
      },
      {
        id: 3,
        type: 'short',
        question: 'Define a noun.',
        correctAnswer: 'A word that names a person, place, thing, or idea',
        marks: 3,
      },
    ],
    studentAttempt: {
      answers: [
        { questionId: 1, answer: 1 },
        { questionId: 2, answer: 2 },
        { questionId: 3, answer: 'A word that names a person, place, thing, or idea' },
      ],
      score: 35,
      percentage: 87.5,
      timeTaken: 25,
      submittedAt: '2024-01-20 11:25 AM',
    },
  },
  {
    id: '3',
    title: 'Physics - Motion & Force',
    subject: 'Physics',
    class: '10-A',
    duration: 60,
    totalMarks: 60,
    passingMarks: 24,
    status: 'upcoming',
    startTime: '2024-02-20 02:00 PM',
    questions: [
      {
        id: 1,
        type: 'mcq',
        question: 'Newton\'s First Law is also known as:',
        options: ['Law of Action', 'Law of Inertia', 'Law of Gravity', 'Law of Motion'],
        correctAnswer: 1,
        marks: 2,
      },
      {
        id: 2,
        type: 'short',
        question: 'State Newton\'s Second Law of Motion.',
        correctAnswer: 'F = ma (Force equals mass times acceleration)',
        marks: 3,
      },
    ],
  },
]

export const mockGrades: Grade[] = [
  { id: '1', subject: 'Mathematics', assignment: 'Quiz 1', grade: 88, maxGrade: 100, weight: 10, date: '2024-01-15' },
  { id: '2', subject: 'Mathematics', assignment: 'Midterm', grade: 85, maxGrade: 100, weight: 30, date: '2024-01-20' },
  { id: '3', subject: 'English', assignment: 'Essay 1', grade: 92, maxGrade: 100, weight: 20, date: '2024-01-18' },
  { id: '4', subject: 'English', assignment: 'Presentation', grade: 88, maxGrade: 100, weight: 15, date: '2024-01-22' },
  { id: '5', subject: 'Physics', assignment: 'Lab 1', grade: 90, maxGrade: 100, weight: 15, date: '2024-01-16' },
  { id: '6', subject: 'Physics', assignment: 'Quiz 2', grade: 85, maxGrade: 100, weight: 10, date: '2024-01-23' },
  { id: '7', subject: 'History', assignment: 'Timeline Project', grade: 95, maxGrade: 100, weight: 25, date: '2024-01-25' },
  { id: '8', subject: 'Chemistry', assignment: 'Lab Report', grade: 87, maxGrade: 100, weight: 20, date: '2024-01-19' },
  { id: '9', subject: 'Chemistry', assignment: 'Quiz', grade: 92, maxGrade: 100, weight: 10, date: '2024-01-22' },
]

export const mockAcademicResults: AcademicYearSummary[] = [
  {
    academicYear: '2023-2024',
    class: 'Grade 10',
    status: 'ongoing',
    overallPercentage: 87.5,
    overallGrade: 'A',
    overallRank: 12,
    quarterlyExam: {
      examId: 'Q1-2023-24',
      examType: 'quarterly',
      examName: 'First Quarterly Examination',
      academicYear: '2023-2024',
      class: 'Grade 10',
      term: 'Term 1',
      conductedDate: '2023-09-15',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 88, theoryTotal: 100, totalMarks: 88, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
        { subject: 'English', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Physics', theoryMarks: 82, theoryTotal: 80, practicalMarks: 18, practicalTotal: 20, totalMarks: 100, totalPossible: 100, grade: 'A', remarks: 'Good Performance' },
        { subject: 'Chemistry', theoryMarks: 78, theoryTotal: 80, practicalMarks: 17, practicalTotal: 20, totalMarks: 95, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Biology', theoryMarks: 75, theoryTotal: 80, practicalMarks: 19, practicalTotal: 20, totalMarks: 94, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Social Studies', theoryMarks: 90, theoryTotal: 100, totalMarks: 90, totalPossible: 100, grade: 'A+', remarks: 'Outstanding' },
      ],
      totalMarks: 552,
      totalPossible: 600,
      percentage: 92.0,
      rank: 8,
      totalStudents: 120,
      grade: 'A+',
      remarks: 'Excellent Performance',
      attendance: 98
    },
    halfYearlyExam: {
      examId: 'H1-2023-24',
      examType: 'half-yearly',
      examName: 'Half-Yearly Examination',
      academicYear: '2023-2024',
      class: 'Grade 10',
      term: 'Term 2',
      conductedDate: '2023-12-20',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'English', theoryMarks: 82, theoryTotal: 100, totalMarks: 82, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Physics', theoryMarks: 80, theoryTotal: 80, practicalMarks: 17, practicalTotal: 20, totalMarks: 97, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Chemistry', theoryMarks: 75, theoryTotal: 80, practicalMarks: 16, practicalTotal: 20, totalMarks: 91, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Biology', theoryMarks: 72, theoryTotal: 80, practicalMarks: 18, practicalTotal: 20, totalMarks: 90, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Social Studies', theoryMarks: 87, theoryTotal: 100, totalMarks: 87, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
      ],
      totalMarks: 532,
      totalPossible: 600,
      percentage: 88.7,
      rank: 15,
      totalStudents: 120,
      grade: 'A',
      remarks: 'Very Good Performance',
      attendance: 95
    }
  },
  {
    academicYear: '2022-2023',
    class: 'Grade 9',
    status: 'completed',
    overallPercentage: 89.3,
    overallGrade: 'A',
    overallRank: 10,
    quarterlyExam: {
      examId: 'Q1-2022-23',
      examType: 'quarterly',
      examName: 'First Quarterly Examination',
      academicYear: '2022-2023',
      class: 'Grade 9',
      term: 'Term 1',
      conductedDate: '2022-09-18',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 90, theoryTotal: 100, totalMarks: 90, totalPossible: 100, grade: 'A+', remarks: 'Excellent' },
        { subject: 'English', theoryMarks: 88, theoryTotal: 100, totalMarks: 88, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
        { subject: 'Physics', theoryMarks: 83, theoryTotal: 80, practicalMarks: 19, practicalTotal: 20, totalMarks: 102, totalPossible: 100, grade: 'A+', remarks: 'Outstanding' },
        { subject: 'Chemistry', theoryMarks: 80, theoryTotal: 80, practicalMarks: 18, practicalTotal: 20, totalMarks: 98, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
        { subject: 'Biology', theoryMarks: 78, theoryTotal: 80, practicalMarks: 19, practicalTotal: 20, totalMarks: 97, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Social Studies', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
      ],
      totalMarks: 560,
      totalPossible: 600,
      percentage: 93.3,
      rank: 5,
      totalStudents: 115,
      grade: 'A+',
      remarks: 'Outstanding Performance',
      attendance: 99
    },
    halfYearlyExam: {
      examId: 'H1-2022-23',
      examType: 'half-yearly',
      examName: 'Half-Yearly Examination',
      academicYear: '2022-2023',
      class: 'Grade 9',
      term: 'Term 2',
      conductedDate: '2022-12-18',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 87, theoryTotal: 100, totalMarks: 87, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'English', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Physics', theoryMarks: 81, theoryTotal: 80, practicalMarks: 18, practicalTotal: 20, totalMarks: 99, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
        { subject: 'Chemistry', theoryMarks: 77, theoryTotal: 80, practicalMarks: 17, practicalTotal: 20, totalMarks: 94, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Biology', theoryMarks: 75, theoryTotal: 80, practicalMarks: 19, practicalTotal: 20, totalMarks: 94, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Social Studies', theoryMarks: 82, theoryTotal: 100, totalMarks: 82, totalPossible: 100, grade: 'A', remarks: 'Good' },
      ],
      totalMarks: 541,
      totalPossible: 600,
      percentage: 90.2,
      rank: 12,
      totalStudents: 115,
      grade: 'A+',
      remarks: 'Excellent Performance',
      attendance: 97
    },
    yearlyExam: {
      examId: 'Y1-2022-23',
      examType: 'yearly',
      examName: 'Annual Examination',
      academicYear: '2022-2023',
      class: 'Grade 9',
      term: 'Term 3',
      conductedDate: '2023-03-25',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 84, theoryTotal: 100, totalMarks: 84, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'English', theoryMarks: 80, theoryTotal: 100, totalMarks: 80, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Physics', theoryMarks: 78, theoryTotal: 80, practicalMarks: 17, practicalTotal: 20, totalMarks: 95, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Chemistry', theoryMarks: 74, theoryTotal: 80, practicalMarks: 16, practicalTotal: 20, totalMarks: 90, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Biology', theoryMarks: 72, theoryTotal: 80, practicalMarks: 18, practicalTotal: 20, totalMarks: 90, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Social Studies', theoryMarks: 78, theoryTotal: 100, totalMarks: 78, totalPossible: 100, grade: 'B+', remarks: 'Good' },
      ],
      totalMarks: 517,
      totalPossible: 600,
      percentage: 86.2,
      rank: 18,
      totalStudents: 115,
      grade: 'A',
      remarks: 'Good Performance',
      attendance: 94
    }
  },
  {
    academicYear: '2020-2021',
    class: 'Grade 7',
    status: 'completed',
    overallPercentage: 86.8,
    overallGrade: 'A',
    overallRank: 16,
    quarterlyExam: {
      examId: 'Q1-2020-21',
      examType: 'quarterly',
      examName: 'First Quarterly Examination',
      academicYear: '2020-2021',
      class: 'Grade 7',
      term: 'Term 1',
      conductedDate: '2020-09-22',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 82, theoryTotal: 100, totalMarks: 82, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'English', theoryMarks: 80, theoryTotal: 100, totalMarks: 80, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Science', theoryMarks: 75, theoryTotal: 80, practicalMarks: 17, practicalTotal: 20, totalMarks: 92, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Social Studies', theoryMarks: 78, theoryTotal: 100, totalMarks: 78, totalPossible: 100, grade: 'B+', remarks: 'Good' },
        { subject: 'Hindi', theoryMarks: 72, theoryTotal: 100, totalMarks: 72, totalPossible: 100, grade: 'B+', remarks: 'Satisfactory' },
        { subject: 'Computer Science', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
      ],
      totalMarks: 489,
      totalPossible: 600,
      percentage: 81.5,
      rank: 22,
      totalStudents: 105,
      grade: 'A',
      remarks: 'Good Performance',
      attendance: 94
    },
    halfYearlyExam: {
      examId: 'H1-2020-21',
      examType: 'half-yearly',
      examName: 'Half-Yearly Examination',
      academicYear: '2020-2021',
      class: 'Grade 7',
      term: 'Term 2',
      conductedDate: '2020-12-18',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'English', theoryMarks: 83, theoryTotal: 100, totalMarks: 83, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Science', theoryMarks: 78, theoryTotal: 80, practicalMarks: 18, practicalTotal: 20, totalMarks: 96, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Social Studies', theoryMarks: 80, theoryTotal: 100, totalMarks: 80, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Hindi', theoryMarks: 75, theoryTotal: 100, totalMarks: 75, totalPossible: 100, grade: 'B+', remarks: 'Good' },
        { subject: 'Computer Science', theoryMarks: 88, theoryTotal: 100, totalMarks: 88, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
      ],
      totalMarks: 507,
      totalPossible: 600,
      percentage: 84.5,
      rank: 18,
      totalStudents: 105,
      grade: 'A',
      remarks: 'Good Performance',
      attendance: 96
    },
    yearlyExam: {
      examId: 'Y1-2020-21',
      examType: 'yearly',
      examName: 'Annual Examination',
      academicYear: '2020-2021',
      class: 'Grade 7',
      term: 'Term 3',
      conductedDate: '2021-03-30',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 88, theoryTotal: 100, totalMarks: 88, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
        { subject: 'English', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Science', theoryMarks: 80, theoryTotal: 80, practicalMarks: 19, practicalTotal: 20, totalMarks: 99, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
        { subject: 'Social Studies', theoryMarks: 82, theoryTotal: 100, totalMarks: 82, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Hindi', theoryMarks: 78, theoryTotal: 100, totalMarks: 78, totalPossible: 100, grade: 'B+', remarks: 'Good' },
        { subject: 'Computer Science', theoryMarks: 92, theoryTotal: 100, totalMarks: 92, totalPossible: 100, grade: 'A+', remarks: 'Outstanding' },
      ],
      totalMarks: 524,
      totalPossible: 600,
      percentage: 87.3,
      rank: 15,
      totalStudents: 105,
      grade: 'A',
      remarks: 'Very Good Performance',
      attendance: 97
    }
  },
  {
    academicYear: '2019-2020',
    class: 'Grade 6',
    status: 'completed',
    overallPercentage: 85.3,
    overallGrade: 'A',
    overallRank: 18,
    quarterlyExam: {
      examId: 'Q1-2019-20',
      examType: 'quarterly',
      examName: 'First Quarterly Examination',
      academicYear: '2019-2020',
      class: 'Grade 6',
      term: 'Term 1',
      conductedDate: '2019-09-25',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 80, theoryTotal: 100, totalMarks: 80, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'English', theoryMarks: 78, theoryTotal: 100, totalMarks: 78, totalPossible: 100, grade: 'B+', remarks: 'Good' },
        { subject: 'Science', theoryMarks: 72, theoryTotal: 80, practicalMarks: 16, practicalTotal: 20, totalMarks: 88, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Social Studies', theoryMarks: 75, theoryTotal: 100, totalMarks: 75, totalPossible: 100, grade: 'B+', remarks: 'Satisfactory' },
        { subject: 'Hindi', theoryMarks: 70, theoryTotal: 100, totalMarks: 70, totalPossible: 100, grade: 'B', remarks: 'Satisfactory' },
        { subject: 'Computer Science', theoryMarks: 82, theoryTotal: 100, totalMarks: 82, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
      ],
      totalMarks: 473,
      totalPossible: 600,
      percentage: 78.8,
      rank: 25,
      totalStudents: 100,
      grade: 'B+',
      remarks: 'Satisfactory Performance',
      attendance: 92
    },
    halfYearlyExam: {
      examId: 'H1-2019-20',
      examType: 'half-yearly',
      examName: 'Half-Yearly Examination',
      academicYear: '2019-2020',
      class: 'Grade 6',
      term: 'Term 2',
      conductedDate: '2019-12-20',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 83, theoryTotal: 100, totalMarks: 83, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'English', theoryMarks: 80, theoryTotal: 100, totalMarks: 80, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Science', theoryMarks: 75, theoryTotal: 80, practicalMarks: 17, practicalTotal: 20, totalMarks: 92, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Social Studies', theoryMarks: 78, theoryTotal: 100, totalMarks: 78, totalPossible: 100, grade: 'B+', remarks: 'Good' },
        { subject: 'Hindi', theoryMarks: 73, theoryTotal: 100, totalMarks: 73, totalPossible: 100, grade: 'B+', remarks: 'Satisfactory' },
        { subject: 'Computer Science', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
      ],
      totalMarks: 491,
      totalPossible: 600,
      percentage: 81.8,
      rank: 20,
      totalStudents: 100,
      grade: 'A',
      remarks: 'Good Performance',
      attendance: 94
    },
    yearlyExam: {
      examId: 'Y1-2019-20',
      examType: 'yearly',
      examName: 'Annual Examination',
      academicYear: '2019-2020',
      class: 'Grade 6',
      term: 'Term 3',
      conductedDate: '2020-03-15',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 87, theoryTotal: 100, totalMarks: 87, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'English', theoryMarks: 84, theoryTotal: 100, totalMarks: 84, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Science', theoryMarks: 78, theoryTotal: 80, practicalMarks: 18, practicalTotal: 20, totalMarks: 96, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Social Studies', theoryMarks: 80, theoryTotal: 100, totalMarks: 80, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Hindi', theoryMarks: 76, theoryTotal: 100, totalMarks: 76, totalPossible: 100, grade: 'B+', remarks: 'Good' },
        { subject: 'Computer Science', theoryMarks: 88, theoryTotal: 100, totalMarks: 88, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
      ],
      totalMarks: 511,
      totalPossible: 600,
      percentage: 85.2,
      rank: 17,
      totalStudents: 100,
      grade: 'A',
      remarks: 'Good Performance',
      attendance: 96
    }
  },
  {
    academicYear: '2021-2022',
    class: 'Grade 8',
    status: 'completed',
    overallPercentage: 88.5,
    overallGrade: 'A',
    overallRank: 14,
    quarterlyExam: {
      examId: 'Q1-2021-22',
      examType: 'quarterly',
      examName: 'First Quarterly Examination',
      academicYear: '2021-2022',
      class: 'Grade 8',
      term: 'Term 1',
      conductedDate: '2021-09-20',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'English', theoryMarks: 82, theoryTotal: 100, totalMarks: 82, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Science', theoryMarks: 78, theoryTotal: 80, practicalMarks: 18, practicalTotal: 20, totalMarks: 96, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Social Studies', theoryMarks: 80, theoryTotal: 100, totalMarks: 80, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Hindi', theoryMarks: 75, theoryTotal: 100, totalMarks: 75, totalPossible: 100, grade: 'B+', remarks: 'Good' },
        { subject: 'Computer Science', theoryMarks: 88, theoryTotal: 100, totalMarks: 88, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
      ],
      totalMarks: 506,
      totalPossible: 600,
      percentage: 84.3,
      rank: 20,
      totalStudents: 110,
      grade: 'A',
      remarks: 'Good Performance',
      attendance: 96
    },
    halfYearlyExam: {
      examId: 'H1-2021-22',
      examType: 'half-yearly',
      examName: 'Half-Yearly Examination',
      academicYear: '2021-2022',
      class: 'Grade 8',
      term: 'Term 2',
      conductedDate: '2021-12-22',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 88, theoryTotal: 100, totalMarks: 88, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
        { subject: 'English', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Science', theoryMarks: 80, theoryTotal: 80, practicalMarks: 19, practicalTotal: 20, totalMarks: 99, totalPossible: 100, grade: 'A', remarks: 'Excellent' },
        { subject: 'Social Studies', theoryMarks: 83, theoryTotal: 100, totalMarks: 83, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Hindi', theoryMarks: 78, theoryTotal: 100, totalMarks: 78, totalPossible: 100, grade: 'B+', remarks: 'Good' },
        { subject: 'Computer Science', theoryMarks: 92, theoryTotal: 100, totalMarks: 92, totalPossible: 100, grade: 'A+', remarks: 'Outstanding' },
      ],
      totalMarks: 525,
      totalPossible: 600,
      percentage: 87.5,
      rank: 14,
      totalStudents: 110,
      grade: 'A',
      remarks: 'Very Good Performance',
      attendance: 97
    },
    yearlyExam: {
      examId: 'Y1-2021-22',
      examType: 'yearly',
      examName: 'Annual Examination',
      academicYear: '2021-2022',
      class: 'Grade 8',
      term: 'Term 3',
      conductedDate: '2022-03-28',
      subjects: [
        { subject: 'Mathematics', theoryMarks: 90, theoryTotal: 100, totalMarks: 90, totalPossible: 100, grade: 'A+', remarks: 'Excellent' },
        { subject: 'English', theoryMarks: 87, theoryTotal: 100, totalMarks: 87, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Science', theoryMarks: 82, theoryTotal: 80, practicalMarks: 20, practicalTotal: 20, totalMarks: 102, totalPossible: 100, grade: 'A+', remarks: 'Outstanding' },
        { subject: 'Social Studies', theoryMarks: 85, theoryTotal: 100, totalMarks: 85, totalPossible: 100, grade: 'A', remarks: 'Very Good' },
        { subject: 'Hindi', theoryMarks: 80, theoryTotal: 100, totalMarks: 80, totalPossible: 100, grade: 'A', remarks: 'Good' },
        { subject: 'Computer Science', theoryMarks: 95, theoryTotal: 100, totalMarks: 95, totalPossible: 100, grade: 'A+', remarks: 'Outstanding' },
      ],
      totalMarks: 539,
      totalPossible: 600,
      percentage: 89.8,
      rank: 11,
      totalStudents: 110,
      grade: 'A',
      remarks: 'Excellent Performance',
      attendance: 98
    }
  }
]

export const mockFeePayments: FeePayment[] = [
  // Current Year - Grade 10 (2023-2024)
  {
    id: 'FEE-2024-Q1',
    receiptNumber: 'RCP/2024/001',
    term: 'Term 1 (April-June)',
    academicYear: '2023-2024',
    class: 'Grade 10',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Quarterly Tuition', amount: 15000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 1000 },
      { id: '3', category: 'Sports Fee', description: 'Sports Activities', amount: 1500 },
      { id: '4', category: 'Lab Fee', description: 'Science Lab', amount: 2000 },
    ],
    totalAmount: 19500,
    paidAmount: 19500,
    dueAmount: 0,
    status: 'paid',
    dueDate: '2023-04-15',
    paidDate: '2023-04-10',
    paymentMethod: 'online',
    transactionId: 'TXN202304100123',
    remarks: 'Paid on time'
  },
  {
    id: 'FEE-2024-Q2',
    receiptNumber: 'RCP/2024/002',
    term: 'Term 2 (July-September)',
    academicYear: '2023-2024',
    class: 'Grade 10',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Quarterly Tuition', amount: 15000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 1000 },
      { id: '3', category: 'Sports Fee', description: 'Sports Activities', amount: 1500 },
      { id: '4', category: 'Lab Fee', description: 'Science Lab', amount: 2000 },
      { id: '5', category: 'Exam Fee', description: 'Half-Yearly Exam', amount: 2500 },
    ],
    totalAmount: 22000,
    paidAmount: 22000,
    dueAmount: 0,
    status: 'paid',
    dueDate: '2023-07-15',
    paidDate: '2023-07-12',
    paymentMethod: 'card',
    transactionId: 'TXN202307120456',
    remarks: 'Paid on time'
  },
  {
    id: 'FEE-2024-Q3',
    receiptNumber: 'RCP/2024/003',
    term: 'Term 3 (October-December)',
    academicYear: '2023-2024',
    class: 'Grade 10',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Quarterly Tuition', amount: 15000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 1000 },
      { id: '3', category: 'Sports Fee', description: 'Sports Activities', amount: 1500 },
      { id: '4', category: 'Lab Fee', description: 'Science Lab', amount: 2000 },
      { id: '5', category: 'Transport Fee', description: 'Bus Service', amount: 3000 },
    ],
    totalAmount: 22500,
    paidAmount: 15000,
    dueAmount: 7500,
    status: 'partial',
    dueDate: '2023-10-15',
    paidDate: '2023-10-20',
    paymentMethod: 'cash',
    lateFee: 250,
    remarks: 'Partial payment received. Balance pending.'
  },
  {
    id: 'FEE-2024-Q4',
    receiptNumber: 'PENDING',
    term: 'Term 4 (January-March)',
    academicYear: '2023-2024',
    class: 'Grade 10',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Quarterly Tuition', amount: 15000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 1000 },
      { id: '3', category: 'Sports Fee', description: 'Sports Activities', amount: 1500 },
      { id: '4', category: 'Lab Fee', description: 'Science Lab', amount: 2000 },
      { id: '5', category: 'Exam Fee', description: 'Annual Exam', amount: 3000 },
      { id: '6', category: 'Transport Fee', description: 'Bus Service', amount: 3000 },
    ],
    totalAmount: 25500,
    paidAmount: 0,
    dueAmount: 25500,
    status: 'overdue',
    dueDate: '2024-01-15',
    lateFee: 500,
    remarks: 'Payment overdue. Please pay immediately.'
  },
  // Grade 9 (2022-2023)
  {
    id: 'FEE-2023-Q1',
    receiptNumber: 'RCP/2023/001',
    term: 'Term 1 (April-June)',
    academicYear: '2022-2023',
    class: 'Grade 9',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Quarterly Tuition', amount: 14000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 900 },
      { id: '3', category: 'Sports Fee', description: 'Sports Activities', amount: 1400 },
      { id: '4', category: 'Lab Fee', description: 'Science Lab', amount: 1800 },
    ],
    totalAmount: 18100,
    paidAmount: 18100,
    dueAmount: 0,
    status: 'paid',
    dueDate: '2022-04-15',
    paidDate: '2022-04-10',
    paymentMethod: 'online',
    transactionId: 'TXN202204100123',
    remarks: 'Paid on time'
  },
  {
    id: 'FEE-2023-Q2',
    receiptNumber: 'RCP/2023/008',
    term: 'Term 2 (July-September)',
    academicYear: '2022-2023',
    class: 'Grade 9',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Quarterly Tuition', amount: 14000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 900 },
      { id: '3', category: 'Exam Fee', description: 'Half-Yearly Exam', amount: 2400 },
    ],
    totalAmount: 17300,
    paidAmount: 17300,
    dueAmount: 0,
    status: 'paid',
    dueDate: '2022-07-15',
    paidDate: '2022-07-14',
    paymentMethod: 'card',
    transactionId: 'TXN202207140234',
    remarks: 'Paid on time'
  },
  {
    id: 'FEE-2023-Q3',
    receiptNumber: 'RCP/2023/012',
    term: 'Term 3 (October-December)',
    academicYear: '2022-2023',
    class: 'Grade 9',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Quarterly Tuition', amount: 14000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 900 },
      { id: '3', category: 'Sports Fee', description: 'Sports Activities', amount: 1400 },
      { id: '4', category: 'Transport Fee', description: 'Bus Service', amount: 2800 },
    ],
    totalAmount: 19100,
    paidAmount: 19100,
    dueAmount: 0,
    status: 'paid',
    dueDate: '2022-10-15',
    paidDate: '2022-10-12',
    paymentMethod: 'online',
    transactionId: 'TXN202210120456',
    remarks: 'Paid on time'
  },
  {
    id: 'FEE-2023-Q4',
    receiptNumber: 'RCP/2023/015',
    term: 'Term 4 (January-March)',
    academicYear: '2022-2023',
    class: 'Grade 9',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Quarterly Tuition', amount: 14000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 900 },
      { id: '3', category: 'Sports Fee', description: 'Sports Activities', amount: 1400 },
      { id: '4', category: 'Lab Fee', description: 'Science Lab', amount: 1800 },
      { id: '5', category: 'Exam Fee', description: 'Annual Exam', amount: 2800 },
    ],
    totalAmount: 20900,
    paidAmount: 20900,
    dueAmount: 0,
    status: 'paid',
    dueDate: '2023-01-15',
    paidDate: '2023-01-12',
    paymentMethod: 'online',
    transactionId: 'TXN202301120789',
    discount: 500,
    remarks: 'Early bird discount applied'
  },
  // Grade 8 (2021-2022)
  {
    id: 'FEE-2022-ANNUAL',
    receiptNumber: 'RCP/2022/ANNUAL',
    term: 'Annual Fee',
    academicYear: '2021-2022',
    class: 'Grade 8',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Annual Tuition', amount: 50000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 3200 },
      { id: '3', category: 'Sports Fee', description: 'Sports Activities', amount: 5000 },
      { id: '4', category: 'Lab Fee', description: 'Science Lab', amount: 6000 },
      { id: '5', category: 'Exam Fee', description: 'All Exams', amount: 5000 },
      { id: '6', category: 'Transport Fee', description: 'Bus Service', amount: 10000 },
    ],
    totalAmount: 79200,
    paidAmount: 79200,
    dueAmount: 0,
    status: 'paid',
    dueDate: '2021-04-15',
    paidDate: '2021-04-10',
    paymentMethod: 'online',
    transactionId: 'TXN202104100123',
    discount: 1000,
    remarks: 'Full year payment - Early bird discount'
  },
  // Grade 7 (2020-2021)
  {
    id: 'FEE-2021-ANNUAL',
    receiptNumber: 'RCP/2021/ANNUAL',
    term: 'Annual Fee',
    academicYear: '2020-2021',
    class: 'Grade 7',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Annual Tuition', amount: 48000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 3000 },
      { id: '3', category: 'Sports Fee', description: 'Sports Activities', amount: 4800 },
      { id: '4', category: 'Lab Fee', description: 'Science Lab', amount: 5500 },
      { id: '5', category: 'Exam Fee', description: 'All Exams', amount: 4500 },
    ],
    totalAmount: 65800,
    paidAmount: 65800,
    dueAmount: 0,
    status: 'paid',
    dueDate: '2020-04-15',
    paidDate: '2020-04-12',
    paymentMethod: 'cheque',
    transactionId: 'CHQ202004120045',
    remarks: 'Full year payment via cheque'
  },
  // Grade 6 (2019-2020)
  {
    id: 'FEE-2020-ANNUAL',
    receiptNumber: 'RCP/2020/ANNUAL',
    term: 'Annual Fee',
    academicYear: '2019-2020',
    class: 'Grade 6',
    items: [
      { id: '1', category: 'Tuition Fee', description: 'Annual Tuition', amount: 45000 },
      { id: '2', category: 'Library Fee', description: 'Library Access', amount: 2800 },
      { id: '3', category: 'Sports Fee', description: 'Sports Activities', amount: 4500 },
      { id: '4', category: 'Lab Fee', description: 'Science Lab', amount: 5000 },
      { id: '5', category: 'Exam Fee', description: 'All Exams', amount: 4200 },
    ],
    totalAmount: 61500,
    paidAmount: 61500,
    dueAmount: 0,
    status: 'paid',
    dueDate: '2019-04-15',
    paidDate: '2019-04-10',
    paymentMethod: 'cash',
    remarks: 'Full year payment in cash'
  }
]

export const mockFeeStructure: FeeStructure = {
  academicYear: '2023-2024',
  class: 'Grade 10',
  tuitionFee: 60000,
  admissionFee: 5000,
  examFee: 5500,
  libraryFee: 4000,
  sportsFee: 6000,
  labFee: 8000,
  transportFee: 12000,
  otherFees: 2000,
  totalAnnualFee: 102500
}
