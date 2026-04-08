// ============================================================================
// VIDHYAKENDRA - SCHEMA UPDATES & MISSING TABLES
// Additional collections and improvements for complete functionality
// ============================================================================
use vidhyaKendra_db;

// ============================================================================
// MODULE 8A: EXAM QUESTIONS & ATTEMPTS (MISSING COLLECTIONS)
// ============================================================================

// 8.1 Exam Questions Bank
db.createCollection("exam_questions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["exam_schedule_id", "question_number", "question_type", "question_text", "marks", "created_at"],
      properties: {
        exam_schedule_id: { bsonType: "objectId", description: "FK → exam_schedules._id" },
        question_number: { bsonType: "int", minimum: 1 },
        question_type: { bsonType: "string", enum: ["mcq", "short_answer", "long_answer", "true_false", "fill_blank"] },
        question_text: { bsonType: "string" },
        marks: { bsonType: "int", minimum: 1 },
        negative_marks: { bsonType: ["decimal", "null"], description: "For MCQ negative marking" },
        
        // MCQ Specific Fields
        options: {
          bsonType: ["array", "null"],
          items: {
            bsonType: "object",
            required: ["id", "text"],
            properties: {
              id: { bsonType: "string", description: "A, B, C, D" },
              text: { bsonType: "string" },
              is_correct: { bsonType: ["bool", "null"] }
            }
          }
        },
        correct_answer: { bsonType: ["string", "null"], description: "For MCQ: A/B/C/D, For True/False: true/false" },
        
        // Text Answer Fields
        answer_max_length: { bsonType: ["int", "null"], description: "Character limit for text answers" },
        answer_keywords: { bsonType: ["array", "null"], items: { bsonType: "string" }, description: "Expected keywords in answer" },
        
        // Media
        image_url: { bsonType: ["string", "null"] },
        attachment_urls: { bsonType: ["array", "null"], items: { bsonType: "string" } },
        
        // Metadata
        difficulty_level: { bsonType: ["string", "null"], enum: ["easy", "medium", "hard", null] },
        subject_id: { bsonType: ["objectId", "null"] },
        topic: { bsonType: ["string", "null"] },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.exam_questions.createIndex({ exam_schedule_id: 1, question_number: 1 }, { unique: true });
db.exam_questions.createIndex({ exam_schedule_id: 1, question_type: 1 });
db.exam_questions.createIndex({ subject_id: 1, difficulty_level: 1 });

// 8.2 Student Exam Attempts
db.createCollection("student_exam_attempts", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["exam_schedule_id", "student_id", "attempt_number", "status", "started_at", "created_at"],
      properties: {
        exam_schedule_id: { bsonType: "objectId" },
        student_id: { bsonType: "objectId" },
        attempt_number: { bsonType: "int", minimum: 1, description: "1st attempt, 2nd attempt if retake allowed" },
        
        status: { 
          bsonType: "string", 
          enum: ["not_started", "in_progress", "submitted", "auto_submitted", "evaluated", "cancelled"] 
        },
        
        started_at: { bsonType: "date" },
        submitted_at: { bsonType: ["date", "null"] },
        time_taken_minutes: { bsonType: ["int", "null"], description: "Total time taken" },
        
        // Results
        total_questions: { bsonType: ["int", "null"] },
        attempted_questions: { bsonType: ["int", "null"] },
        correct_answers: { bsonType: ["int", "null"] },
        wrong_answers: { bsonType: ["int", "null"] },
        
        marks_obtained: { bsonType: ["decimal", "null"] },
        total_marks: { bsonType: ["decimal", "null"] },
        percentage: { bsonType: ["decimal", "null"] },
        grade: { bsonType: ["string", "null"] },
        
        rank: { bsonType: ["int", "null"] },
        total_students_appeared: { bsonType: ["int", "null"] },
        
        // Additional Info
        ip_address: { bsonType: ["string", "null"] },
        browser_info: { bsonType: ["string", "null"] },
        device_info: { bsonType: ["string", "null"] },
        tab_switches: { bsonType: ["int", "null"], description: "Count of tab switches during exam" },
        
        is_evaluated: { bsonType: "bool", description: "Default: false" },
        evaluated_at: { bsonType: ["date", "null"] },
        evaluated_by: { bsonType: ["objectId", "null"], description: "Teacher ID" },
        
        teacher_remarks: { bsonType: ["string", "null"] },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_exam_attempts.createIndex({ exam_schedule_id: 1, student_id: 1, attempt_number: 1 }, { unique: true });
db.student_exam_attempts.createIndex({ student_id: 1, status: 1 });
db.student_exam_attempts.createIndex({ exam_schedule_id: 1, status: 1 });

// 8.3 Student Exam Answers
db.createCollection("student_exam_answers", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["attempt_id", "question_id", "created_at"],
      properties: {
        attempt_id: { bsonType: "objectId", description: "FK → student_exam_attempts._id" },
        question_id: { bsonType: "objectId", description: "FK → exam_questions._id" },
        
        // Answer Data
        selected_option: { bsonType: ["string", "null"], description: "For MCQ: A/B/C/D" },
        text_answer: { bsonType: ["string", "null"], description: "For text-based questions" },
        attachment_urls: { bsonType: ["array", "null"], items: { bsonType: "string" } },
        
        // Evaluation
        is_correct: { bsonType: ["bool", "null"] },
        marks_obtained: { bsonType: ["decimal", "null"] },
        max_marks: { bsonType: ["decimal", "null"] },
        
        is_attempted: { bsonType: "bool", description: "Default: true" },
        is_marked_for_review: { bsonType: "bool", description: "Default: false" },
        
        time_spent_seconds: { bsonType: ["int", "null"] },
        answered_at: { bsonType: ["date", "null"] },
        
        teacher_feedback: { bsonType: ["string", "null"] },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_exam_answers.createIndex({ attempt_id: 1, question_id: 1 }, { unique: true });
db.student_exam_answers.createIndex({ attempt_id: 1 });

// ============================================================================
// MODULE 8B: ACADEMIC RESULTS & REPORT CARDS
// ============================================================================

// 8.4 Academic Year Results (Report Cards)
db.createCollection("student_academic_results", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "academic_year", "class_id", "exam_type", "result_status", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        academic_year: { bsonType: "string", description: "2023-2024" },
        class_id: { bsonType: "objectId" },
        section_id: { bsonType: ["objectId", "null"] },
        
        exam_type: { 
          bsonType: "string", 
          enum: ["quarterly", "half_yearly", "annual", "final", "pre_board", "board"] 
        },
        exam_name: { bsonType: "string", description: "First Quarterly Examination" },
        term: { bsonType: ["string", "null"], description: "Term 1, Term 2, etc." },
        
        conducted_date: { bsonType: ["date", "null"] },
        result_declared_date: { bsonType: ["date", "null"] },
        
        // Subject-wise Results Array
        subject_results: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["subject_id", "subject_name"],
            properties: {
              subject_id: { bsonType: "objectId" },
              subject_name: { bsonType: "string" },
              
              theory_marks_obtained: { bsonType: ["decimal", "null"] },
              theory_max_marks: { bsonType: ["decimal", "null"] },
              
              practical_marks_obtained: { bsonType: ["decimal", "null"] },
              practical_max_marks: { bsonType: ["decimal", "null"] },
              
              total_marks_obtained: { bsonType: "decimal" },
              total_max_marks: { bsonType: "decimal" },
              
              percentage: { bsonType: ["decimal", "null"] },
              grade: { bsonType: ["string", "null"], description: "A+, A, B+, etc." },
              grade_points: { bsonType: ["decimal", "null"] },
              
              pass_fail_status: { bsonType: "string", enum: ["pass", "fail", "absent", "pending"] },
              
              remarks: { bsonType: ["string", "null"], description: "Excellent, Good, Needs Improvement" },
              teacher_id: { bsonType: ["objectId", "null"] }
            }
          }
        },
        
        // Overall Results
        total_marks_obtained: { bsonType: ["decimal", "null"] },
        total_max_marks: { bsonType: ["decimal", "null"] },
        overall_percentage: { bsonType: ["decimal", "null"] },
        overall_grade: { bsonType: ["string", "null"] },
        cgpa: { bsonType: ["decimal", "null"] },
        
        rank_in_class: { bsonType: ["int", "null"] },
        total_students: { bsonType: ["int", "null"] },
        
        result_status: { 
          bsonType: "string", 
          enum: ["pass", "fail", "promoted", "detained", "pending", "compartment"] 
        },
        
        // Attendance
        attendance_percentage: { bsonType: ["decimal", "null"] },
        total_working_days: { bsonType: ["int", "null"] },
        days_present: { bsonType: ["int", "null"] },
        
        // Additional Info
        principal_remarks: { bsonType: ["string", "null"] },
        class_teacher_remarks: { bsonType: ["string", "null"] },
        
        co_curricular_grades: {
          bsonType: ["object", "null"],
          properties: {
            sports: { bsonType: ["string", "null"] },
            arts: { bsonType: ["string", "null"] },
            discipline: { bsonType: ["string", "null"] },
            punctuality: { bsonType: ["string", "null"] }
          }
        },
        
        next_class_promotion: { bsonType: ["objectId", "null"], description: "If promoted to next class" },
        
        report_card_url: { bsonType: ["string", "null"], description: "PDF URL of generated report card" },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.student_academic_results.createIndex({ student_id: 1, academic_year: 1, exam_type: 1 });
db.student_academic_results.createIndex({ academic_year: 1, class_id: 1 });
db.student_academic_results.createIndex({ result_status: 1 });

// ============================================================================
// MODULE 4A: STUDENT ADDITIONAL TABLES
// ============================================================================

// 4.1 Student Promotion History
db.createCollection("student_promotion_history", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "from_academic_year", "from_class_id", "to_academic_year", "to_class_id", "promotion_status", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        
        from_academic_year: { bsonType: "string" },
        from_class_id: { bsonType: "objectId" },
        from_section_id: { bsonType: ["objectId", "null"] },
        
        to_academic_year: { bsonType: "string" },
        to_class_id: { bsonType: "objectId" },
        to_section_id: { bsonType: ["objectId", "null"] },
        
        promotion_status: { 
          bsonType: "string", 
          enum: ["promoted", "detained", "passed_out", "transferred", "left_school"] 
        },
        
        promotion_date: { bsonType: ["date", "null"] },
        
        final_percentage: { bsonType: ["decimal", "null"] },
        final_grade: { bsonType: ["string", "null"] },
        final_rank: { bsonType: ["int", "null"] },
        
        remarks: { bsonType: ["string", "null"] },
        approved_by: { bsonType: ["objectId", "null"] },
        
        created_at: { bsonType: "date" },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.student_promotion_history.createIndex({ student_id: 1, to_academic_year: 1 });
db.student_promotion_history.createIndex({ from_class_id: 1, to_class_id: 1 });

// 4.2 Student Parents/Guardians
db.createCollection("student_parents", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "relationship", "full_name", "mobile_number", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        relationship: { 
          bsonType: "string", 
          enum: ["father", "mother", "guardian", "grandfather", "grandmother", "uncle", "aunt", "sibling", "other"] 
        },
        
        full_name: { bsonType: "string" },
        email: { bsonType: ["string", "null"] },
        mobile_number: { bsonType: "string" },
        alternate_mobile: { bsonType: ["string", "null"] },
        
        occupation: { bsonType: ["string", "null"] },
        designation: { bsonType: ["string", "null"] },
        annual_income: { bsonType: ["decimal", "null"] },
        
        qualification: { bsonType: ["string", "null"] },
        
        address_same_as_student: { bsonType: "bool", description: "Default: true" },
        address: { bsonType: ["string", "null"] },
        
        is_primary_contact: { bsonType: "bool", description: "Default: false" },
        can_pick_student: { bsonType: "bool", description: "Default: true" },
        
        emergency_contact: { bsonType: "bool", description: "Default: false" },
        
        photo_url: { bsonType: ["string", "null"] },
        id_proof_type: { bsonType: ["string", "null"] },
        id_proof_number: { bsonType: ["string", "null"] },
        id_proof_url: { bsonType: ["string", "null"] },
        
        status: { bsonType: "string", enum: ["active", "inactive"], description: "Default: active" },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.student_parents.createIndex({ student_id: 1, relationship: 1 });
db.student_parents.createIndex({ mobile_number: 1 });
db.student_parents.createIndex({ email: 1 });

// ============================================================================
// MODULE 10: LIBRARY MANAGEMENT
// ============================================================================

// 10.1 Library Books
db.createCollection("library_books", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "book_title", "isbn", "total_copies", "available_copies", "status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        
        book_title: { bsonType: "string" },
        subtitle: { bsonType: ["string", "null"] },
        author: { bsonType: "string" },
        publisher: { bsonType: ["string", "null"] },
        
        isbn: { bsonType: "string" },
        edition: { bsonType: ["string", "null"] },
        publication_year: { bsonType: ["int", "null"] },
        
        category: { 
          bsonType: "string", 
          enum: ["fiction", "non_fiction", "reference", "textbook", "magazine", "journal", "other"] 
        },
        subject: { bsonType: ["string", "null"] },
        language: { bsonType: "string", description: "English, Hindi, etc." },
        
        total_copies: { bsonType: "int", minimum: 1 },
        available_copies: { bsonType: "int", minimum: 0 },
        issued_copies: { bsonType: ["int", "null"], description: "Default: 0" },
        
        rack_number: { bsonType: ["string", "null"] },
        shelf_number: { bsonType: ["string", "null"] },
        
        price: { bsonType: ["decimal", "null"] },
        purchased_date: { bsonType: ["date", "null"] },
        
        cover_image_url: { bsonType: ["string", "null"] },
        description: { bsonType: ["string", "null"] },
        
        status: { bsonType: "string", enum: ["available", "out_of_stock", "discontinued"] },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.library_books.createIndex({ institute_id: 1, isbn: 1 }, { unique: true });
db.library_books.createIndex({ book_title: "text", author: "text" });
db.library_books.createIndex({ category: 1, status: 1 });

// 10.2 Library Book Issues
db.createCollection("library_book_issues", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["book_id", "issued_to_type", "issued_to_id", "issue_date", "due_date", "status", "created_at"],
      properties: {
        book_id: { bsonType: "objectId" },
        book_copy_number: { bsonType: ["int", "null"], description: "Which copy (1, 2, 3...)" },
        
        issued_to_type: { bsonType: "string", enum: ["student", "teacher", "staff"] },
        issued_to_id: { bsonType: "objectId", description: "FK to students/teachers" },
        
        issue_date: { bsonType: "date" },
        due_date: { bsonType: "date" },
        return_date: { bsonType: ["date", "null"] },
        
        status: { 
          bsonType: "string", 
          enum: ["issued", "returned", "overdue", "lost", "damaged"] 
        },
        
        fine_amount: { bsonType: ["decimal", "null"], description: "Late fee" },
        fine_paid: { bsonType: ["bool", "null"] },
        fine_paid_date: { bsonType: ["date", "null"] },
        
        condition_at_issue: { bsonType: ["string", "null"], enum: ["new", "good", "fair", "worn", null] },
        condition_at_return: { bsonType: ["string", "null"], enum: ["new", "good", "fair", "worn", "damaged", null] },
        
        remarks: { bsonType: ["string", "null"] },
        
        issued_by: { bsonType: "objectId", description: "Librarian ID" },
        returned_to: { bsonType: ["objectId", "null"], description: "Librarian ID" },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.library_book_issues.createIndex({ book_id: 1, status: 1 });
db.library_book_issues.createIndex({ issued_to_id: 1, status: 1 });
db.library_book_issues.createIndex({ due_date: 1, status: 1 });

// ============================================================================
// MODULE 11: TRANSPORT MANAGEMENT
// ============================================================================

// 11.1 Transport Routes
db.createCollection("transport_routes", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "route_name", "route_number", "status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        route_name: { bsonType: "string", description: "Route A - North Zone" },
        route_number: { bsonType: "string" },
        
        start_point: { bsonType: "string" },
        end_point: { bsonType: "string" },
        total_distance_km: { bsonType: ["decimal", "null"] },
        
        estimated_duration_minutes: { bsonType: ["int", "null"] },
        
        morning_start_time: { bsonType: ["string", "null"], description: "06:00" },
        evening_start_time: { bsonType: ["string", "null"], description: "15:00" },
        
        monthly_fee: { bsonType: ["decimal", "null"] },
        
        driver_id: { bsonType: ["objectId", "null"] },
        conductor_id: { bsonType: ["objectId", "null"] },
        
        vehicle_number: { bsonType: ["string", "null"] },
        vehicle_type: { bsonType: ["string", "null"], enum: ["bus", "van", "mini_bus", null] },
        seating_capacity: { bsonType: ["int", "null"] },
        
        gps_enabled: { bsonType: ["bool", "null"] },
        
        status: { bsonType: "string", enum: ["active", "inactive", "maintenance"] },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.transport_routes.createIndex({ institute_id: 1, route_number: 1 }, { unique: true });
db.transport_routes.createIndex({ status: 1 });

// 11.2 Transport Stops
db.createCollection("transport_stops", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["route_id", "stop_name", "stop_sequence", "created_at"],
      properties: {
        route_id: { bsonType: "objectId" },
        stop_name: { bsonType: "string" },
        stop_sequence: { bsonType: "int", description: "Order in route: 1, 2, 3..." },
        
        address: { bsonType: ["string", "null"] },
        landmark: { bsonType: ["string", "null"] },
        
        latitude: { bsonType: ["decimal", "null"] },
        longitude: { bsonType: ["decimal", "null"] },
        
        morning_pickup_time: { bsonType: ["string", "null"], description: "06:15" },
        evening_drop_time: { bsonType: ["string", "null"], description: "15:30" },
        
        distance_from_school_km: { bsonType: ["decimal", "null"] },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.transport_stops.createIndex({ route_id: 1, stop_sequence: 1 }, { unique: true });
db.transport_stops.createIndex({ route_id: 1 });

// 11.3 Student Transport Allocation
db.createCollection("student_transport_allocation", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "route_id", "pickup_stop_id", "drop_stop_id", "status", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        route_id: { bsonType: "objectId" },
        pickup_stop_id: { bsonType: "objectId" },
        drop_stop_id: { bsonType: "objectId", description: "Usually same as pickup" },
        
        allocation_start_date: { bsonType: "date" },
        allocation_end_date: { bsonType: ["date", "null"] },
        
        monthly_fee: { bsonType: ["decimal", "null"] },
        
        parent_contact_number: { bsonType: "string" },
        alternate_contact: { bsonType: ["string", "null"] },
        
        pickup_required: { bsonType: "bool", description: "Default: true" },
        drop_required: { bsonType: "bool", description: "Default: true" },
        
        special_instructions: { bsonType: ["string", "null"], description: "Medical conditions, etc." },
        
        status: { bsonType: "string", enum: ["active", "inactive", "suspended"] },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.student_transport_allocation.createIndex({ student_id: 1, status: 1 });
db.student_transport_allocation.createIndex({ route_id: 1, status: 1 });
db.student_transport_allocation.createIndex({ pickup_stop_id: 1 });

// ============================================================================
// MODULE 12: EVENTS & CALENDAR
// ============================================================================

// 12.1 School Events
db.createCollection("school_events", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "event_name", "event_type", "event_date", "status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        event_name: { bsonType: "string" },
        event_type: { 
          bsonType: "string", 
          enum: ["holiday", "exam", "sports", "cultural", "meeting", "parent_teacher_meeting", "workshop", "competition", "other"] 
        },
        
        event_date: { bsonType: "date" },
        end_date: { bsonType: ["date", "null"], description: "For multi-day events" },
        
        start_time: { bsonType: ["string", "null"], description: "09:00" },
        end_time: { bsonType: ["string", "null"], description: "17:00" },
        
        description: { bsonType: ["string", "null"] },
        venue: { bsonType: ["string", "null"] },
        
        target_audience: { 
          bsonType: ["string", "null"], 
          enum: ["all", "students", "teachers", "parents", "specific_class", null] 
        },
        specific_classes: { bsonType: ["array", "null"], items: { bsonType: "objectId" } },
        
        organizer_name: { bsonType: ["string", "null"] },
        organizer_contact: { bsonType: ["string", "null"] },
        
        is_holiday: { bsonType: "bool", description: "Default: false" },
        
        attachment_urls: { bsonType: ["array", "null"], items: { bsonType: "string" } },
        
        status: { bsonType: "string", enum: ["scheduled", "ongoing", "completed", "cancelled"] },
        
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.school_events.createIndex({ institute_id: 1, event_date: 1 });
db.school_events.createIndex({ event_type: 1, status: 1 });
db.school_events.createIndex({ institute_id: 1, is_holiday: 1 });

// ============================================================================
// IMPROVEMENTS TO EXISTING COLLECTIONS
// ============================================================================

// Update student_attendance to add more detailed tracking
db.student_attendance.updateMany(
  {},
  {
    $set: {
      check_in_time: null,
      check_out_time: null,
      late_by_minutes: null,
      left_early_by_minutes: null
    }
  }
);

// Update fee_payments to add more payment tracking
db.fee_payments.updateMany(
  {},
  {
    $set: {
      payment_gateway_response: null,
      refund_status: null,
      refund_amount: null,
      refund_date: null,
      installment_number: null,
      total_installments: null
    }
  }
);

// ============================================================================
// INDEXES FOR PERFORMANCE OPTIMIZATION
// ============================================================================

// Composite indexes for common queries
db.students_master.createIndex({ institute_id: 1, class_id: 1, status: 1 });
db.teachers_master.createIndex({ institute_id: 1, status: 1, employment_type: 1 });
db.homework_assignments.createIndex({ institute_id: 1, due_date: 1, status: 1 });
db.exam_schedules.createIndex({ institute_id: 1, exam_date: 1, status: 1 });

// Text search indexes
db.students_master.createIndex({ 
  first_name: "text", 
  last_name: "text", 
  student_code: "text",
  email: "text"
});

db.teachers_master.createIndex({ 
  first_name: "text", 
  last_name: "text", 
  employee_code: "text",
  email: "text"
});

// ============================================================================
// ADDITIONAL VALIDATION UPDATES
// ============================================================================

// Add email validation pattern
db.runCommand({
  collMod: "students_master",
  validator: {
    $jsonSchema: {
      properties: {
        email: { 
          bsonType: ["string", "null"],
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$"
        }
      }
    }
  },
  validationLevel: "moderate"
});

print("Schema updates completed successfully!");
print("Added collections:");
print("- exam_questions");
print("- student_exam_attempts");
print("- student_exam_answers");
print("- student_academic_results");
print("- student_promotion_history");
print("- student_parents");
print("- library_books");
print("- library_book_issues");
print("- transport_routes");
print("- transport_stops");
print("- student_transport_allocation");
print("- school_events");
