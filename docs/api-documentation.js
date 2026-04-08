/**
 * VidhyaKendra School Management System - Complete API Documentation
 * Base URL: https://api.vidhyakendra.com/v1
 * All endpoints require authentication token in header: Authorization: Bearer {token}
 */

// =============================================================================
// 1. AUTHENTICATION & AUTHORIZATION
// =============================================================================

const AUTH_APIS = {
  // Student Login
  studentLogin: {
    method: 'POST',
    url: '/auth/student/login',
    body: {
      email: 'student@example.com',
      password: 'password123',
      instituteCode: 'INST001'
    },
    response: {
      success: true,
      data: {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        refreshToken: 'refresh_token_here',
        user: {
          id: 'STU001',
          name: 'Raj Kumar',
          email: 'raj@example.com',
          role: 'student',
          instituteId: 'INST001',
          class: 'Grade 10',
          section: 'A',
          rollNumber: '101'
        }
      }
    }
  },

  // Teacher/Staff Login
  teacherLogin: {
    method: 'POST',
    url: '/auth/teacher/login',
    body: {
      email: 'teacher@example.com',
      password: 'password123',
      instituteCode: 'INST001'
    },
    response: {
      success: true,
      data: {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        user: {
          id: 'TCH001',
          name: 'Mrs. Sharma',
          email: 'sharma@example.com',
          role: 'teacher',
          instituteId: 'INST001',
          subjects: ['Mathematics', 'Physics']
        }
      }
    }
  },

  // Admin Login
  adminLogin: {
    method: 'POST',
    url: '/auth/admin/login',
    body: {
      email: 'admin@example.com',
      password: 'password123',
      instituteCode: 'INST001'
    },
    response: {
      success: true,
      data: {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        user: {
          id: 'ADM001',
          name: 'Principal Kumar',
          role: 'admin',
          instituteId: 'INST001',
          permissions: ['manage_all']
        }
      }
    }
  },

  // Refresh Token
  refreshToken: {
    method: 'POST',
    url: '/auth/refresh-token',
    body: {
      refreshToken: 'refresh_token_here'
    },
    response: {
      success: true,
      data: {
        token: 'new_access_token',
        refreshToken: 'new_refresh_token'
      }
    }
  },

  // Logout
  logout: {
    method: 'POST',
    url: '/auth/logout',
    body: {},
    response: {
      success: true,
      message: 'Logged out successfully'
    }
  }
}

// =============================================================================
// 2. DASHBOARD APIs
// =============================================================================

const DASHBOARD_APIS = {
  // Get Student Dashboard Summary
  getStudentDashboard: {
    method: 'GET',
    url: '/dashboard/student',
    params: '?studentId=STU001',
    response: {
      success: true,
      data: {
        student: {
          name: 'Raj Kumar',
          class: 'Grade 10',
          section: 'A',
          rollNumber: '101'
        },
        stats: {
          pendingHomework: 3,
          upcomingExams: 2,
          attendancePercentage: 95.5,
          averageGrade: 87.5
        },
        todaySchedule: [
          {
            id: '1',
            subject: 'Mathematics',
            teacher: 'Mrs. Sharma',
            time: '09:00-10:00',
            room: 'Room 101'
          }
        ],
        recentNotices: [],
        upcomingExams: [],
        pendingFees: 25500
      }
    }
  },

  // Get Teacher Dashboard
  getTeacherDashboard: {
    method: 'GET',
    url: '/dashboard/teacher',
    params: '?teacherId=TCH001',
    response: {
      success: true,
      data: {
        teacher: {
          name: 'Mrs. Sharma',
          subjects: ['Mathematics', 'Physics']
        },
        stats: {
          totalClasses: 5,
          todayClasses: 3,
          pendingAssignments: 12,
          studentsCount: 150
        },
        todaySchedule: []
      }
    }
  }
}

// =============================================================================
// 3. STUDENT APIs
// =============================================================================

