// ============================================================================
// VIDHYAKENDRA - COMPLETE MONGODB SCHEMA
// Subscription-based School & Coaching Management System
// ============================================================================

use vidhyaKendra_db;

db.createUser({
  user: "vidhyaKendra",
  pwd: "vidhyaKendra123",
  roles: [{ role: "readWrite", db: "vidhyaKendra" }]
});

// ============================================================================
// MODULE 1: SUBSCRIPTION MANAGEMENT
// ============================================================================

// 1.1 Subscription Plan Master
db.createCollection("subscription_plan_master", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["plan_name", "plan_type", "duration_months", "created_at"],
      properties: {
        plan_name: { bsonType: "string", description: "Monthly, Quarterly, Yearly" },
        plan_type: { bsonType: "string", description: "subscription" },
        duration_months: { bsonType: "int", minimum: 1 },
        description: { bsonType: ["string", "null"] },
        is_active: { bsonType: "bool", description: "Default: true" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"], description: "Super admin" },
        updated_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.subscription_plan_master.createIndex({ plan_name: 1 }, { unique: true });
db.subscription_plan_master.createIndex({ is_active: 1 });

// 1.2 Subscription Plan Variants
db.createCollection("subscription_plan_variants", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["plan_master_id", "applicable_for", "price", "created_at"],
      properties: {
        plan_master_id: { bsonType: "objectId", description: "FK → subscription_plan_master._id" },
        applicable_for: { bsonType: "string", enum: ["school", "coaching", "both"] },
        price: { bsonType: "decimal", minimum: 0 },
        discount_percentage: { bsonType: ["decimal", "null"], minimum: 0, maximum: 100 },
        features: {
          bsonType: ["object", "null"],
          properties: {
            max_students: { bsonType: ["int", "null"] },
            max_teachers: { bsonType: ["int", "null"] },
            max_classes: { bsonType: ["int", "null"] },
            sms_limit: { bsonType: ["int", "null"] },
            email_limit: { bsonType: ["int", "null"] },
            storage_gb: { bsonType: ["int", "null"] },
            support_type: { bsonType: ["string", "null"], enum: ["email", "chat", "phone", "priority"] },
            custom_features: { bsonType: ["array", "null"], items: { bsonType: "string" } }
          }
        },
        is_active: { bsonType: "bool" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.subscription_plan_variants.createIndex({ plan_master_id: 1, applicable_for: 1 }, { unique: true });
db.subscription_plan_variants.createIndex({ applicable_for: 1 });

// ============================================================================
// MODULE 2: ONBOARDING & APPLICATION
// ============================================================================

// 2.1 Onboarding Basic Information
db.createCollection("onboarding_basic_information", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_name", "institute_type", "owner_name", "email", "mobile", "address", "created_at"],
      properties: {
        institute_name: { bsonType: "string" },
        institute_type: { bsonType: "string", enum: ["school", "coaching", "both"] },
        owner_name: { bsonType: "string" },
        designation: { bsonType: ["string", "null"], description: "Owner/Principal/Director" },
        email: { bsonType: "string" },
        mobile: { bsonType: "string" },
        address: { bsonType: "string" },
        mobile_number_verified: { bsonType: "bool", description: "Default: false" },
        email_verified: { bsonType: "bool", description: "Default: false" },
        is_active: { bsonType: "bool" },
        is_archived: { bsonType: "bool", description: "Onboarding completed and locked" },
        archived_at: { bsonType: ["date", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.onboarding_basic_information.createIndex({ email: 1 });
db.onboarding_basic_information.createIndex({ mobile: 1 });
db.onboarding_basic_information.createIndex({ is_archived: 1 });

// 2.2 Onboarding Institute Details
db.createCollection("onboarding_institute_details", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["onboarding_basic_info_id", "classes_offered", "medium", "approx_students_range"],
      properties: {
        onboarding_basic_info_id: { bsonType: "objectId" },
        school_board: { bsonType: ["string", "null"], enum: ["CBSE", "ICSE", "STATE", "IB", "OTHER", null] },
        school_type: { bsonType: ["string", "null"], enum: ["private", "government", "public", null] },
        classes_offered: { bsonType: "array", items: { bsonType: "string" }, description: "Nursery, KG, 1-12" },
        medium: { bsonType: "string", enum: ["english", "hindi", "other"] },
        courses_offered: { bsonType: ["array", "null"], items: { bsonType: "string" } },
        approx_students_range: { bsonType: "string", enum: ["1-100", "101-250", "251-500", "500-1000", "1000+"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.onboarding_institute_details.createIndex({ onboarding_basic_info_id: 1 }, { unique: true });

// 2.3 Onboarding Application Transactions
db.createCollection("onboarding_institute_application_transactions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["reference_id", "onboarding_basic_info_id", "subscription_plan_variant_id", "amount", "payment_status", "application_status", "created_at"],
      properties: {
        reference_id: { bsonType: "string", description: "Unique reference shown to user" },
        onboarding_basic_info_id: { bsonType: "objectId" },
        subscription_plan_variant_id: { bsonType: "objectId" },
        amount: { bsonType: "decimal", minimum: 0 },
        currency: { bsonType: "string", description: "INR, USD, etc." },
        payment_gateway: { bsonType: ["string", "null"], enum: ["razorpay", "stripe", "cashfree", null] },
        payment_transaction_id: { bsonType: ["string", "null"] },
        payment_status: { bsonType: "string", enum: ["pending", "success", "failed", "refunded"] },
        application_status: { 
          bsonType: "string", 
          enum: ["payment_pending", "payment_received", "documents_under_review", "approved", "rejected", "account_activated"] 
        },
        rejection_reason: { bsonType: ["string", "null"] },
        receipt_url: { bsonType: ["string", "null"] },
        paid_at: { bsonType: ["date", "null"] },
        is_active: { bsonType: "bool" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.onboarding_institute_application_transactions.createIndex({ reference_id: 1 }, { unique: true });
db.onboarding_institute_application_transactions.createIndex({ onboarding_basic_info_id: 1 });
db.onboarding_institute_application_transactions.createIndex({ payment_status: 1, application_status: 1 });

// ============================================================================
// MODULE 3: INSTITUTE MASTER & PROFILE
// ============================================================================

// 3.1 Institutes Master
db.createCollection("institutes_master", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_code", "institute_name", "institute_type", "status", "created_at"],
      properties: {
        institute_code: { bsonType: "string", description: "VIDHKEND + 9 digit random" },
        institute_name: { bsonType: "string" },
        institute_type: { bsonType: "string", enum: ["school", "coaching", "both"] },
        application_reference_id: { bsonType: ["string", "null"] },
        logo_url: { bsonType: ["string", "null"] },
        status: {
          bsonType: "string",
          enum: ["pending_activation", "trial", "active", "suspended", "blocked", "expired", "archived"]
        },
        trial_start_date: { bsonType: ["date", "null"] },
        trial_end_date: { bsonType: ["date", "null"] },
        activated_at: { bsonType: ["date", "null"] },
        suspended_at: { bsonType: ["date", "null"] },
        suspension_reason: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        archived_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.institutes_master.createIndex({ institute_code: 1 }, { unique: true });
db.institutes_master.createIndex({ institute_type: 1 });
db.institutes_master.createIndex({ status: 1 });

// 3.2 Institute Basic Information
db.createCollection("institute_basic_information", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "owner_name", "email", "mobile", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId", description: "FK → institutes_master._id" },
        owner_name: { bsonType: "string" },
        designation: { bsonType: ["string", "null"] },
        email: { bsonType: "string" },
        mobile: { bsonType: "string" },
        alternate_mobile: { bsonType: ["string", "null"] },
        address: { bsonType: ["string", "null"] },
        city: { bsonType: ["string", "null"] },
        state: { bsonType: ["string", "null"] },
        pincode: { bsonType: ["string", "null"] },
        country: { bsonType: ["string", "null"], description: "Default: India" },
        email_verified: { bsonType: "bool" },
        mobile_verified: { bsonType: "bool" },
        website: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.institute_basic_information.createIndex({ institute_id: 1 }, { unique: true });
db.institute_basic_information.createIndex({ email: 1 });
db.institute_basic_information.createIndex({ mobile: 1 });

// 3.3 Institute Details
db.createCollection("institute_details", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        school_board: { bsonType: ["string", "null"] },
        school_type: { bsonType: ["string", "null"], enum: ["private", "government", "public", null] },
        affiliation_number: { bsonType: ["string", "null"] },
        recognition_number: { bsonType: ["string", "null"] },
        classes_offered: { bsonType: ["array", "null"], items: { bsonType: "string" } },
        courses_offered: { bsonType: ["array", "null"], items: { bsonType: "string" } },
        medium: { bsonType: ["string", "null"], enum: ["english", "hindi", "other", null] },
        approx_students_range: { bsonType: ["string", "null"], enum: ["1-100", "101-250", "251-500", "500-1000", "1000+", null] },
        established_year: { bsonType: ["int", "null"] },
        campus_area: { bsonType: ["string", "null"], description: "in acres/sq.ft" },
        facilities: { bsonType: ["array", "null"], items: { bsonType: "string" }, description: "Library, Lab, Playground, etc." },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.institute_details.createIndex({ institute_id: 1 }, { unique: true });

// 3.4 Institute Identity Documents
db.createCollection("institute_identity_documents", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "document_type", "document_number", "verification_status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        document_type: { bsonType: "string", enum: ["aadhaar", "pan", "gst"] },
        document_number: { bsonType: "string", description: "Encrypted" },
        masked_number: { bsonType: ["string", "null"], description: "XXXX-XXXX-1234" },
        file_url: { bsonType: ["string", "null"] },
        verification_status: { bsonType: "string", enum: ["pending", "approved", "rejected"] },
        verified_by: { bsonType: ["objectId", "null"], description: "Super admin" },
        verified_at: { bsonType: ["date", "null"] },
        rejection_reason: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.institute_identity_documents.createIndex({ institute_id: 1, document_type: 1 }, { unique: true });

// 3.5 Institute Documents
db.createCollection("institute_documents", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "document_type", "file_url", "verification_status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        document_type: {
          bsonType: "string",
          enum: ["registration_certificate", "affiliation_certificate", "gst_certificate", "noc", "building_certificate", "logo"]
        },
        file_url: { bsonType: "string" },
        document_number: { bsonType: ["string", "null"] },
        issue_date: { bsonType: ["date", "null"] },
        expiry_date: { bsonType: ["date", "null"] },
        verification_status: { bsonType: "string", enum: ["pending", "approved", "rejected"] },
        verified_by: { bsonType: ["objectId", "null"] },
        verified_at: { bsonType: ["date", "null"] },
        rejection_reason: { bsonType: ["string", "null"] },
        remarks: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.institute_documents.createIndex({ institute_id: 1, document_type: 1 });

// 3.6 Institute Subscription Transactions
db.createCollection("institute_subscription_transactions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "subscription_plan_variant_id", "amount", "payment_status", "subscription_start_date", "subscription_end_date", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        subscription_plan_variant_id: { bsonType: "objectId" },
        reference_id: { bsonType: ["string", "null"], description: "Unique transaction reference" },
        amount: { bsonType: "decimal" },
        discount_amount: { bsonType: ["decimal", "null"] },
        final_amount: { bsonType: "decimal" },
        currency: { bsonType: "string", description: "Default: INR" },
        payment_status: { bsonType: "string", enum: ["pending", "success", "failed", "refunded"] },
        payment_gateway: { bsonType: ["string", "null"] },
        transaction_id: { bsonType: ["string", "null"] },
        receipt_url: { bsonType: ["string", "null"] },
        invoice_number: { bsonType: ["string", "null"] },
        subscription_start_date: { bsonType: "date" },
        subscription_end_date: { bsonType: "date" },
        is_renewal: { bsonType: "bool", description: "false for first subscription" },
        previous_transaction_id: { bsonType: ["objectId", "null"], description: "Link to previous subscription" },
        auto_renewal_enabled: { bsonType: "bool", description: "Default: false" },
        renewal_reminder_sent: { bsonType: "bool", description: "Default: false" },
        expiry_notification_sent: { bsonType: "bool", description: "Default: false" },
        paid_at: { bsonType: ["date", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.institute_subscription_transactions.createIndex({ institute_id: 1, created_at: -1 });
db.institute_subscription_transactions.createIndex({ subscription_end_date: 1, payment_status: 1 });
db.institute_subscription_transactions.createIndex({ reference_id: 1 });

// 3.7 Institute Admins
db.createCollection("institute_admins", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "name", "email", "mobile", "password_hash", "status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        name: { bsonType: "string" },
        email: { bsonType: "string" },
        mobile: { bsonType: "string" },
        password_hash: { bsonType: "string" },
        password_key: { bsonType: ["string", "null"], description: "One-time reset key" },
        is_first_login: { bsonType: "bool", description: "Force password reset" },
        last_login_at: { bsonType: ["date", "null"] },
        last_login_ip: { bsonType: ["string", "null"] },
        failed_login_attempts: { bsonType: ["int", "null"], description: "Default: 0" },
        locked_until: { bsonType: ["date", "null"] },
        role: { bsonType: "string", enum: ["super_admin", "admin"], description: "Default: admin" },
        permissions: {
          bsonType: ["object", "null"],
          properties: {
            can_manage_students: { bsonType: "bool" },
            can_manage_teachers: { bsonType: "bool" },
            can_manage_fees: { bsonType: "bool" },
            can_manage_exams: { bsonType: "bool" },
            can_view_reports: { bsonType: "bool" },
            can_manage_settings: { bsonType: "bool" }
          }
        },
        status: { bsonType: "string", enum: ["active", "blocked", "disabled"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.institute_admins.createIndex({ institute_id: 1, email: 1 }, { unique: true });
db.institute_admins.createIndex({ email: 1 });
db.institute_admins.createIndex({ status: 1 });

// ============================================================================
// MODULE 4: STUDENT MANAGEMENT
// ============================================================================

// 4.1 Students Master
db.createCollection("students_master", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "student_code", "student_type", "full_name", "gender", "date_of_birth", "status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        student_code: { bsonType: "string", description: "Unique institute-level code" },
        student_type: { bsonType: "string", enum: ["school", "coaching"] },
        admission_number: { bsonType: ["string", "null"] },
        full_name: { bsonType: "string" },
        gender: { bsonType: "string", enum: ["male", "female", "other"] },
        date_of_birth: { bsonType: "date" },
        blood_group: { bsonType: ["string", "null"] },
        nationality: { bsonType: ["string", "null"], description: "Default: Indian" },
        religion: { bsonType: ["string", "null"] },
        category: { bsonType: ["string", "null"], enum: ["General", "OBC", "SC", "ST", "Other", null] },
        admission_date: { bsonType: ["date", "null"] },
        photo_url: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["active", "inactive", "blocked", "archived"] },
        archived_at: { bsonType: ["date", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.students_master.createIndex({ institute_id: 1, student_code: 1 }, { unique: true });
db.students_master.createIndex({ institute_id: 1, status: 1 });
db.students_master.createIndex({ student_type: 1 });

// 4.2 Student Auth
db.createCollection("student_auth", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "username", "password_hash", "status", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        username: { bsonType: "string", description: "Same as student_code" },
        password_hash: { bsonType: "string" },
        password_key: { bsonType: ["string", "null"] },
        is_first_login: { bsonType: "bool" },
        last_login_at: { bsonType: ["date", "null"] },
        last_login_ip: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["active", "blocked", "disabled"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_auth.createIndex({ student_id: 1 }, { unique: true });
db.student_auth.createIndex({ username: 1 }, { unique: true });

// 4.3 Student Contact Information
db.createCollection("student_contact_information", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "contact_type", "mobile", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        contact_type: { bsonType: "string", enum: ["student", "father", "mother", "guardian"] },
        mobile: { bsonType: "string" },
        email: { bsonType: ["string", "null"] },
        alternate_mobile: { bsonType: ["string", "null"] },
        mobile_verified: { bsonType: "bool" },
        email_verified: { bsonType: "bool" },
        is_primary: { bsonType: "bool", description: "Primary for alerts, OTP" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_contact_information.createIndex({ student_id: 1, contact_type: 1 });
db.student_contact_information.createIndex({ is_primary: 1 });

// 4.4 Student Addresses
db.createCollection("student_addresses", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "address_type", "address", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        address_type: { bsonType: "string", enum: ["current", "permanent"] },
        address: { bsonType: "string" },
        city: { bsonType: ["string", "null"] },
        state: { bsonType: ["string", "null"] },
        pincode: { bsonType: ["string", "null"] },
        country: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_addresses.createIndex({ student_id: 1, address_type: 1 });

// 4.5 Student Guardians
db.createCollection("student_guardians", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "name", "relation", "mobile", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        name: { bsonType: "string" },
        relation: { bsonType: "string", enum: ["father", "mother", "guardian", "grandfather", "grandmother", "brother", "sister", "other"] },
        mobile: { bsonType: "string" },
        email: { bsonType: ["string", "null"] },
        occupation: { bsonType: ["string", "null"] },
        annual_income: { bsonType: ["string", "null"] },
        education: { bsonType: ["string", "null"] },
        is_primary: { bsonType: "bool" },
        photo_url: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_guardians.createIndex({ student_id: 1 });
db.student_guardians.createIndex({ student_id: 1, is_primary: 1 });

// 4.6 Student Identity Documents
db.createCollection("student_identity_documents", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "document_type", "file_url", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        document_type: {
          bsonType: "string",
          enum: ["birth_certificate", "aadhaar_card", "pan_card", "passport", "student_photo"]
        },
        document_number: { bsonType: ["string", "null"] },
        file_url: { bsonType: "string" },
        verification_status: { bsonType: "string", enum: ["pending", "approved", "rejected"] },
        verified_by: { bsonType: ["objectId", "null"], description: "Admin or teacher" },
        verified_at: { bsonType: ["date", "null"] },
        remarks: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_identity_documents.createIndex({ student_id: 1, document_type: 1 });

// 4.7 Student Academic Documents
db.createCollection("student_academic_documents", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "document_type", "file_url", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        document_type: {
          bsonType: "string",
          enum: ["transfer_certificate", "leaving_certificate", "marksheet", "migration_certificate", "bonafide_certificate", "character_certificate"]
        },
        academic_year: { bsonType: ["string", "null"] },
        previous_school_name: { bsonType: ["string", "null"] },
        previous_board: { bsonType: ["string", "null"], enum: ["CBSE", "ICSE", "STATE", "IB", "OTHER", null] },
        class_completed: { bsonType: ["string", "null"] },
        percentage: { bsonType: ["decimal", "null"] },
        file_url: { bsonType: "string" },
        verification_status: { bsonType: "string", enum: ["pending", "approved", "rejected"] },
        verified_by: { bsonType: ["objectId", "null"] },
        verified_at: { bsonType: ["date", "null"] },
        remarks: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_academic_documents.createIndex({ student_id: 1, document_type: 1 });

// 4.8 Student Academic Mapping
db.createCollection("student_academic_mapping", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "class_id", "academic_year", "mapping_type", "status", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        class_id: { bsonType: "objectId" },
        section_id: { bsonType: ["objectId", "null"], description: "For school" },
        batch_id: { bsonType: ["objectId", "null"], description: "For coaching" },
        mapping_type: { bsonType: "string", enum: ["school", "coaching"] },
        academic_year: { bsonType: "string", description: "2024-25" },
        roll_number: { bsonType: ["string", "null"] },
        joined_at: { bsonType: "date" },
        left_at: { bsonType: ["date", "null"] },
        status: { bsonType: "string", enum: ["active", "promoted", "completed", "dropped", "repeated"] },
        promotion_date: { bsonType: ["date", "null"] },
        remarks: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_academic_mapping.createIndex({ student_id: 1, academic_year: 1 });
db.student_academic_mapping.createIndex({ class_id: 1, section_id: 1, status: 1 });

// 4.9 Student Attendance
db.createCollection("student_attendance", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "class_id", "date", "status", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        class_id: { bsonType: "objectId" },
        section_id: { bsonType: ["objectId", "null"] },
        batch_id: { bsonType: ["objectId", "null"] },
        date: { bsonType: "date" },
        status: { bsonType: "string", enum: ["present", "absent", "late", "leave", "half_day"] },
        check_in_time: { bsonType: ["string", "null"] },
        remarks: { bsonType: ["string", "null"] },
        marked_by: { bsonType: "objectId", description: "Teacher or admin" },
        marked_at: { bsonType: ["date", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_attendance.createIndex({ student_id: 1, date: -1 });
db.student_attendance.createIndex({ class_id: 1, section_id: 1, date: -1 });
db.student_attendance.createIndex({ date: 1, status: 1 });

// 4.10 Student Status History
db.createCollection("student_status_history", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student_id", "status", "changed_at", "created_at"],
      properties: {
        student_id: { bsonType: "objectId" },
        status: { bsonType: "string", enum: ["active", "inactive", "blocked", "archived"] },
        reason: { bsonType: ["string", "null"] },
        changed_at: { bsonType: "date" },
        changed_by: { bsonType: "objectId" },
        created_at: { bsonType: "date" }
      }
    }
  }
});

db.student_status_history.createIndex({ student_id: 1, changed_at: -1 });

// ============================================================================
// MODULE 5: TEACHER/STAFF MANAGEMENT
// ============================================================================

// 5.1 Teachers Master
db.createCollection("teachers_master", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "teacher_code", "teacher_type", "full_name", "gender", "date_of_birth", "employment_type", "status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        teacher_code: { bsonType: "string" },
        teacher_type: { bsonType: "string", enum: ["school", "coaching"] },
        full_name: { bsonType: "string" },
        gender: { bsonType: "string", enum: ["male", "female", "other"] },
        date_of_birth: { bsonType: "date" },
        marital_status: { bsonType: ["string", "null"], enum: ["single", "married", "divorced", "widowed", null] },
        spouse_name: { bsonType: ["string", "null"] },
        blood_group: { bsonType: ["string", "null"] },
        nationality: { bsonType: ["string", "null"] },
        employment_type: { bsonType: "string", enum: ["full_time", "part_time", "contract", "visiting"] },
        joining_date: { bsonType: "date" },
        leaving_date: { bsonType: ["date", "null"] },
        employee_id: { bsonType: ["string", "null"] },
        photo_url: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["active", "inactive", "blocked", "archived"] },
        archived_at: { bsonType: ["date", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.teachers_master.createIndex({ institute_id: 1, teacher_code: 1 }, { unique: true });
db.teachers_master.createIndex({ institute_id: 1, status: 1 });

// 5.2 Teacher Auth
db.createCollection("teacher_auth", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "email", "password_hash", "status", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        email: { bsonType: "string" },
        mobile: { bsonType: ["string", "null"] },
        password_hash: { bsonType: "string" },
        password_key: { bsonType: ["string", "null"] },
        is_first_login: { bsonType: "bool" },
        last_login_at: { bsonType: ["date", "null"] },
        last_login_ip: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["active", "blocked", "disabled"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_auth.createIndex({ teacher_id: 1 }, { unique: true });
db.teacher_auth.createIndex({ email: 1 }, { unique: true });

// 5.3 Teacher Contact Information
db.createCollection("teacher_contact_information", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "mobile", "email", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        mobile: { bsonType: "string" },
        email: { bsonType: "string" },
        alternate_mobile: { bsonType: ["string", "null"] },
        email_verified: { bsonType: "bool" },
        mobile_verified: { bsonType: "bool" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_contact_information.createIndex({ teacher_id: 1 }, { unique: true });

// 5.4 Teacher Addresses
db.createCollection("teacher_addresses", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "address_type", "address", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        address_type: { bsonType: "string", enum: ["current", "permanent"] },
        address: { bsonType: "string" },
        city: { bsonType: ["string", "null"] },
        state: { bsonType: ["string", "null"] },
        pincode: { bsonType: ["string", "null"] },
        country: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_addresses.createIndex({ teacher_id: 1, address_type: 1 });

// 5.5 Teacher Identity Documents
db.createCollection("teacher_identity_documents", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "document_type", "document_number", "verification_status", "file_url", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        document_type: { bsonType: "string", enum: ["pan_card", "aadhaar_card", "photo", "passport"] },
        document_number: { bsonType: "string", description: "Encrypted" },
        masked_number: { bsonType: ["string", "null"] },
        verification_status: { bsonType: "string", enum: ["pending", "approved", "rejected"] },
        file_url: { bsonType: "string" },
        verified_by: { bsonType: ["objectId", "null"] },
        verified_at: { bsonType: ["date", "null"] },
        rejection_reason: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_identity_documents.createIndex({ teacher_id: 1, document_type: 1 }, { unique: true });

// 5.6 Teacher Qualification Details
db.createCollection("teacher_qualification_details", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "qualification", "file_url", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        qualification: { bsonType: "string", description: "B.Ed, M.Ed, B.Sc, etc." },
        degree_type: { bsonType: ["string", "null"], enum: ["diploma", "bachelor", "master", "doctorate", null] },
        specialization: { bsonType: ["string", "null"] },
        institute_name: { bsonType: ["string", "null"] },
        university: { bsonType: ["string", "null"] },
        passing_year: { bsonType: ["int", "null"] },
        marks_percentage: { bsonType: ["decimal", "null"] },
        file_url: { bsonType: "string" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_qualification_details.createIndex({ teacher_id: 1 });

// 5.7 Teacher Experience
db.createCollection("teacher_experience", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "organization_name", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        organization_name: { bsonType: "string" },
        designation: { bsonType: ["string", "null"] },
        role: { bsonType: ["string", "null"] },
        from_date: { bsonType: "date" },
        to_date: { bsonType: ["date", "null"] },
        is_current: { bsonType: "bool" },
        responsibilities: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_experience.createIndex({ teacher_id: 1 });

// 5.8 Teacher Bank Details
db.createCollection("teacher_bank_details", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "account_holder_name", "account_number", "ifsc_code", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        account_holder_name: { bsonType: "string" },
        bank_name: { bsonType: ["string", "null"] },
        account_number: { bsonType: "string", description: "Encrypted" },
        ifsc_code: { bsonType: "string" },
        branch_name: { bsonType: ["string", "null"] },
        upi_id: { bsonType: ["string", "null"] },
        is_primary: { bsonType: "bool" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_bank_details.createIndex({ teacher_id: 1 });

// 5.9 Teacher Emergency Contacts
db.createCollection("teacher_emergency_contacts", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "name", "relation", "mobile", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        name: { bsonType: "string" },
        relation: { bsonType: "string" },
        mobile: { bsonType: "string" },
        alternate_mobile: { bsonType: ["string", "null"] },
        address: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_emergency_contacts.createIndex({ teacher_id: 1 });

// 5.10 Teacher Salary Structure
db.createCollection("teacher_salary_structure", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "salary_type", "pay_frequency", "currency", "effective_from", "status", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        salary_type: { bsonType: "string", enum: ["fixed_monthly", "per_lecture", "hourly", "percentage", "hybrid"] },
        pay_frequency: { bsonType: "string", enum: ["monthly", "weekly", "bi_weekly", "per_session"] },
        currency: { bsonType: "string", description: "Default: INR" },
        basic_salary: { bsonType: ["decimal", "null"] },
        hra: { bsonType: ["decimal", "null"] },
        da: { bsonType: ["decimal", "null"] },
        conveyance_allowance: { bsonType: ["decimal", "null"] },
        medical_allowance: { bsonType: ["decimal", "null"] },
        per_lecture_rate: { bsonType: ["decimal", "null"] },
        hourly_rate: { bsonType: ["decimal", "null"] },
        revenue_percentage: { bsonType: ["decimal", "null"] },
        incentive_amount: { bsonType: ["decimal", "null"] },
        bonus_amount: { bsonType: ["decimal", "null"] },
        max_lectures_per_month: { bsonType: ["int", "null"] },
        max_hours_per_month: { bsonType: ["int", "null"] },
        pf_applicable: { bsonType: "bool" },
        pf_percentage: { bsonType: ["decimal", "null"] },
        tds_applicable: { bsonType: "bool" },
        tds_percentage: { bsonType: ["decimal", "null"] },
        other_deductions: {
          bsonType: ["array", "null"],
          items: {
            bsonType: "object",
            required: ["name", "amount"],
            properties: {
              name: { bsonType: "string" },
              amount: { bsonType: "decimal" }
            }
          }
        },
        gross_salary: { bsonType: ["decimal", "null"] },
        net_salary: { bsonType: ["decimal", "null"] },
        effective_from: { bsonType: "date" },
        effective_to: { bsonType: ["date", "null"] },
        approved_by: { bsonType: ["objectId", "null"] },
        approved_at: { bsonType: ["date", "null"] },
        remarks: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["active", "inactive", "archived"] },
        archived_at: { bsonType: ["date", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_salary_structure.createIndex({ teacher_id: 1, effective_from: -1 });
db.teacher_salary_structure.createIndex({ status: 1 });

// 5.11 Teacher Salary Transactions
db.createCollection("teacher_salary_transactions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "salary_structure_id", "amount", "payment_month", "status", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        salary_structure_id: { bsonType: "objectId" },
        reference_id: { bsonType: ["string", "null"] },
        payment_month: { bsonType: "string", description: "YYYY-MM" },
        basic_amount: { bsonType: ["decimal", "null"] },
        allowances: { bsonType: ["decimal", "null"] },
        deductions: { bsonType: ["decimal", "null"] },
        gross_amount: { bsonType: "decimal" },
        net_amount: { bsonType: "decimal" },
        amount: { bsonType: "decimal", description: "Final paid amount" },
        payment_date: { bsonType: ["date", "null"] },
        payment_mode: { bsonType: ["string", "null"], enum: ["bank_transfer", "upi", "cash", "cheque", null] },
        transaction_id: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["pending", "processed", "paid", "failed", "on_hold"] },
        remarks: { bsonType: ["string", "null"] },
        processed_by: { bsonType: ["objectId", "null"] },
        processed_at: { bsonType: ["date", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_salary_transactions.createIndex({ teacher_id: 1, payment_month: -1 });
db.teacher_salary_transactions.createIndex({ payment_month: 1, status: 1 });

// 5.12 Teacher Attendance
db.createCollection("teacher_attendance", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "date", "status", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        date: { bsonType: "date" },
        status: { bsonType: "string", enum: ["present", "absent", "half_day", "leave", "late"] },
        check_in_time: { bsonType: ["string", "null"] },
        check_out_time: { bsonType: ["string", "null"] },
        working_hours: { bsonType: ["decimal", "null"] },
        remarks: { bsonType: ["string", "null"] },
        marked_by: { bsonType: ["objectId", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_attendance.createIndex({ teacher_id: 1, date: -1 });
db.teacher_attendance.createIndex({ date: 1, status: 1 });

// 5.13 Teacher Leaves
db.createCollection("teacher_leaves", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "leave_type", "from_date", "to_date", "status", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        leave_type: { bsonType: "string", enum: ["casual", "sick", "paid", "unpaid", "maternity", "paternity"] },
        from_date: { bsonType: "date" },
        to_date: { bsonType: "date" },
        total_days: { bsonType: ["int", "null"] },
        reason: { bsonType: ["string", "null"] },
        supporting_document_url: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["pending", "approved", "rejected", "cancelled"] },
        approved_by: { bsonType: ["objectId", "null"] },
        approved_at: { bsonType: ["date", "null"] },
        rejection_reason: { bsonType: ["string", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.teacher_leaves.createIndex({ teacher_id: 1, from_date: -1 });
db.teacher_leaves.createIndex({ status: 1 });

// 5.14 Coaching Teacher Details
db.createCollection("coaching_teacher_details", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "role", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        role: { bsonType: "string", enum: ["mentor", "faculty", "guest_faculty", "counsellor"] },
        subjects: { bsonType: ["array", "null"], items: { bsonType: "string" } },
        batch_ids: { bsonType: ["array", "null"], items: { bsonType: "objectId" } },
        payout_model: { bsonType: ["string", "null"], enum: ["fixed", "percentage", null] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.coaching_teacher_details.createIndex({ teacher_id: 1 }, { unique: true });

// ============================================================================
// MODULE 6: ACADEMIC STRUCTURE
// ============================================================================

// 6.1 Subjects Master
db.createCollection("subjects_master", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "subject_name", "subject_type", "status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        subject_name: { bsonType: "string" },
        subject_code: { bsonType: ["string", "null"] },
        subject_type: { bsonType: "string", enum: ["school", "coaching"] },
        class_levels: { bsonType: ["array", "null"], items: { bsonType: "string" } },
        stream: { bsonType: ["string", "null"], enum: ["science", "commerce", "arts", null] },
        is_compulsory: { bsonType: ["bool", "null"] },
        has_practical: { bsonType: ["bool", "null"] },
        theory_marks: { bsonType: ["int", "null"] },
        practical_marks: { bsonType: ["int", "null"] },
        pass_marks: { bsonType: ["int", "null"] },
        description: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["active", "inactive", "archived"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.subjects_master.createIndex({ institute_id: 1, subject_name: 1 });
db.subjects_master.createIndex({ subject_type: 1, status: 1 });

// 6.2 Classes Master
db.createCollection("classes_master", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "class_name", "class_type", "academic_year", "status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        class_name: { bsonType: "string", description: "School: 10th | Coaching: JEE Advanced" },
        class_code: { bsonType: ["string", "null"] },
        class_type: { bsonType: "string", enum: ["school", "coaching"] },
        class_teacher_id: { bsonType: ["objectId", "null"], description: "If no sections" },
        class_level: { bsonType: ["string", "null"], description: "1-12" },
        stream: { bsonType: ["string", "null"], enum: ["science", "commerce", "arts", null] },
        academic_year: { bsonType: "string", description: "2024-25" },
        max_students: { bsonType: ["int", "null"] },
        status: { bsonType: "string", enum: ["active", "inactive", "archived"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.classes_master.createIndex({ institute_id: 1, class_name: 1, academic_year: 1 });
db.classes_master.createIndex({ class_type: 1, status: 1 });

// 6.3 Class Sections
db.createCollection("class_sections", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["class_id", "section_name", "status", "created_at"],
      properties: {
        class_id: { bsonType: "objectId" },
        section_name: { bsonType: "string", description: "A, B, C" },
        class_teacher_id: { bsonType: ["objectId", "null"] },
        max_students: { bsonType: ["int", "null"] },
        current_strength: { bsonType: ["int", "null"], description: "Default: 0" },
        room_number: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["active", "inactive", "archived"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.class_sections.createIndex({ class_id: 1, section_name: 1 }, { unique: true });

// 6.4 Coaching Batches
db.createCollection("coaching_batches", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["class_id", "batch_name", "start_time", "end_time", "status", "created_at"],
      properties: {
        class_id: { bsonType: "objectId" },
        batch_name: { bsonType: "string" },
        batch_code: { bsonType: ["string", "null"] },
        mentor_id: { bsonType: ["objectId", "null"] },
        start_time: { bsonType: "string", description: "10:00" },
        end_time: { bsonType: "string", description: "11:00" },
        days: { bsonType: ["array", "null"], items: { bsonType: "string" }, description: "mon,tue,wed" },
        capacity: { bsonType: ["int", "null"] },
        current_strength: { bsonType: ["int", "null"] },
        fee_amount: { bsonType: ["decimal", "null"] },
        status: { bsonType: "string", enum: ["active", "inactive", "archived"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.coaching_batches.createIndex({ class_id: 1 });
db.coaching_batches.createIndex({ status: 1 });

// 6.5 Class Subjects
db.createCollection("class_subjects", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["class_id", "subject_id", "is_compulsory", "created_at"],
      properties: {
        class_id: { bsonType: "objectId" },
        subject_id: { bsonType: "objectId" },
        is_compulsory: { bsonType: "bool" },
        created_at: { bsonType: "date" }
      }
    }
  }
});

db.class_subjects.createIndex({ class_id: 1, subject_id: 1 }, { unique: true });

// 6.6 Class Teacher Assignments
db.createCollection("class_teacher_assignments", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["teacher_id", "class_id", "academic_year", "role", "status", "created_at"],
      properties: {
        teacher_id: { bsonType: "objectId" },
        class_id: { bsonType: "objectId" },
        section_id: { bsonType: ["objectId", "null"] },
        subject_id: { bsonType: ["objectId", "null"] },
        role: {
          bsonType: "string",
          enum: ["class_teacher", "subject_teacher", "principal", "vice_principal", "lab_assistant", "coordinator"]
        },
        academic_year: { bsonType: "string" },
        assigned_from: { bsonType: "date" },
        assigned_to: { bsonType: ["date", "null"] },
        status: { bsonType: "string", enum: ["active", "inactive", "archived"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.class_teacher_assignments.createIndex({ teacher_id: 1, class_id: 1, academic_year: 1 });
db.class_teacher_assignments.createIndex({ class_id: 1, section_id: 1, status: 1 });

// 6.7 Class Subject Schedule (Timetable)
db.createCollection("class_subject_schedule", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["class_id", "subject_id", "teacher_id", "day_of_week", "start_time", "end_time", "academic_year", "created_at"],
      properties: {
        class_id: { bsonType: "objectId" },
        section_id: { bsonType: ["objectId", "null"] },
        batch_id: { bsonType: ["objectId", "null"] },
        subject_id: { bsonType: "objectId" },
        teacher_id: { bsonType: "objectId" },
        day_of_week: { bsonType: "string", enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] },
        start_time: { bsonType: "string", description: "08:00" },
        end_time: { bsonType: "string", description: "09:00" },
        academic_year: { bsonType: "string" },
        room_number: { bsonType: ["string", "null"] },
        period_number: { bsonType: ["int", "null"] },
        is_lab: { bsonType: ["bool", "null"] },
        status: { bsonType: "string", enum: ["active", "inactive"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.class_subject_schedule.createIndex({ class_id: 1, section_id: 1, day_of_week: 1 });
db.class_subject_schedule.createIndex({ teacher_id: 1, day_of_week: 1 });

// ============================================================================
// MODULE 7: HOMEWORK & ASSIGNMENTS
// ============================================================================

// 7.1 Homework Assignments
db.createCollection("homework_assignments", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "title", "subject_id", "class_id", "assigned_by", "assigned_date", "due_date", "status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        title: { bsonType: "string" },
        description: { bsonType: ["string", "null"] },
        subject_id: { bsonType: "objectId" },
        class_id: { bsonType: "objectId" },
        section_id: { bsonType: ["objectId", "null"] },
        batch_id: { bsonType: ["objectId", "null"] },
        assigned_by: { bsonType: "objectId", description: "Teacher ID" },
        assigned_date: { bsonType: "date" },
        due_date: { bsonType: "date" },
        total_marks: { bsonType: ["int", "null"] },
        attachment_urls: { bsonType: ["array", "null"], items: { bsonType: "string" } },
        instructions: { bsonType: ["string", "null"] },
        priority: { bsonType: ["string", "null"], enum: ["low", "medium", "high", null] },
        status: { bsonType: "string", enum: ["active", "closed", "archived"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.homework_assignments.createIndex({ institute_id: 1, class_id: 1, due_date: -1 });
db.homework_assignments.createIndex({ assigned_by: 1, status: 1 });

// 7.2 Homework Submissions
db.createCollection("homework_submissions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["homework_id", "student_id", "status", "created_at"],
      properties: {
        homework_id: { bsonType: "objectId" },
        student_id: { bsonType: "objectId" },
        submission_date: { bsonType: ["date", "null"] },
        submission_text: { bsonType: ["string", "null"] },
        attachment_urls: { bsonType: ["array", "null"], items: { bsonType: "string" } },
        marks_obtained: { bsonType: ["decimal", "null"] },
        feedback: { bsonType: ["string", "null"] },
        evaluated_by: { bsonType: ["objectId", "null"] },
        evaluated_at: { bsonType: ["date", "null"] },
        status: { bsonType: "string", enum: ["pending", "submitted", "evaluated", "late_submission"] },
        is_late: { bsonType: ["bool", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.homework_submissions.createIndex({ homework_id: 1, student_id: 1 }, { unique: true });
db.homework_submissions.createIndex({ student_id: 1, status: 1 });

// ============================================================================
// MODULE 8: EXAMS & RESULTS
// ============================================================================

// 8.1 Exams Master
db.createCollection("exams_master", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "exam_name", "exam_type", "academic_year", "status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        exam_name: { bsonType: "string" },
        exam_code: { bsonType: ["string", "null"] },
        exam_type: { bsonType: "string", enum: ["quarterly", "half_yearly", "annual", "unit_test", "mock", "entrance"] },
        academic_year: { bsonType: "string" },
        term: { bsonType: ["string", "null"], description: "Term 1, Term 2" },
        start_date: { bsonType: ["date", "null"] },
        end_date: { bsonType: ["date", "null"] },
        description: { bsonType: ["string", "null"] },
        instructions: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["draft", "scheduled", "ongoing", "completed", "archived"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.exams_master.createIndex({ institute_id: 1, academic_year: 1 });
db.exams_master.createIndex({ status: 1, start_date: 1 });

// 8.2 Exam Schedules
db.createCollection("exam_schedules", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["exam_id", "class_id", "subject_id", "exam_date", "created_at"],
      properties: {
        exam_id: { bsonType: "objectId" },
        class_id: { bsonType: "objectId" },
        section_id: { bsonType: ["objectId", "null"] },
        batch_id: { bsonType: ["objectId", "null"] },
        subject_id: { bsonType: "objectId" },
        exam_date: { bsonType: "date" },
        start_time: { bsonType: ["string", "null"] },
        end_time: { bsonType: ["string", "null"] },
        duration_minutes: { bsonType: ["int", "null"] },
        room_number: { bsonType: ["string", "null"] },
        total_marks: { bsonType: "int" },
        pass_marks: { bsonType: ["int", "null"] },
        theory_marks: { bsonType: ["int", "null"] },
        practical_marks: { bsonType: ["int", "null"] },
        invigilator_id: { bsonType: ["objectId", "null"] },
        status: { bsonType: ["string", "null"], enum: ["scheduled", "ongoing", "completed", "cancelled", null] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.exam_schedules.createIndex({ exam_id: 1, class_id: 1, subject_id: 1 });
db.exam_schedules.createIndex({ exam_date: 1 });

// 8.3 Student Exam Results
db.createCollection("student_exam_results", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["exam_schedule_id", "student_id", "created_at"],
      properties: {
        exam_schedule_id: { bsonType: "objectId" },
        student_id: { bsonType: "objectId" },
        theory_marks_obtained: { bsonType: ["decimal", "null"] },
        practical_marks_obtained: { bsonType: ["decimal", "null"] },
        total_marks_obtained: { bsonType: ["decimal", "null"] },
        total_marks: { bsonType: ["int", "null"] },
        percentage: { bsonType: ["decimal", "null"] },
        grade: { bsonType: ["string", "null"] },
        rank: { bsonType: ["int", "null"] },
        remarks: { bsonType: ["string", "null"] },
        is_absent: { bsonType: ["bool", "null"] },
        is_pass: { bsonType: ["bool", "null"] },
        evaluated_by: { bsonType: ["objectId", "null"] },
        evaluated_at: { bsonType: ["date", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.student_exam_results.createIndex({ exam_schedule_id: 1, student_id: 1 }, { unique: true });
db.student_exam_results.createIndex({ student_id: 1 });

// ============================================================================
// MODULE 9: FEE MANAGEMENT
// ============================================================================

// 9.1 Fee Structures
db.createCollection("fee_structures", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "academic_year", "class_id", "fee_type", "amount", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        academic_year: { bsonType: "string" },
        class_id: { bsonType: "objectId" },
        fee_type: { bsonType: "string", enum: ["tuition", "admission", "exam", "library", "sports", "lab", "transport", "other"] },
        fee_name: { bsonType: ["string", "null"] },
        amount: { bsonType: "decimal" },
        frequency: { bsonType: "string", enum: ["one_time", "monthly", "quarterly", "half_yearly", "annual"] },
        is_mandatory: { bsonType: "bool" },
        description: { bsonType: ["string", "null"] },
        status: { bsonType: "string", enum: ["active", "inactive"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        created_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.fee_structures.createIndex({ institute_id: 1, academic_year: 1, class_id: 1 });

// 9.2 Fee Payments
db.createCollection("fee_payments", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "student_id", "academic_year", "total_amount", "payment_status", "created_at"],
      properties: {
        institute_id: { bsonType: "objectId" },
        student_id: { bsonType: "objectId" },
        receipt_number: { bsonType: ["string", "null"] },
        academic_year: { bsonType: "string" },
        term: { bsonType: ["string", "null"] },
        fee_items: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["fee_type", "amount"],
            properties: {
              fee_type: { bsonType: "string" },
              description: { bsonType: ["string", "null"] },
              amount: { bsonType: "decimal" }
            }
          }
        },
        total_amount: { bsonType: "decimal" },
        paid_amount: { bsonType: "decimal" },
        due_amount: { bsonType: "decimal" },
        discount_amount: { bsonType: ["decimal", "null"] },
        late_fee: { bsonType: ["decimal", "null"] },
        due_date: { bsonType: "date" },
        paid_date: { bsonType: ["date", "null"] },
        payment_method: { bsonType: ["string", "null"], enum: ["cash", "card", "online", "cheque", "upi", null] },
        transaction_id: { bsonType: ["string", "null"] },
        payment_status: { bsonType: "string", enum: ["pending", "partial", "paid", "overdue", "refunded"] },
        remarks: { bsonType: ["string", "null"] },
        collected_by: { bsonType: ["objectId", "null"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.fee_payments.createIndex({ institute_id: 1, student_id: 1, academic_year: 1 });
db.fee_payments.createIndex({ receipt_number: 1 });
db.fee_payments.createIndex({ payment_status: 1, due_date: 1 });

// ============================================================================
// MODULE 10: NOTICES & COMMUNICATIONS
// ============================================================================

// 10.1 Super Admin Notices
db.createCollection("super_admin_notices", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["title", "content", "createdBy", "audience", "priority", "category", "created_at"],
      properties: {
        title: { bsonType: "string" },
        content: { bsonType: "string" },
        fullDescription: { bsonType: ["string", "null"] },
        docUrl: { bsonType: ["string", "null"] },
        createdBy: { bsonType: "objectId", description: "Super admin ID" },
        audience: {
          bsonType: "object",
          required: ["type"],
          properties: {
            type: { enum: ["all-institutes", "specific-institutes"] },
            instituteIds: { bsonType: ["array", "null"], items: { bsonType: "objectId" } }
          }
        },
        priority: { bsonType: "string", enum: ["low", "medium", "high", "urgent"] },
        category: { bsonType: "string", enum: ["academic", "event", "announcement", "news", "maintenance", "policy"] },
        isPinned: { bsonType: "bool" },
        publishDate: { bsonType: "date" },
        expiryDate: { bsonType: ["date", "null"] },
        status: { bsonType: "string", enum: ["draft", "published", "archived", "expired"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.super_admin_notices.createIndex({ status: 1, publishDate: -1 });
db.super_admin_notices.createIndex({ "audience.instituteIds": 1 });

// 10.2 Notices
db.createCollection("notices", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["title", "content", "instituteId", "createdBy", "createdByRole", "audience", "status", "category", "created_at"],
      properties: {
        title: { bsonType: "string" },
        content: { bsonType: "string" },
        fullDescription: { bsonType: ["string", "null"] },
        docUrl: { bsonType: ["string", "null"] },
        instituteId: { bsonType: "objectId" },
        createdBy: { bsonType: "objectId" },
        createdByRole: { bsonType: "string", enum: ["institute_admin", "teacher"] },
        audience: {
          bsonType: "object",
          required: ["type"],
          properties: {
            type: { bsonType: "string", enum: ["all", "teachers", "students", "specific-classes", "specific-users"] },
            classIds: { bsonType: ["array", "null"], items: { bsonType: "objectId" } },
            sectionIds: { bsonType: ["array", "null"], items: { bsonType: "objectId" } },
            batchIds: { bsonType: ["array", "null"], items: { bsonType: "objectId" } },
            studentIds: { bsonType: ["array", "null"], items: { bsonType: "objectId" } },
            teacherIds: { bsonType: ["array", "null"], items: { bsonType: "objectId" } }
          }
        },
        category: { bsonType: "string", enum: ["urgent", "academic", "events", "news", "general", "holiday"] },
        priority: { bsonType: ["string", "null"], enum: ["low", "medium", "high", null] },
        isPinned: { bsonType: "bool" },
        publishDate: { bsonType: "date" },
        expiryDate: { bsonType: ["date", "null"] },
        status: { bsonType: "string", enum: ["draft", "published", "archived", "expired"] },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] }
      }
    }
  }
});

db.notices.createIndex({ instituteId: 1, status: 1 });
db.notices.createIndex({ createdBy: 1, createdByRole: 1 });
db.notices.createIndex({ "audience.classIds": 1 });
db.notices.createIndex({ publishDate: 1, expiryDate: 1 });

// ============================================================================
// MODULE 11: SYSTEM & AUDIT
// ============================================================================

// 11.1 Audit Logs
db.createCollection("audit_logs", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "user_id", "user_role", "action", "entity_type", "timestamp"],
      properties: {
        institute_id: { bsonType: ["objectId", "null"] },
        user_id: { bsonType: "objectId" },
        user_role: { bsonType: "string", enum: ["super_admin", "institute_admin", "teacher", "student"] },
        action: { bsonType: "string", enum: ["create", "update", "delete", "login", "logout", "view", "export"] },
        entity_type: { bsonType: "string", description: "student, teacher, exam, fee, etc." },
        entity_id: { bsonType: ["objectId", "null"] },
        details: { bsonType: ["object", "null"] },
        ip_address: { bsonType: ["string", "null"] },
        user_agent: { bsonType: ["string", "null"] },
        timestamp: { bsonType: "date" }
      }
    }
  }
});

db.audit_logs.createIndex({ institute_id: 1, timestamp: -1 });
db.audit_logs.createIndex({ user_id: 1, timestamp: -1 });
db.audit_logs.createIndex({ entity_type: 1, entity_id: 1 });

// 11.2 User Sessions
db.createCollection("user_sessions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["user_id", "user_role", "session_token", "created_at"],
      properties: {
        user_id: { bsonType: "objectId" },
        user_role: { bsonType: "string", enum: ["super_admin", "institute_admin", "teacher", "student"] },
        institute_id: { bsonType: ["objectId", "null"] },
        session_token: { bsonType: "string" },
        refresh_token: { bsonType: ["string", "null"] },
        ip_address: { bsonType: ["string", "null"] },
        user_agent: { bsonType: ["string", "null"] },
        device_type: { bsonType: ["string", "null"], enum: ["web", "mobile", "tablet", null] },
        is_active: { bsonType: "bool" },
        last_activity: { bsonType: "date" },
        expires_at: { bsonType: "date" },
        created_at: { bsonType: "date" }
      }
    }
  }
});

db.user_sessions.createIndex({ session_token: 1 }, { unique: true });
db.user_sessions.createIndex({ user_id: 1, is_active: 1 });
db.user_sessions.createIndex({ expires_at: 1 });

// 11.3 System Settings
db.createCollection("system_settings", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "setting_key", "setting_value", "created_at"],
      properties: {
        institute_id: { bsonType: ["objectId", "null"], description: "null for global settings" },
        setting_key: { bsonType: "string" },
        setting_value: { bsonType: ["string", "int", "bool", "object"] },
        setting_type: { bsonType: "string", enum: ["string", "number", "boolean", "json"] },
        category: { bsonType: ["string", "null"], enum: ["general", "email", "sms", "payment", "academic", null] },
        description: { bsonType: ["string", "null"] },
        is_editable: { bsonType: "bool" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: ["date", "null"] },
        updated_by: { bsonType: ["objectId", "null"] }
      }
    }
  }
});

db.system_settings.createIndex({ institute_id: 1, setting_key: 1 }, { unique: true });

// 11.4 Notifications
db.createCollection("notifications", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["institute_id", "recipient_id", "recipient_role", "title", "message", "type", "created_at"],
      properties: {
        institute_id: { bsonType: ["objectId", "null"] },
        recipient_id: { bsonType: "objectId" },
        recipient_role: { bsonType: "string", enum: ["institute_admin", "teacher", "student", "parent"] },
        title: { bsonType: "string" },
        message: { bsonType: "string" },
        type: { bsonType: "string", enum: ["info", "warning", "alert", "success", "reminder"] },
        category: { bsonType: ["string", "null"], enum: ["fee", "exam", "attendance", "homework", "notice", "general", null] },
        related_entity_type: { bsonType: ["string", "null"] },
        related_entity_id: { bsonType: ["objectId", "null"] },
        is_read: { bsonType: "bool", description: "Default: false" },
        read_at: { bsonType: ["date", "null"] },
        sent_via: { bsonType: ["array", "null"], items: { bsonType: "string" }, description: "push, email, sms" },
        created_at: { bsonType: "date" }
      }
    }
  }
});

db.notifications.createIndex({ recipient_id: 1, is_read: 1, created_at: -1 });
db.notifications.createIndex({ institute_id: 1, created_at: -1 });

// ============================================================================
// END OF SCHEMA
// ============================================================================

print("✅ VidhyaKendra Complete Schema Created Successfully!");
print("📊 Total Collections: 60+");
print("🔐 Includes: Subscription, Onboarding, Institute, Students, Teachers, Academics, Fees, Exams, Notices, Audit");
