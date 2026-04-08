'use client'

import React, { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLeft, User, BookOpen, Phone, Mail, MapPin, FileCheck,
  Calendar, Users, Key, ImageIcon, Shield, Loader2, AlertCircle,
} from 'lucide-react'
import Link from 'next/link'
import {
  fetchAllStudentDetails,
  StudentDetailsData,
} from '@/lib/api/students' 

// ─── Skeleton ────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="rounded-xl border bg-card p-6 space-y-4 animate-pulse">
      <div className="h-5 w-40 bg-muted rounded" />
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex justify-between">
          <div className="h-4 w-28 bg-muted rounded" />
          <div className="h-4 w-36 bg-muted rounded" />
        </div>
      ))}
    </div>
  )
}

// ─── InfoItem ────────────────────────────────────────────────────────────────
function InfoItem({
  label,
  value,
  icon,
}: {
  label: string
  value?: string | React.ReactNode
  icon?: React.ReactNode
}) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-border/50 last:border-0">
      <span className="text-sm text-muted-foreground font-medium flex items-center gap-2">
        {icon}
        {label}
      </span>
      <span className="text-sm font-semibold text-foreground text-right">{value || 'N/A'}</span>
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function StudentDetailsPage() {
  const { user } = useAuth()
  const [data, setData] = useState<StudentDetailsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user?.studentId) return

    setLoading(true)
    setError(null)

    fetchAllStudentDetails(user.studentId)
      .then(setData)
      .catch((err) => setError(err.message ?? 'Failed to load student details.'))
      .finally(() => setLoading(false))
  }, [user?.studentId])

  if (!user) return null

  // ── Error state ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-8">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <p className="text-lg font-semibold text-destructive">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    )
  }

  const student = data?.student
  const auth = data?.auth
  const contacts = data?.contacts ?? []
  const addresses = data?.addresses ?? []
  const guardians = data?.guardians ?? []
  const identityDocs = data?.identityDocs ?? []
  const academicDocs = data?.academicDocs ?? []
  const mapping = data?.academicMapping
  const classTeacher = data?.classTeacher

  // ── Student photo from identity docs ──────────────────────────────────────
  const BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/sms', '') ?? 'http://localhost:4000'
  const photoDoc = identityDocs.find((d) => d.document_type === 'student_photo')
  const photoUrl = photoDoc?.file_url ? `${BASE_URL}${photoDoc.file_url}` : null

  return (
    <div className="min-h-screen bg-background">
      {/* ── Hero Header ─────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-primary via-secondary to-accent p-4 sm:p-6 md:p-8">
        <div className="max-w-6xl mx-auto">
          <Link href="/dashboard">
            <Button variant="ghost" className="mb-4 text-white hover:bg-white/10">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>

          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-full border-4 border-white shadow-2xl overflow-hidden bg-white flex items-center justify-center">
                {loading ? (
                  <Loader2 className="h-10 w-10 text-primary animate-spin" />
                ) : photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl} alt={student?.full_name ?? 'Student'} className="object-cover w-full h-full" />
                ) : (
                  <User className="h-10 w-10 text-muted-foreground" />
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-green-500 border-4 border-white flex items-center justify-center">
                <Shield className="h-4 w-4 text-white" />
              </div>
            </div>

            {/* Name / meta */}
            <div className="text-center sm:text-left text-white flex-1">
              {loading ? (
                <div className="space-y-2">
                  <div className="h-8 w-56 bg-white/20 rounded animate-pulse mx-auto sm:mx-0" />
                  <div className="h-5 w-72 bg-white/20 rounded animate-pulse mx-auto sm:mx-0" />
                </div>
              ) : (
                <>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">
                    {student?.full_name ?? user.name}
                  </h1>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3 text-xs sm:text-sm md:text-base">
                    {student?.student_code && (
                      <span className="px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
                        {student.student_code}
                      </span>
                    )}
                    {(mapping?.class_id?.class_name || student?.class_id?.class_name) && (
                      <span className="px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
                        {mapping?.class_id?.class_name ?? student?.class_id?.class_name}
                        {' – '}
                        {mapping?.section_id?.section_name ?? student?.section_id?.section_name}
                      </span>
                    )}
                    {(mapping?.roll_number || student?.roll_number) && (
                      <span className="px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
                        Roll No: {mapping?.roll_number ?? student?.roll_number}
                      </span>
                    )}
                    <Badge
                      className={`${
                        student?.status === 'active' ? 'bg-green-500' : 'bg-gray-500'
                      } text-white border-0`}
                    >
                      {(student?.status ?? 'N/A').toUpperCase()}
                    </Badge>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid gap-6 md:grid-cols-2">

          {/* Student Photograph */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-primary" />
                Student Photograph
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="h-48 w-48 bg-muted rounded-lg animate-pulse" />
              ) : (
                <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                  <div className="relative h-48 w-48 rounded-lg overflow-hidden border-2 border-border shadow-lg flex-shrink-0 bg-muted flex items-center justify-center">
                    {photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photoUrl} alt="Student Photo" className="object-cover w-full h-full" />
                    ) : (
                      <User className="h-16 w-16 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 space-y-3">
                    {photoDoc && (
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="secondary"
                          className={
                            photoDoc.verification_status === 'approved'
                              ? 'bg-green-100 text-green-700'
                              : photoDoc.verification_status === 'rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }
                        >
                          <FileCheck className="h-3 w-3 mr-1" />
                          {photoDoc.verification_status.charAt(0).toUpperCase() +
                            photoDoc.verification_status.slice(1)}
                        </Badge>
                      </div>
                    )}
                    <p className="text-sm text-muted-foreground">
                      Official student photograph for academic records and identification purposes.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Authentication Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5 text-primary" />
                Authentication Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <SkeletonCard />
              ) : auth ? (
                <>
                  <InfoItem label="Username" value={auth.username} />
                  <InfoItem
                    label="Account Status"
                    value={
                      <Badge variant={auth.status === 'active' ? 'default' : 'destructive'}>
                        {auth.status.toUpperCase()}
                      </Badge>
                    }
                  />
                  <InfoItem label="First Login" value={auth.is_first_login ? 'Yes' : 'No'} />
                  <InfoItem
                    label="Last Login"
                    value={
                      auth.last_login_at
                        ? new Date(auth.last_login_at).toLocaleString('en-IN')
                        : 'N/A'
                    }
                  />
                  <InfoItem
                    label="Member Since"
                    value={new Date(auth.created_at).toLocaleDateString('en-IN')}
                  />
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No auth data available.</p>
              )}
            </CardContent>
          </Card>

          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <SkeletonCard />
              ) : student ? (
                <>
                  <InfoItem label="Full Name" value={student.full_name} />
                  <InfoItem
                    label="Date of Birth"
                    value={
                      student.date_of_birth
                        ? new Date(student.date_of_birth).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })
                        : 'N/A'
                    }
                  />
                  <InfoItem
                    label="Gender"
                    value={
                      student.gender
                        ? student.gender.charAt(0).toUpperCase() + student.gender.slice(1)
                        : 'N/A'
                    }
                  />
                  <InfoItem label="Blood Group" value={student.blood_group} />
                  <InfoItem label="Student Type" value={student.student_type} />
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No personal data available.</p>
              )}
            </CardContent>
          </Card>

          {/* Academic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Academic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <SkeletonCard />
              ) : (
                <>
                  <InfoItem label="Student Code" value={student?.student_code} />
                  <InfoItem
                    label="Roll Number"
                    value={mapping?.roll_number ?? student?.roll_number}
                  />
                  <InfoItem
                    label="Class"
                    value={
                      mapping?.class_id?.class_name ?? student?.class_id?.class_name
                    }
                  />
                  <InfoItem
                    label="Section"
                    value={
                      mapping?.section_id?.section_name ?? student?.section_id?.section_name
                    }
                  />
                  <InfoItem
                    label="Academic Year"
                    value={mapping?.academic_year ?? student?.academic_year}
                  />
                  {mapping?.joined_at && (
                    <InfoItem
                      label="Joined Date"
                      value={new Date(mapping.joined_at).toLocaleDateString('en-IN')}
                    />
                  )}
                  <InfoItem
                    label="Mapping Status"
                    value={
                      mapping?.status ? (
                        <Badge variant="secondary" className="capitalize">
                          {mapping.status}
                        </Badge>
                      ) : undefined
                    }
                  />
                </>
              )}
            </CardContent>
          </Card>

          {/* Class Teacher */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Class Teacher
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <SkeletonCard />
              ) : classTeacher ? (
                <>
                  <InfoItem label="Name" value={classTeacher.full_name} />
                  {classTeacher.subject && (
                    <InfoItem label="Subject" value={classTeacher.subject} />
                  )}
                  {classTeacher.email && (
                    <InfoItem
                      label="Email"
                      value={classTeacher.email}
                      icon={<Mail className="h-4 w-4" />}
                    />
                  )}
                  {classTeacher.mobile && (
                    <InfoItem
                      label="Phone"
                      value={classTeacher.mobile}
                      icon={<Phone className="h-4 w-4" />}
                    />
                  )}
                  {classTeacher.teacher_code && (
                    <InfoItem label="Teacher Code" value={classTeacher.teacher_code} />
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No class teacher assigned.</p>
              )}
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : contacts.length > 0 ? (
                <div className="space-y-4">
                  {contacts.map((contact) => (
                    <div key={contact._id} className="p-4 rounded-lg border bg-muted/50">
                      <div className="flex items-center justify-between mb-3">
                        <Badge variant="outline" className="capitalize">
                          {contact.contact_type}
                        </Badge>
                        {contact.is_primary && <Badge variant="default">Primary Contact</Badge>}
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{contact.mobile}</span>
                          {contact.mobile_verified && (
                            <Badge
                              variant="secondary"
                              className="text-xs bg-green-100 text-green-700"
                            >
                              <FileCheck className="h-3 w-3 mr-1" />
                              Verified
                            </Badge>
                          )}
                        </div>
                        {contact.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span className="truncate">{contact.email}</span>
                            {contact.email_verified && (
                              <Badge
                                variant="secondary"
                                className="text-xs bg-green-100 text-green-700"
                              >
                                <FileCheck className="h-3 w-3 mr-1" />
                                Verified
                              </Badge>
                            )}
                          </div>
                        )}
                        {contact.alternate_mobile && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              Alt: {contact.alternate_mobile}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No contact information available.</p>
              )}
            </CardContent>
          </Card>

          {/* Guardian Information */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Guardian Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-40 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : guardians.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {guardians.map((guardian) => (
                    <div key={guardian._id} className="p-4 rounded-lg border bg-muted/50">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-semibold text-base">{guardian.name}</p>
                          <Badge variant="outline" className="capitalize text-xs mt-1">
                            {guardian.relation}
                          </Badge>
                        </div>
                        {guardian.is_primary && <Badge variant="default">Primary</Badge>}
                      </div>
                      <Separator className="my-3" />
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{guardian.mobile}</span>
                        </div>
                        {guardian.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span className="truncate">{guardian.email}</span>
                          </div>
                        )}
                        {guardian.occupation && (
                          <div className="flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                            <span>{guardian.occupation}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No guardian information available.</p>
              )}
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Address Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-28 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : addresses.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {addresses.map((address) => (
                    <div key={address._id} className="p-4 rounded-lg border bg-muted/50">
                      <Badge variant="outline" className="capitalize mb-3">
                        {address.address_type} Address
                      </Badge>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div>
                            <p>{address.address}</p>
                            <p className="text-muted-foreground mt-1">
                              {address.city}, {address.state} – {address.pincode}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No address information available.</p>
              )}
            </CardContent>
          </Card>

          {/* Identity Documents */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-primary" />
                Identity Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : identityDocs.length > 0 ? (
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {identityDocs.map((doc) => (
                    <div
                      key={doc._id}
                      className="p-4 rounded-lg border bg-muted/50 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <FileCheck className="h-5 w-5 text-primary" />
                        <Badge
                          variant={
                            doc.verification_status === 'approved'
                              ? 'default'
                              : doc.verification_status === 'pending'
                              ? 'secondary'
                              : 'destructive'
                          }
                          className="capitalize text-xs"
                        >
                          {doc.verification_status}
                        </Badge>
                      </div>
                      <p className="font-medium text-sm capitalize">
                        {doc.document_type.replace(/_/g, ' ')}
                      </p>
                      {doc.remarks && (
                        <p className="text-xs text-muted-foreground mt-1">{doc.remarks}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No identity documents uploaded.</p>
              )}
            </CardContent>
          </Card>

          {/* Academic Documents */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Academic Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-28 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : academicDocs.length > 0 ? (
                <div className="space-y-4">
                  {academicDocs.map((doc) => (
                    <div key={doc._id} className="p-4 rounded-lg border bg-muted/50">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2">
                          <FileCheck className="h-5 w-5 text-primary" />
                          <p className="font-semibold capitalize">
                            {doc.document_type.replace(/_/g, ' ')}
                          </p>
                        </div>
                        <Badge
                          variant={
                            doc.verification_status === 'approved'
                              ? 'default'
                              : doc.verification_status === 'pending'
                              ? 'secondary'
                              : 'destructive'
                          }
                          className="capitalize w-fit"
                        >
                          {doc.verification_status}
                        </Badge>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                        {doc.academic_year && <p>Academic Year: {doc.academic_year}</p>}
                        {doc.previous_school_name && <p>School: {doc.previous_school_name}</p>}
                        {doc.previous_board && <p>Board: {doc.previous_board}</p>}
                        {doc.class_completed && <p>Class: {doc.class_completed}</p>}
                      </div>
                      {doc.remarks && (
                        <p className="text-xs text-muted-foreground mt-2 italic">{doc.remarks}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No academic documents uploaded.</p>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  )
}





































































































// 'use client'

// import React from "react" 

// import { useAuth } from '@/lib/auth-context'
// import { Button } from '@/components/ui/button'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Avatar, AvatarFallback } from '@/components/ui/avatar'
// import { Badge } from '@/components/ui/badge'
// import { Separator } from '@/components/ui/separator'
// import { ArrowLeft, User, BookOpen, Phone, Mail, MapPin, FileCheck, Calendar, Users, Key, ImageIcon, Shield } from 'lucide-react'
// import Link from 'next/link'
// import { mockStudentDetails } from '@/lib/mock-data'

// export default function StudentDetailsPage() { 
//   const { user } = useAuth()  

//   if (!user) return null

//   return (
//     <div className="min-h-screen bg-background">
//       <div className="bg-gradient-to-br from-primary via-secondary to-accent p-4 sm:p-6 md:p-8">
//         <div className="max-w-6xl mx-auto">
//           <Link href="/dashboard">
//             <Button variant="ghost" className="mb-4 text-white hover:bg-white/10">
//               <ArrowLeft className="h-4 w-4 mr-2" />
//               Back to Dashboard
//             </Button>
//           </Link>
          
//           <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
//             <div className="relative">
//               <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-full border-4 border-white shadow-2xl overflow-hidden bg-white">
//                 <ImageIcon src="/student-photo.jpg" alt={user?.name || 'Student'} className="object-cover" />
//               </div>
//               <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-green-500 border-4 border-white flex items-center justify-center">
//                 <Shield className="h-4 w-4 text-white" />
//               </div>
//             </div>
            
//             <div className="text-center sm:text-left text-white flex-1">
//               <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">{mockStudentDetails.fullName}</h1>
//               <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3 text-xs sm:text-sm md:text-base">
//                 <span className="px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
//                   {mockStudentDetails.studentCode}
//                 </span>
//                 <span className="px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
//                   {mockStudentDetails.academic.className} - {mockStudentDetails.academic.sectionName}
//                 </span>
//                 <span className="px-3 py-1 bg-white/20 rounded-full backdrop-blur-sm">
//                   Roll No: {mockStudentDetails.academic.rollNumber}
//                 </span>
//                 <Badge className={`${mockStudentDetails.status === 'active' ? 'bg-green-500' : 'bg-gray-500'} text-white border-0`}>
//                   {mockStudentDetails.status.toUpperCase()}
//                 </Badge>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
//         <div className="grid gap-6 md:grid-cols-2">
          
//           {/* Student Photo Card */}
//           <Card className="md:col-span-2">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <ImageIcon className="h-5 w-5 text-primary" />
//                 Student Photograph
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
//                 <div className="relative h-48 w-48 rounded-lg overflow-hidden border-2 border-border shadow-lg flex-shrink-0">
//                   <ImageIcon src="/student-photo.jpg" alt="Student Photo" className="object-cover" />
//                 </div>
//                 <div className="flex-1 space-y-3">
//                   <div className="flex items-center gap-2">
//                     <Badge variant="secondary" className="bg-green-100 text-green-700">
//                       <FileCheck className="h-3 w-3 mr-1" />
//                       Verified
//                     </Badge>
//                     <span className="text-sm text-muted-foreground">Last updated: Jan 15, 2024</span>
//                   </div>
//                   <p className="text-sm text-muted-foreground">
//                     Official student photograph for academic records and identification purposes.
//                   </p>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           {/* Authentication Information */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <Key className="h-5 w-5 text-primary" />
//                 Authentication Details
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <InfoItem label="Username" value={mockStudentDetails.auth.username} />
//               <InfoItem label="Account Status" value={
//                 <Badge variant={mockStudentDetails.auth.status === 'active' ? 'default' : 'destructive'}>
//                   {mockStudentDetails.auth.status.toUpperCase()}
//                 </Badge>
//               } />
//               <InfoItem label="First Login" value={mockStudentDetails.auth.isFirstLogin ? 'Yes' : 'No'} />
//               <InfoItem label="Last Login" value={new Date(mockStudentDetails.auth.lastLoginAt).toLocaleString('en-IN')} />
//             </CardContent>
//           </Card>

//           {/* Personal Information */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <User className="h-5 w-5 text-primary" />
//                 Personal Information
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <InfoItem label="Full Name" value={mockStudentDetails.fullName} />
//               <InfoItem label="Date of Birth" value={new Date(mockStudentDetails.dateOfBirth).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} />
//               <InfoItem label="Gender" value={mockStudentDetails.gender} />
//               <InfoItem label="Blood Group" value={mockStudentDetails.bloodGroup} />
//               <InfoItem label="Student Type" value={mockStudentDetails.studentType} />
//             </CardContent>
//           </Card>

//           {/* Academic Information */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <BookOpen className="h-5 w-5 text-primary" />
//                 Academic Information
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <InfoItem label="Student Code" value={mockStudentDetails.studentCode} />
//               <InfoItem label="Roll Number" value={mockStudentDetails.academic.rollNumber} />
//               <InfoItem label="Class" value={mockStudentDetails.academic.className} />
//               <InfoItem label="Section" value={mockStudentDetails.academic.sectionName} />
//               <InfoItem label="Academic Year" value={mockStudentDetails.academic.academicYear} />
//               <InfoItem label="Joined Date" value={new Date(mockStudentDetails.academic.joinedAt).toLocaleDateString('en-IN')} />
//               <InfoItem label="Status" value={
//                 <Badge variant="secondary" className="capitalize">{mockStudentDetails.academic.status}</Badge>
//               } />
//             </CardContent>
//           </Card>

//           {/* Class Teacher */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <Users className="h-5 w-5 text-primary" />
//                 Class Teacher
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               {mockStudentDetails.academic.classTeacher && (
//                 <>
//                   <InfoItem label="Name" value={mockStudentDetails.academic.classTeacher.name} />
//                   <InfoItem label="Subject" value={mockStudentDetails.academic.classTeacher.subject} />
//                   <InfoItem 
//                     label="Email" 
//                     value={mockStudentDetails.academic.classTeacher.email}
//                     icon={<Mail className="h-4 w-4" />}
//                   />
//                   <InfoItem 
//                     label="Phone" 
//                     value={mockStudentDetails.academic.classTeacher.phone}
//                     icon={<Phone className="h-4 w-4" />}
//                   />
//                 </>
//               )}
//             </CardContent>
//           </Card>

//           {/* Contact Information */}
//           <Card className="md:col-span-2">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <Phone className="h-5 w-5 text-primary" />
//                 Contact Information
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="space-y-4">
//                 {mockStudentDetails.contactInfo.map((contact, index) => (
//                   <div key={index} className="p-4 rounded-lg border bg-muted/50">
//                     <div className="flex items-center justify-between mb-3">
//                       <Badge variant="outline" className="capitalize">{contact.contactType}</Badge>
//                       {contact.isPrimary && <Badge variant="default">Primary Contact</Badge>}
//                     </div>
//                     <div className="grid sm:grid-cols-2 gap-3 text-sm">
//                       <div className="flex items-center gap-2">
//                         <Phone className="h-4 w-4 text-muted-foreground" />
//                         <span>{contact.mobile}</span>
//                         {contact.mobileVerified && (
//                           <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
//                             <FileCheck className="h-3 w-3 mr-1" />
//                             Verified
//                           </Badge>
//                         )}
//                       </div>
//                       <div className="flex items-center gap-2">
//                         <Mail className="h-4 w-4 text-muted-foreground" />
//                         <span className="truncate">{contact.email}</span>
//                         {contact.emailVerified && (
//                           <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
//                             <FileCheck className="h-3 w-3 mr-1" />
//                             Verified
//                           </Badge>
//                         )}
//                       </div>
//                       {contact.alternateMobile && (
//                         <div className="flex items-center gap-2">
//                           <Phone className="h-4 w-4 text-muted-foreground" />
//                           <span className="text-muted-foreground">Alt: {contact.alternateMobile}</span>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </CardContent>
//           </Card>

//           {/* Guardian Information */}
//           <Card className="md:col-span-2">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <Users className="h-5 w-5 text-primary" />
//                 Guardian Information
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="grid sm:grid-cols-2 gap-4">
//                 {mockStudentDetails.guardians.map((guardian, index) => (
//                   <div key={index} className="p-4 rounded-lg border bg-muted/50">
//                     <div className="flex items-center justify-between mb-3">
//                       <div>
//                         <p className="font-semibold text-base">{guardian.name}</p>
//                         <Badge variant="outline" className="capitalize text-xs mt-1">{guardian.relation}</Badge>
//                       </div>
//                       {guardian.isPrimary && <Badge variant="default">Primary</Badge>}
//                     </div>
//                     <Separator className="my-3" />
//                     <div className="space-y-2 text-sm">
//                       <div className="flex items-center gap-2">
//                         <Phone className="h-4 w-4 text-muted-foreground" />
//                         <span>{guardian.mobile}</span>
//                       </div>
//                       {guardian.email && (
//                         <div className="flex items-center gap-2">
//                           <Mail className="h-4 w-4 text-muted-foreground" />
//                           <span className="truncate">{guardian.email}</span>
//                         </div>
//                       )}
//                       {guardian.occupation && (
//                         <div className="flex items-center gap-2">
//                           <BookOpen className="h-4 w-4 text-muted-foreground" />
//                           <span>{guardian.occupation}</span>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </CardContent>
//           </Card>

//           {/* Address Information */}
//           <Card className="md:col-span-2">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <MapPin className="h-5 w-5 text-primary" />
//                 Address Information
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="grid md:grid-cols-2 gap-6">
//                 {mockStudentDetails.addresses.map((address, index) => (
//                   <div key={index} className="p-4 rounded-lg border bg-muted/50">
//                     <Badge variant="outline" className="capitalize mb-3">{address.addressType} Address</Badge>
//                     <div className="space-y-2 text-sm">
//                       <div className="flex items-start gap-2">
//                         <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
//                         <div>
//                           <p>{address.address}</p>
//                           <p className="text-muted-foreground mt-1">
//                             {address.city}, {address.state} - {address.pincode}
//                           </p>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </CardContent>
//           </Card>

//           {/* Identity Documents */}
//           <Card className="md:col-span-2">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <FileCheck className="h-5 w-5 text-primary" />
//                 Identity Documents
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
//                 {mockStudentDetails.identityDocuments.map((doc, index) => (
//                   <div key={index} className="p-4 rounded-lg border bg-muted/50 hover:shadow-md transition-shadow">
//                     <div className="flex items-center justify-between mb-2">
//                       <FileCheck className="h-5 w-5 text-primary" />
//                       <Badge 
//                         variant={doc.verificationStatus === 'approved' ? 'default' : doc.verificationStatus === 'pending' ? 'secondary' : 'destructive'}
//                         className="capitalize text-xs"
//                       >
//                         {doc.verificationStatus}
//                       </Badge>
//                     </div>
//                     <p className="font-medium text-sm capitalize">{doc.documentType.replace('_', ' ')}</p>
//                     {doc.remarks && <p className="text-xs text-muted-foreground mt-1">{doc.remarks}</p>}
//                   </div>
//                 ))}
//               </div>
//             </CardContent>
//           </Card>

//           {/* Academic Documents */}
//           <Card className="md:col-span-2">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <BookOpen className="h-5 w-5 text-primary" />
//                 Academic Documents
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="space-y-4">
//                 {mockStudentDetails.academicDocuments.map((doc, index) => (
//                   <div key={index} className="p-4 rounded-lg border bg-muted/50">
//                     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
//                       <div className="flex items-center gap-2">
//                         <FileCheck className="h-5 w-5 text-primary" />
//                         <p className="font-semibold capitalize">{doc.documentType.replace('_', ' ')}</p>
//                       </div>
//                       <Badge 
//                         variant={doc.verificationStatus === 'approved' ? 'default' : doc.verificationStatus === 'pending' ? 'secondary' : 'destructive'}
//                         className="capitalize w-fit"
//                       >
//                         {doc.verificationStatus}
//                       </Badge>
//                     </div>
//                     <div className="grid sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
//                       {doc.academicYear && <p>Academic Year: {doc.academicYear}</p>}
//                       {doc.previousSchoolName && <p>School: {doc.previousSchoolName}</p>}
//                       {doc.previousBoard && <p>Board: {doc.previousBoard}</p>}
//                       {doc.classCompleted && <p>Class: {doc.classCompleted}</p>}
//                     </div>
//                     {doc.remarks && (
//                       <p className="text-xs text-muted-foreground mt-2 italic">{doc.remarks}</p>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </div>
//   )
// } 

// function InfoItem({ label, value, icon }: { label: string; value?: string | React.ReactNode; icon?: React.ReactNode }) {
//   return (
//     <div className="flex justify-between items-start py-2 border-b border-border/50 last:border-0">
//       <span className="text-sm text-muted-foreground font-medium flex items-center gap-2">
//         {icon}
//         {label}
//       </span>
//       <span className="text-sm font-semibold text-foreground text-right">{value || 'N/A'}</span>
//     </div>
//   )
// }