const STUDENT_APIS = {
  // Get All Students (Admin/Teacher)
  getAllStudents: {
    method: 'GET',
    url: '/students',
    params: '?page=1&limit=20&class=Grade10&section=A&search=raj',
    response: {
      success: true,
      data: {
        students: [
          {
            id: 'STU001',
            studentId: 'STU2024001',
            name: 'Raj Kumar',
            email: 'raj@example.com',
            phone: '+91-9876543210',
            class: 'Grade 10',
            section: 'A',
            rollNumber: '101',
            dateOfBirth: '2008-05-15',
            gender: 'male',
            bloodGroup: 'O+',
            admissionDate: '2019-04-01',
            status: 'active',
            profilePhoto: 'https://example.com/photos/raj.jpg'
          }
        ],
        pagination: {
          total: 150,
          page: 1,
          limit: 20,
          totalPages: 8
        }
      }
    }
  },

  // Get Single Student Details
  getStudentById: {
    method: 'GET',
    url: '/students/:id',
    params: '/students/STU001',
    response: {
      success: true,
      data: {
        id: 'STU001',
        studentId: 'STU2024001',
        name: 'Raj Kumar',
        email: 'raj@example.com',
        phone: '+91-9876543210',
        class: 'Grade 10',
        section: 'A',
        rollNumber: '101',
        dateOfBirth: '2008-05-15',
        gender: 'male',
        bloodGroup: 'O+',
        address: {
          street: '123 Main Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          country: 'India'
        },
        parents: [
          {
            id: 'PAR001',
            name: 'Mr. Kumar',
            relationship: 'father',
            phone: '+91-9876543211',
            email: 'kumar@example.com',
            occupation: 'Engineer'
          }
        ],
        academicHistory: [],
        admissionDate: '2019-04-01',
        status: 'active'
      }
    }
  },

  // Create New Student
  createStudent: {
    method: 'POST',
    url: '/students',
    body: {
      name: 'Raj Kumar',
      email: 'raj@example.com',
      phone: '+91-9876543210',
      password: 'default123',
      class: 'Grade 10',
      section: 'A',
      rollNumber: '101',
      dateOfBirth: '2008-05-15',
      gender: 'male',
      bloodGroup: 'O+',
      address: {
        street: '123 Main Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        country: 'India'
      },
      parents: [
        {
          name: 'Mr. Kumar',
          relationship: 'father',
          phone: '+91-9876543211',
          email: 'kumar@example.com',
          occupation: 'Engineer'
        }
      ],
      admissionDate: '2024-04-01'
    },
    response: {
      success: true,
      message: 'Student created successfully',
      data: {
        id: 'STU001',
        studentId: 'STU2024001'
      }
    }
  },

  // Update Student
  updateStudent: {
    method: 'PUT',
    url: '/students/:id',
    params: '/students/STU001',
    body: {
      phone: '+91-9876543210',
      address: {
        street: '456 New Street',
        city: 'Mumbai'
      }
    },
    response: {
      success: true,
      message: 'Student updated successfully'
    }
  },

  // Delete Student (Soft Delete)
  deleteStudent: {
    method: 'DELETE',
    url: '/students/:id',
    params: '/students/STU001',
    response: {
      success: true,
      message: 'Student deleted successfully'
    }
  }
}

// =============================================================================
// 4. TEACHER APIs
// =============================================================================

const TEACHER_APIS = {
  // Get All Teachers
  getAllTeachers: {
    method: 'GET',
    url: '/teachers',
    params: '?page=1&limit=20&subject=Mathematics&search=sharma',
    response: {
      success: true,
      data: {
        teachers: [
          {
            id: 'TCH001',
            teacherId: 'TCH2024001',
            name: 'Mrs. Sharma',
            email: 'sharma@example.com',
            phone: '+91-9876543210',
            subjects: ['Mathematics', 'Physics'],
            classes: ['Grade 10-A', 'Grade 9-B'],
            qualification: 'M.Sc Mathematics',
            experience: 10,
            joiningDate: '2015-06-01',
            status: 'active'
          }
        ],
        pagination: {
          total: 25,
          page: 1,
          limit: 20,
          totalPages: 2
        }
      }
    }
  },

  // Get Teacher by ID
  getTeacherById: {
    method: 'GET',
    url: '/teachers/:id',
    params: '/teachers/TCH001',
    response: {
      success: true,
      data: {
        id: 'TCH001',
        teacherId: 'TCH2024001',
        name: 'Mrs. Sharma',
        email: 'sharma@example.com',
        phone: '+91-9876543210',
        subjects: ['Mathematics', 'Physics'],
        classes: ['Grade 10-A', 'Grade 9-B'],
        qualification: 'M.Sc Mathematics',
        experience: 10,
        joiningDate: '2015-06-01',
        salary: {
          basic: 50000,
          allowances: 10000,
          total: 60000
        },
        attendancePercentage: 98.5,
        status: 'active'
      }
    }
  },

  // Create Teacher
  createTeacher: {
    method: 'POST',
    url: '/teachers',
    body: {
      name: 'Mrs. Sharma',
      email: 'sharma@example.com',
      phone: '+91-9876543210',
      password: 'default123',
      subjects: ['Mathematics', 'Physics'],
      qualification: 'M.Sc Mathematics',
      experience: 10,
      joiningDate: '2015-06-01',
      salary: {
        basic: 50000,
        allowances: 10000
      }
    },
    response: {
      success: true,
      message: 'Teacher created successfully',
      data: {
        id: 'TCH001',
        teacherId: 'TCH2024001'
      }
    }
  },

  // Update Teacher
  updateTeacher: {
    method: 'PUT',
    url: '/teachers/:id',
    params: '/teachers/TCH001',
    body: {
      phone: '+91-9876543210',
      subjects: ['Mathematics', 'Physics', 'Chemistry']
    },
    response: {
      success: true,
      message: 'Teacher updated successfully'
    }
  }
}

// =============================================================================
// 5. CLASS & SECTION APIs
// =============================================================================

const CLASS_APIS = {
  // Get All Classes
  getAllClasses: {
    method: 'GET',
    url: '/classes',
    params: '?academicYear=2023-2024',
    response: {
      success: true,
      data: {
        classes: [
          {
            id: 'CLS001',
            name: 'Grade 10',
            sections: [
              {
                id: 'SEC001',
                name: 'A',
                classTeacher: 'Mrs. Sharma',
                classTeacherId: 'TCH001',
                studentsCount: 40,
                capacity: 45
              }
            ],
            subjects: ['Mathematics', 'English', 'Physics', 'Chemistry', 'Biology']
          }
        ]
      }
    }
  },

  // Get Class Schedule/Timetable
  getClassTimetable: {
    method: 'GET',
    url: '/classes/:id/timetable',
    params: '/classes/CLS001/timetable?section=A',
    response: {
      success: true,
      data: {
        class: 'Grade 10-A',
        schedule: [
          {
            day: 'Monday',
            periods: [
              {
                period: 1,
                subject: 'Mathematics',
                teacher: 'Mrs. Sharma',
                teacherId: 'TCH001',
                time: '09:00-10:00',
                room: 'Room 101'
              },
              {
                period: 2,
                subject: 'English',
                teacher: 'Mr. Patel',
                teacherId: 'TCH002',
                time: '10:00-11:00',
                room: 'Room 102'
              }
            ]
          }
        ]
      }
    }
  },

  // Create Class
  createClass: {
    method: 'POST',
    url: '/classes',
    body: {
      name: 'Grade 10',
      academicYear: '2023-2024',
      sections: [
        {
          name: 'A',
          classTeacherId: 'TCH001',
          capacity: 45
        }
      ],
      subjects: ['Mathematics', 'English', 'Physics']
    },
    response: {
      success: true,
      message: 'Class created successfully',
      data: {
        id: 'CLS001'
      }
    }
  }
}

// =============================================================================
// 6. HOMEWORK APIs
// =============================================================================

const HOMEWORK_APIS = {
  // Get Student Homework
  getStudentHomework: {
    method: 'GET',
    url: '/homework/student/:studentId',
    params: '/homework/student/STU001?status=pending&page=1&limit=10',
    response: {
      success: true,
      data: {
        homework: [
          {
            id: 'HW001',
            title: 'Chapter 5 Exercise',
            subject: 'Mathematics',
            description: 'Complete all questions from Chapter 5',
            assignedBy: 'Mrs. Sharma',
            assignedById: 'TCH001',
            assignedDate: '2024-01-15',
            dueDate: '2024-01-20',
            status: 'pending',
            priority: 'high',
            attachments: [],
            submission: null
          }
        ],
        pagination: {
          total: 15,
          page: 1,
          limit: 10,
          totalPages: 2
        }
      }
    }
  },

  // Get Teacher Homework
  getTeacherHomework: {
    method: 'GET',
    url: '/homework/teacher/:teacherId',
    params: '/homework/teacher/TCH001?class=Grade10&section=A',
    response: {
      success: true,
      data: {
        homework: [
          {
            id: 'HW001',
            title: 'Chapter 5 Exercise',
            subject: 'Mathematics',
            class: 'Grade 10',
            section: 'A',
            assignedDate: '2024-01-15',
            dueDate: '2024-01-20',
            totalStudents: 40,
            submittedCount: 25,
            pendingCount: 15
          }
        ]
      }
    }
  },

  // Create Homework
  createHomework: {
    method: 'POST',
    url: '/homework',
    body: {
      title: 'Chapter 5 Exercise',
      subject: 'Mathematics',
      description: 'Complete all questions from Chapter 5',
      class: 'Grade 10',
      section: 'A',
      assignedById: 'TCH001',
      dueDate: '2024-01-20',
      priority: 'high',
      attachments: [
        {
          name: 'questions.pdf',
          url: 'https://example.com/files/questions.pdf',
          type: 'pdf'
        }
      ]
    },
    response: {
      success: true,
      message: 'Homework created successfully',
      data: {
        id: 'HW001'
      }
    }
  },

  // Submit Homework
  submitHomework: {
    method: 'POST',
    url: '/homework/:id/submit',
    params: '/homework/HW001/submit',
    body: {
      studentId: 'STU001',
      submissionText: 'My answers here...',
      attachments: [
        {
          name: 'my-answers.pdf',
          url: 'https://example.com/submissions/answers.pdf',
          type: 'pdf'
        }
      ]
    },
    response: {
      success: true,
      message: 'Homework submitted successfully'
    }
  },

  // Grade Homework
  gradeHomework: {
    method: 'POST',
    url: '/homework/:id/grade',
    params: '/homework/HW001/grade',
    body: {
      studentId: 'STU001',
      marks: 95,
      maxMarks: 100,
      feedback: 'Excellent work! Keep it up.',
      gradedBy: 'TCH001'
    },
    response: {
      success: true,
      message: 'Homework graded successfully'
    }
  }
}

// =============================================================================
// 7. EXAM APIs
// =============================================================================

const EXAM_APIS = {
  // Get All Exams
  getAllExams: {
    method: 'GET',
    url: '/exams',
    params: '?class=Grade10&status=upcoming&type=quarterly',
    response: {
      success: true,
      data: {
        exams: [
          {
            id: 'EXM001',
            title: 'Mathematics Mid-Term',
            subject: 'Mathematics',
            class: 'Grade 10',
            section: 'A',
            examType: 'quarterly',
            date: '2024-02-15',
            startTime: '09:00',
            duration: 180,
            totalMarks: 100,
            passingMarks: 35,
            status: 'upcoming',
            questionsCount: 20
          }
        ]
      }
    }
  },

  // Get Exam Details
  getExamById: {
    method: 'GET',
    url: '/exams/:id',
    params: '/exams/EXM001',
    response: {
      success: true,
      data: {
        id: 'EXM001',
        title: 'Mathematics Mid-Term',
        subject: 'Mathematics',
        class: 'Grade 10',
        section: 'A',
        examType: 'quarterly',
        date: '2024-02-15',
        startTime: '09:00',
        duration: 180,
        totalMarks: 100,
        passingMarks: 35,
        instructions: 'Read all questions carefully before answering...',
        status: 'upcoming',
        questions: [
          {
            id: 'Q001',
            type: 'mcq',
            question: 'What is 2 + 2?',
            options: ['3', '4', '5', '6'],
            correctAnswer: 1,
            marks: 1
          },
          {
            id: 'Q002',
            type: 'short',
            question: 'Solve: x + 5 = 10',
            marks: 5
          }
        ]
      }
    }
  },

  // Create Exam
  createExam: {
    method: 'POST',
    url: '/exams',
    body: {
      title: 'Mathematics Mid-Term',
      subject: 'Mathematics',
      class: 'Grade 10',
      section: 'A',
      examType: 'quarterly',
      date: '2024-02-15',
      startTime: '09:00',
      duration: 180,
      totalMarks: 100,
      passingMarks: 35,
      instructions: 'Read all questions carefully...',
      questions: [
        {
          type: 'mcq',
          question: 'What is 2 + 2?',
          options: ['3', '4', '5', '6'],
          correctAnswer: 1,
          marks: 1
        }
      ]
    },
    response: {
      success: true,
      message: 'Exam created successfully',
      data: {
        id: 'EXM001'
      }
    }
  },

  // Start Exam Attempt
  startExamAttempt: {
    method: 'POST',
    url: '/exams/:id/start',
    params: '/exams/EXM001/start',
    body: {
      studentId: 'STU001'
    },
    response: {
      success: true,
      data: {
        attemptId: 'ATT001',
        startTime: '2024-02-15T09:00:00Z',
        endTime: '2024-02-15T12:00:00Z'
      }
    }
  },

  // Submit Exam Answers
  submitExamAnswers: {
    method: 'POST',
    url: '/exams/:examId/submit',
    params: '/exams/EXM001/submit',
    body: {
      attemptId: 'ATT001',
      studentId: 'STU001',
      answers: [
        {
          questionId: 'Q001',
          answer: 1
        },
        {
          questionId: 'Q002',
          answer: 'x = 5'
        }
      ]
    },
    response: {
      success: true,
      message: 'Exam submitted successfully',
      data: {
        attemptId: 'ATT001',
        submittedAt: '2024-02-15T11:30:00Z'
      }
    }
  },

  // Get Student Exam Result
  getExamResult: {
    method: 'GET',
    url: '/exams/:examId/result/:studentId',
    params: '/exams/EXM001/result/STU001',
    response: {
      success: true,
      data: {
        examId: 'EXM001',
        studentId: 'STU001',
        attemptId: 'ATT001',
        marksObtained: 85,
        totalMarks: 100,
        percentage: 85,
        grade: 'A',
        rank: 5,
        totalStudents: 40,
        status: 'pass',
        submittedAt: '2024-02-15T11:30:00Z'
      }
    }
  }
}

// =============================================================================
// 8. ATTENDANCE APIs
// =============================================================================

const ATTENDANCE_APIS = {
  // Get Student Attendance
  getStudentAttendance: {
    method: 'GET',
    url: '/attendance/student/:studentId',
    params: '/attendance/student/STU001?startDate=2024-01-01&endDate=2024-01-31&view=monthly',
    response: {
      success: true,
      data: {
        student: {
          id: 'STU001',
          name: 'Raj Kumar',
          class: 'Grade 10',
          section: 'A'
        },
        summary: {
          totalDays: 22,
          presentDays: 20,
          absentDays: 1,
          lateDays: 1,
          excusedDays: 0,
          percentage: 90.9
        },
        records: [
          {
            date: '2024-01-15',
            status: 'present',
            markedBy: 'TCH001',
            markedAt: '2024-01-15T09:00:00Z'
          },
          {
            date: '2024-01-16',
            status: 'absent',
            reason: 'Sick Leave',
            markedBy: 'TCH001'
          }
        ]
      }
    }
  },

  // Get Class Attendance
  getClassAttendance: {
    method: 'GET',
    url: '/attendance/class/:classId',
    params: '/attendance/class/CLS001?section=A&date=2024-01-15',
    response: {
      success: true,
      data: {
        class: 'Grade 10',
        section: 'A',
        date: '2024-01-15',
        totalStudents: 40,
        presentCount: 38,
        absentCount: 2,
        students: [
          {
            studentId: 'STU001',
            name: 'Raj Kumar',
            rollNumber: '101',
            status: 'present',
            markedAt: '2024-01-15T09:00:00Z'
          }
        ]
      }
    }
  },

  // Mark Attendance
  markAttendance: {
    method: 'POST',
    url: '/attendance/mark',
    body: {
      date: '2024-01-15',
      class: 'Grade 10',
      section: 'A',
      markedBy: 'TCH001',
      attendance: [
        {
          studentId: 'STU001',
          status: 'present'
        },
        {
          studentId: 'STU002',
          status: 'absent',
          reason: 'Sick Leave'
        }
      ]
    },
    response: {
      success: true,
      message: 'Attendance marked successfully'
    }
  },

  // Get Attendance Summary (Monthly/Yearly)
  getAttendanceSummary: {
    method: 'GET',
    url: '/attendance/summary',
    params: '?studentId=STU001&year=2023-2024&type=yearly',
    response: {
      success: true,
      data: {
        studentId: 'STU001',
        academicYear: '2023-2024',
        monthly: [
          {
            month: 'January',
            year: 2024,
            totalDays: 22,
            presentDays: 20,
            absentDays: 1,
            lateDays: 1,
            percentage: 90.9
          }
        ],
        yearly: {
          totalDays: 180,
          presentDays: 165,
          absentDays: 10,
          lateDays: 5,
          percentage: 91.7
        }
      }
    }
  }
}

// =============================================================================
// 9. FEES APIs
// =============================================================================

const FEE_APIS = {
  // Get Student Fee Details
  getStudentFees: {
    method: 'GET',
    url: '/fees/student/:studentId',
    params: '/fees/student/STU001?academicYear=2023-2024',
    response: {
      success: true,
      data: {
        student: {
          id: 'STU001',
          name: 'Raj Kumar',
          class: 'Grade 10',
          section: 'A'
        },
        feeStructure: {
          academicYear: '2023-2024',
          totalAnnualFee: 102500,
          breakdown: {
            tuitionFee: 60000,
            admissionFee: 5000,
            examFee: 5500,
            libraryFee: 4000,
            sportsFee: 6000,
            labFee: 8000,
            transportFee: 12000,
            otherFees: 2000
          }
        },
        payments: [
          {
            id: 'PAY001',
            receiptNumber: 'RCP/2024/001',
            term: 'Term 1',
            amount: 19500,
            paidAmount: 19500,
            dueAmount: 0,
            status: 'paid',
            dueDate: '2023-04-15',
            paidDate: '2023-04-10',
            paymentMethod: 'online',
            transactionId: 'TXN202304100123'
          },
          {
            id: 'PAY002',
            receiptNumber: 'PENDING',
            term: 'Term 4',
            amount: 25500,
            paidAmount: 0,
            dueAmount: 25500,
            status: 'overdue',
            dueDate: '2024-01-15',
            lateFee: 500
          }
        ],
        summary: {
          totalFees: 102500,
          totalPaid: 64000,
          totalDue: 38500,
          overdueAmount: 26000
        }
      }
    }
  },

  // Get All Fee Payments (History)
  getFeeHistory: {
    method: 'GET',
    url: '/fees/history/:studentId',
    params: '/fees/history/STU001?fromYear=2019-2020&toYear=2023-2024',
    response: {
      success: true,
      data: {
        studentId: 'STU001',
        yearWiseFees: [
          {
            academicYear: '2023-2024',
            class: 'Grade 10',
            totalFees: 102500,
            paidAmount: 64000,
            status: 'partial'
          },
          {
            academicYear: '2022-2023',
            class: 'Grade 9',
            totalFees: 75400,
            paidAmount: 75400,
            status: 'paid'
          }
        ]
      }
    }
  },

  // Create Fee Payment
  createFeePayment: {
    method: 'POST',
    url: '/fees/payment',
    body: {
      studentId: 'STU001',
      academicYear: '2023-2024',
      term: 'Term 4',
      amount: 25500,
      paymentMethod: 'online',
      transactionId: 'TXN202401150456',
      items: [
        {
          category: 'Tuition Fee',
          description: 'Quarterly Tuition',
          amount: 15000
        },
        {
          category: 'Exam Fee',
          description: 'Annual Exam',
          amount: 3000
        }
      ]
    },
    response: {
      success: true,
      message: 'Payment recorded successfully',
      data: {
        paymentId: 'PAY003',
        receiptNumber: 'RCP/2024/003',
        receiptUrl: 'https://example.com/receipts/RCP2024003.pdf'
      }
    }
  },

  // Generate Fee Receipt
  generateFeeReceipt: {
    method: 'GET',
    url: '/fees/receipt/:paymentId',
    params: '/fees/receipt/PAY001',
    response: {
      success: true,
      data: {
        receiptNumber: 'RCP/2024/001',
        pdfUrl: 'https://example.com/receipts/RCP2024001.pdf',
        student: {
          name: 'Raj Kumar',
          class: 'Grade 10-A',
          rollNumber: '101'
        },
        payment: {
          amount: 19500,
          paidDate: '2023-04-10',
          paymentMethod: 'online',
          transactionId: 'TXN202304100123'
        }
      }
    }
  }
}

// =============================================================================
// 10. ACADEMIC RESULTS APIs
// =============================================================================

const ACADEMIC_APIS = {
  // Get Student Academic Results
  getStudentResults: {
    method: 'GET',
    url: '/academics/results/:studentId',
    params: '/academics/results/STU001?academicYear=2023-2024',
    response: {
      success: true,
      data: {
        studentId: 'STU001',
        name: 'Raj Kumar',
        class: 'Grade 10',
        academicYear: '2023-2024',
        results: [
          {
            examId: 'EXM001',
            examType: 'quarterly',
            examName: 'First Quarterly Examination',
            conductedDate: '2023-09-15',
            subjects: [
              {
                subject: 'Mathematics',
                theoryMarks: 88,
                theoryTotal: 100,
                practicalMarks: null,
                practicalTotal: null,
                totalMarks: 88,
                totalPossible: 100,
                grade: 'A',
                remarks: 'Excellent'
              },
              {
                subject: 'Physics',
                theoryMarks: 82,
                theoryTotal: 80,
                practicalMarks: 18,
                practicalTotal: 20,
                totalMarks: 100,
                totalPossible: 100,
                grade: 'A',
                remarks: 'Good Performance'
              }
            ],
            totalMarks: 552,
            totalPossible: 600,
            percentage: 92.0,
            grade: 'A+',
            rank: 8,
            totalStudents: 120,
            remarks: 'Excellent Performance'
          }
        ],
        overallSummary: {
          averagePercentage: 87.5,
          overallGrade: 'A',
          overallRank: 12
        }
      }
    }
  },

  // Get Academic History (All Years)
  getAcademicHistory: {
    method: 'GET',
    url: '/academics/history/:studentId',
    params: '/academics/history/STU001',
    response: {
      success: true,
      data: {
        studentId: 'STU001',
        academicHistory: [
          {
            academicYear: '2023-2024',
            class: 'Grade 10',
            quarterlyPercentage: 92.0,
            halfYearlyPercentage: 88.7,
            yearlyPercentage: null,
            overallPercentage: 87.5,
            overallGrade: 'A',
            status: 'ongoing'
          },
          {
            academicYear: '2022-2023',
            class: 'Grade 9',
            quarterlyPercentage: 93.3,
            halfYearlyPercentage: 90.2,
            yearlyPercentage: 86.2,
            overallPercentage: 89.3,
            overallGrade: 'A',
            status: 'completed'
          }
        ]
      }
    }
  },

  // Publish Results
  publishResults: {
    method: 'POST',
    url: '/academics/results/publish',
    body: {
      examId: 'EXM001',
      class: 'Grade 10',
      section: 'A',
      results: [
        {
          studentId: 'STU001',
          subjects: [
            {
              subject: 'Mathematics',
              theoryMarks: 88,
              practicalMarks: null,
              totalMarks: 88,
              grade: 'A'
            }
          ],
          totalMarks: 552,
          percentage: 92.0,
          rank: 8
        }
      ]
    },
    response: {
      success: true,
      message: 'Results published successfully'
    }
  }
}

// =============================================================================
// 11. NOTICES APIs
// =============================================================================

const NOTICE_APIS = {
  // Get All Notices
  getAllNotices: {
    method: 'GET',
    url: '/notices',
    params: '?type=general&priority=high&page=1&limit=10',
    response: {
      success: true,
      data: {
        notices: [
          {
            id: 'NOT001',
            title: 'School Holiday Notice',
            content: 'School will remain closed on 26th January for Republic Day.',
            type: 'general',
            priority: 'high',
            targetAudience: ['students', 'teachers', 'parents'],
            attachments: [],
            publishedBy: 'Principal',
            publishedDate: '2024-01-15',
            expiryDate: '2024-01-27',
            status: 'active'
          }
        ],
        pagination: {
          total: 45,
          page: 1,
          limit: 10,
          totalPages: 5
        }
      }
    }
  },

  // Create Notice
  createNotice: {
    method: 'POST',
    url: '/notices',
    body: {
      title: 'School Holiday Notice',
      content: 'School will remain closed on 26th January...',
      type: 'general',
      priority: 'high',
      targetAudience: ['students', 'teachers', 'parents'],
      classes: ['all'],
      publishedBy: 'ADM001',
      publishDate: '2024-01-15',
      expiryDate: '2024-01-27',
      attachments: []
    },
    response: {
      success: true,
      message: 'Notice created successfully',
      data: {
        id: 'NOT001'
      }
    }
  },

  // Delete Notice
  deleteNotice: {
    method: 'DELETE',
    url: '/notices/:id',
    params: '/notices/NOT001',
    response: {
      success: true,
      message: 'Notice deleted successfully'
    }
  }
}

// =============================================================================
// 12. SUBSCRIPTION APIs (Super Admin)
// =============================================================================

const SUBSCRIPTION_APIS = {
  // Get All Subscription Plans
  getSubscriptionPlans: {
    method: 'GET',
    url: '/subscriptions/plans',
    params: '',
    response: {
      success: true,
      data: {
        plans: [
          {
            id: 'PLAN001',
            name: 'Basic',
            description: 'For small schools up to 500 students',
            features: [
              'Student Management',
              'Teacher Management',
              'Attendance Tracking',
              'Basic Reports'
            ],
            pricing: [
              {
                studentRange: '0-100',
                monthlyPrice: 2999,
                annualPrice: 29990
              },
              {
                studentRange: '101-500',
                monthlyPrice: 5999,
                annualPrice: 59990
              }
            ],
            status: 'active'
          }
        ]
      }
    }
  },

  // Get Institute Subscription
  getInstituteSubscription: {
    method: 'GET',
    url: '/subscriptions/institute/:instituteId',
    params: '/subscriptions/institute/INST001',
    response: {
      success: true,
      data: {
        instituteId: 'INST001',
        instituteName: 'ABC School',
        subscription: {
          planId: 'PLAN001',
          planName: 'Basic',
          variant: '101-500 Students',
          startDate: '2024-01-01',
          endDate: '2025-01-01',
          status: 'active',
          autoRenew: true,
          paymentHistory: [
            {
              id: 'SUBPAY001',
              amount: 59990,
              paidDate: '2024-01-01',
              invoiceUrl: 'https://example.com/invoices/INV001.pdf'
            }
          ]
        },
        usage: {
          totalStudents: 450,
          totalTeachers: 25,
          storageUsed: '2.5 GB',
          storageLimit: '5 GB'
        }
      }
    }
  },

  // Create Subscription
  createSubscription: {
    method: 'POST',
    url: '/subscriptions/create',
    body: {
      instituteId: 'INST001',
      planId: 'PLAN001',
      variantId: 'VAR001',
      billingCycle: 'annual',
      startDate: '2024-01-01',
      autoRenew: true,
      paymentDetails: {
        amount: 59990,
        paymentMethod: 'online',
        transactionId: 'TXN2024010112345'
      }
    },
    response: {
      success: true,
      message: 'Subscription created successfully',
      data: {
        subscriptionId: 'SUB001',
        invoiceUrl: 'https://example.com/invoices/INV001.pdf'
      }
    }
  },

  // Renew Subscription
  renewSubscription: {
    method: 'POST',
    url: '/subscriptions/:id/renew',
    params: '/subscriptions/SUB001/renew',
    body: {
      billingCycle: 'annual',
      paymentDetails: {
        amount: 59990,
        paymentMethod: 'online',
        transactionId: 'TXN2024010112345'
      }
    },
    response: {
      success: true,
      message: 'Subscription renewed successfully',
      data: {
        newEndDate: '2026-01-01'
      }
    }
  }
}

// =============================================================================
// 13. LIBRARY APIs (Additional Module)
// =============================================================================

const LIBRARY_APIS = {
  // Get All Books
  getAllBooks: {
    method: 'GET',
    url: '/library/books',
    params: '?search=physics&category=textbook&available=true',
    response: {
      success: true,
      data: {
        books: [
          {
            id: 'BOOK001',
            isbn: '978-0-123456-78-9',
            title: 'Physics for Class 10',
            author: 'Dr. Sharma',
            publisher: 'NCERT',
            category: 'textbook',
            totalCopies: 50,
            availableCopies: 45,
            issuedCopies: 5,
            status: 'available'
          }
        ]
      }
    }
  },

  // Issue Book
  issueBook: {
    method: 'POST',
    url: '/library/issue',
    body: {
      bookId: 'BOOK001',
      studentId: 'STU001',
      issuedBy: 'LIB001',
      issueDate: '2024-01-15',
      dueDate: '2024-01-29'
    },
    response: {
      success: true,
      message: 'Book issued successfully',
      data: {
        issueId: 'ISS001',
        dueDate: '2024-01-29'
      }
    }
  },

  // Return Book
  returnBook: {
    method: 'POST',
    url: '/library/return',
    body: {
      issueId: 'ISS001',
      returnDate: '2024-01-28',
      condition: 'good',
      lateFee: 0
    },
    response: {
      success: true,
      message: 'Book returned successfully'
    }
  },

  // Get Student Book History
  getStudentBookHistory: {
    method: 'GET',
    url: '/library/history/:studentId',
    params: '/library/history/STU001',
    response: {
      success: true,
      data: {
        history: [
          {
            issueId: 'ISS001',
            bookTitle: 'Physics for Class 10',
            issueDate: '2024-01-15',
            dueDate: '2024-01-29',
            returnDate: '2024-01-28',
            status: 'returned',
            lateFee: 0
          }
        ]
      }
    }
  }
}

// =============================================================================
// 14. TRANSPORT APIs (Additional Module)
// =============================================================================

const TRANSPORT_APIS = {
  // Get All Routes
  getAllRoutes: {
    method: 'GET',
    url: '/transport/routes',
    params: '',
    response: {
      success: true,
      data: {
        routes: [
          {
            id: 'ROUTE001',
            routeNumber: 'R-01',
            routeName: 'Andheri - School',
            busNumber: 'MH-02-AB-1234',
            driverName: 'Mr. Kumar',
            driverPhone: '+91-9876543210',
            stops: [
              {
                id: 'STOP001',
                name: 'Andheri Station',
                arrivalTime: '07:00',
                order: 1
              },
              {
                id: 'STOP002',
                name: 'Market Square',
                arrivalTime: '07:15',
                order: 2
              }
            ],
            studentsCount: 35,
            capacity: 40,
            status: 'active'
          }
        ]
      }
    }
  },

  // Get Student Transport Details
  getStudentTransport: {
    method: 'GET',
    url: '/transport/student/:studentId',
    params: '/transport/student/STU001',
    response: {
      success: true,
      data: {
        studentId: 'STU001',
        assigned: true,
        route: {
          routeNumber: 'R-01',
          routeName: 'Andheri - School',
          busNumber: 'MH-02-AB-1234',
          driverName: 'Mr. Kumar',
          driverPhone: '+91-9876543210'
        },
        pickupStop: {
          name: 'Andheri Station',
          time: '07:00'
        },
        dropStop: {
          name: 'Andheri Station',
          time: '15:30'
        },
        monthlyFee: 3000
      }
    }
  }
}

// =============================================================================
// UTILITY - Error Responses
// =============================================================================

const ERROR_RESPONSES = {
  // 400 - Bad Request
  badRequest: {
    success: false,
    error: {
      code: 'BAD_REQUEST',
      message: 'Invalid request data',
      details: {
        field: 'email',
        message: 'Invalid email format'
      }
    }
  },

  // 401 - Unauthorized
  unauthorized: {
    success: false,
    error: {
      code: 'UNAUTHORIZED',
      message: 'Authentication required. Please login.'
    }
  },

  // 403 - Forbidden
  forbidden: {
    success: false,
    error: {
      code: 'FORBIDDEN',
      message: 'You do not have permission to access this resource'
    }
  },

  // 404 - Not Found
  notFound: {
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Resource not found'
    }
  },

  // 500 - Internal Server Error
  serverError: {
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred. Please try again later.'
    }
  }
}

// =============================================================================
// EXPORT ALL APIs
// =============================================================================

module.exports = {
  AUTH_APIS,
  DASHBOARD_APIS,
  STUDENT_APIS,
  TEACHER_APIS,
  CLASS_APIS,
  HOMEWORK_APIS,
  EXAM_APIS,
  ATTENDANCE_APIS,
  FEE_APIS,
  ACADEMIC_APIS,
  NOTICE_APIS,
  SUBSCRIPTION_APIS,
  LIBRARY_APIS,
  TRANSPORT_APIS,
  ERROR_RESPONSES
}

/**
 * USAGE EXAMPLE:
 * 
 * // Fetch student homework
 * const response = await fetch('https://api.vidhyakendra.com/v1/homework/student/STU001?status=pending', {
 *   method: 'GET',
 *   headers: {
 *     'Authorization': 'Bearer YOUR_TOKEN_HERE',
 *     'Content-Type': 'application/json'
 *   }
 * });
 * const data = await response.json();
 * 
 * // Create homework
 * const response = await fetch('https://api.vidhyakendra.com/v1/homework', {
 *   method: 'POST',
 *   headers: {
 *     'Authorization': 'Bearer YOUR_TOKEN_HERE',
 *     'Content-Type': 'application/json'
 *   },
 *   body: JSON.stringify({
 *     title: 'Chapter 5 Exercise',
 *     subject: 'Mathematics',
 *     description: 'Complete all questions',
 *     class: 'Grade 10',
 *     section: 'A',
 *     dueDate: '2024-01-20'
 *   })
 * });
 */
