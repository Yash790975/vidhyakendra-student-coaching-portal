'use client'

import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Calendar,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Users,
  FileText,
  Shield,
  KeyRound,
  FileCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  fetchAllStudentDetails,
  StudentDetailsData,
// } from '@/lib/api/student-details'
} from '@/lib/api/students'

// ─── Skeleton helpers ─────────────────────────────────────────────────────────
function FieldSkeleton() {
  return (
    <div className="space-y-2">
      <div className="h-4 w-28 bg-muted rounded animate-pulse" />
      <div className="h-11 w-full bg-muted rounded-lg animate-pulse" />
    </div>
  )
}

function CardSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <FieldSkeleton key={i} />
      ))}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { user } = useAuth()
  const router = useRouter()

  const [data, setData] = useState<StudentDetailsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user?.studentId) return

    setLoading(true)
    setError(null)

    fetchAllStudentDetails(user.studentId)
      .then(setData)
      .catch((err) => setError(err.message ?? 'Failed to load profile data.'))
      .finally(() => setLoading(false))
  }, [user?.studentId])

  if (!user) return null

  const student   = data?.student
  const auth      = data?.auth
  const contacts  = data?.contacts   ?? []
  const addresses = data?.addresses  ?? []
  const guardians = data?.guardians  ?? []
  const identityDocs  = data?.identityDocs  ?? []
  const academicDocs  = data?.academicDocs  ?? []
  const mapping       = data?.academicMapping
  const classTeacher  = data?.classTeacher

  const BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/sms', '') ?? 'http://localhost:4000'
  const photoDoc = identityDocs.find((d) => d.document_type === 'student_photo')
  const photoUrl = photoDoc?.file_url ? `${BASE_URL}${photoDoc.file_url}` : null

  // ── Error state ──────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <p className="text-lg font-semibold text-destructive text-center">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">

      {/* ── Profile Header ─────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary via-primary/95 to-secondary p-6 sm:p-8 shadow-xl">
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">

            {/* Avatar / Photo */}
            <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full border-4 border-white/20 shadow-xl ring-4 ring-white/10 overflow-hidden bg-white/10 flex items-center justify-center flex-shrink-0">
              {loading ? (
                <Loader2 className="h-8 w-8 text-white animate-spin" />
              ) : photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoUrl} alt={student?.full_name ?? 'Student'} className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-xl sm:text-2xl font-bold">
                  {(student?.full_name ?? user.name)
                    ?.split(' ')
                    .map((n) => n[0])
                    .join('')}
                </span>
              )}
            </div>

            <div className="flex-1 text-white">
              {loading ? (
                <div className="space-y-3">
                  <div className="h-8 w-56 bg-white/20 rounded animate-pulse" />
                  <div className="h-5 w-80 bg-white/20 rounded animate-pulse" />
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                    <h1 className="text-2xl sm:text-3xl font-bold">
                      {student?.full_name ?? user.name}
                    </h1>
                    <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 w-fit capitalize">
                      {student?.status ?? 'Active'} Student
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-3 sm:gap-4 text-sm text-white/90">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4" />
                      <span>
                        {mapping?.class_id?.class_name ?? student?.class_id?.class_name ?? user.className ?? '—'}
                        {' – '}
                        {mapping?.section_id?.section_name ?? student?.section_id?.section_name ?? user.sectionName ?? '—'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>Roll No: {mapping?.roll_number ?? student?.roll_number ?? user.rollNumber ?? '—'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4" />
                      <span className="font-mono text-xs">
                        {student?.student_code ?? user.username}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-32 -translate-y-32" />
        </div>
      </div>

      {/* ── Class Teacher ───────────────────────────────────────────────────── */}
      {(loading || classTeacher) && (
        <Card className="border-2 shadow-lg bg-gradient-to-br from-card to-secondary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Class Teacher
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                <div className="h-16 w-16 rounded-full bg-muted animate-pulse" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 w-40 bg-muted rounded animate-pulse" />
                  <div className="h-4 w-60 bg-muted rounded animate-pulse" />
                </div>
              </div>
            ) : classTeacher ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                <Avatar className="h-16 w-16 border-2 border-primary/20">
                  <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                    {classTeacher.full_name
                      ?.split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 space-y-2">
                  <div>
                    <h3 className="text-lg font-semibold">{classTeacher.full_name}</h3>
                    {classTeacher.subject && (
                      <p className="text-sm text-muted-foreground">{classTeacher.subject} Teacher</p>
                    )}
                    {classTeacher.teacher_code && (
                      <p className="text-xs text-muted-foreground font-mono">{classTeacher.teacher_code}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm">
                    {classTeacher.email && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span className="break-all">{classTeacher.email}</span>
                      </div>
                    )}
                    {classTeacher.mobile && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        <span>{classTeacher.mobile}</span>
                      </div>
                    )}
                  </div>
                </div>

                {classTeacher.email && (
                  <Button variant="outline" size="sm" className="bg-transparent" asChild>
                    <a href={`mailto:${classTeacher.email}`}>
                      <Mail className="h-4 w-4 mr-2" />
                      Contact
                    </a>
                  </Button>
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}

      {/* ── Tabs ────────────────────────────────────────────────────────────── */}
      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto gap-2">
          <TabsTrigger value="details" className="text-xs sm:text-sm">Details</TabsTrigger>
          <TabsTrigger value="attendance" className="text-xs sm:text-sm" onClick={() => router.push('/attendance')}>
            Attendance
          </TabsTrigger>
          <TabsTrigger value="assignments" className="text-xs sm:text-sm" onClick={() => router.push('/homework')}>
            Assignments
          </TabsTrigger>
          <TabsTrigger value="grades" className="text-xs sm:text-sm" onClick={() => router.push('/grades')}>
            Grades
          </TabsTrigger>
          <TabsTrigger value="classes" className="text-xs sm:text-sm" onClick={() => router.push('/classes')}>
            Classes
          </TabsTrigger>
        </TabsList>

        {/* ── Details Tab ─────────────────────────────────────────────────── */}
        <TabsContent value="details" className="space-y-4 mt-6">

          <div className="grid gap-6 lg:grid-cols-2">

            {/* Personal Information */}
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {loading ? (
                  <CardSkeleton rows={4} />
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Full Name</Label>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-medium">{student?.full_name ?? '—'}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Gender</Label>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-medium capitalize">{student?.gender ?? '—'}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Date of Birth</Label>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {student?.date_of_birth
                            ? new Date(student.date_of_birth).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })
                            : '—'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Blood Group</Label>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-medium">{student?.blood_group ?? '—'}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Student Type</Label>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-medium capitalize">{student?.student_type ?? '—'}</span>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Academic Information */}
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  Academic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {loading ? (
                  <CardSkeleton rows={5} />
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Student Code</Label>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-mono font-medium">
                          {student?.student_code ?? '—'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Class & Section</Label>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-medium">
                          {mapping?.class_id?.class_name ?? student?.class_id?.class_name ?? '—'}
                          {' – '}
                          {mapping?.section_id?.section_name ?? student?.section_id?.section_name ?? '—'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Roll Number</Label>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-medium">
                          {mapping?.roll_number ?? student?.roll_number ?? '—'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Academic Year</Label>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-medium">
                          {mapping?.academic_year ?? student?.academic_year ?? '—'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Mapping Status</Label>
                      <div className="p-3 rounded-lg bg-muted/50">
                        <Badge variant="secondary" className="capitalize">
                          {mapping?.status ?? student?.status ?? '—'}
                        </Badge>
                      </div>
                    </div>

                    {mapping?.joined_at && (
                      <div className="space-y-2">
                        <Label className="text-sm text-muted-foreground">Joined Date</Label>
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {new Date(mapping.joined_at).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Account Information */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <CardSkeleton rows={2} />
                  <CardSkeleton rows={2} />
                </div>
              ) : auth ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Username</Label>
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <KeyRound className="h-4 w-4 text-muted-foreground" />
                      <span className="font-mono text-sm">{auth.username}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Account Status</Label>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <Badge
                        variant={auth.status === 'active' ? 'default' : 'destructive'}
                        className="capitalize"
                      >
                        {auth.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Last Login</Label>
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {auth.last_login_at
                          ? new Date(auth.last_login_at).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '—'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">First Login Pending</Label>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <Badge variant="outline">
                        {auth.is_first_login ? 'Yes' : 'No'}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Member Since</Label>
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {new Date(auth.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No account data available.</p>
              )}
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : contacts.length > 0 ? (
                <div className="space-y-3">
                  {contacts.map((contact) => (
                    <div
                      key={contact._id}
                      className="p-4 rounded-lg bg-muted/50 border border-border"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <Badge variant="outline" className="capitalize">
                          {contact.contact_type}
                        </Badge>
                        {contact.is_primary && <Badge variant="default">Primary Contact</Badge>}
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{contact.mobile}</span>
                          {contact.mobile_verified && (
                            <Badge variant="secondary" className="text-xs">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Verified
                            </Badge>
                          )}
                        </div>
                        {contact.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span className="truncate">{contact.email}</span>
                            {contact.email_verified && (
                              <Badge variant="secondary" className="text-xs">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Verified
                              </Badge>
                            )}
                          </div>
                        )}
                        {contact.alternate_mobile && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="h-4 w-4" />
                            <span>Alt: {contact.alternate_mobile}</span>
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
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Guardian Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : guardians.length > 0 ? (
                <div className="space-y-3">
                  {guardians.map((guardian) => (
                    <div
                      key={guardian._id}
                      className="p-4 rounded-lg bg-muted/50 border border-border"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold">{guardian.name}</h4>
                          <Badge variant="outline" className="capitalize text-xs mt-1">
                            {guardian.relation}
                          </Badge>
                        </div>
                        {guardian.is_primary && (
                          <Badge variant="default">Primary Guardian</Badge>
                        )}
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="h-4 w-4" />
                          <span>{guardian.mobile}</span>
                        </div>
                        {guardian.email && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="h-4 w-4" />
                            <span className="truncate">{guardian.email}</span>
                          </div>
                        )}
                        {guardian.occupation && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <FileText className="h-4 w-4" />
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
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Address Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-28 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : addresses.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {addresses.map((address) => (
                    <div
                      key={address._id}
                      className="p-4 rounded-lg bg-muted/50 border border-border"
                    >
                      <Badge variant="outline" className="mb-3 capitalize">
                        {address.address_type} Address
                      </Badge>
                      <div className="space-y-2 text-sm">
                        <p className="font-medium">{address.address}</p>
                        <p className="text-muted-foreground">
                          {address.city}, {address.state}
                        </p>
                        <p className="text-muted-foreground">PIN: {address.pincode}</p>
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
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-primary" />
                Identity Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : identityDocs.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {identityDocs.map((doc) => (
                    <div
                      key={doc._id}
                      className="p-4 rounded-lg bg-muted/50 border border-border flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <FileCheck className="h-5 w-5 text-primary flex-shrink-0" />
                        <div>
                          <p className="font-medium text-sm capitalize">
                            {doc.document_type.replace(/_/g, ' ')}
                          </p>
                          <Badge
                            variant={
                              doc.verification_status === 'approved'
                                ? 'default'
                                : doc.verification_status === 'rejected'
                                ? 'destructive'
                                : 'secondary'
                            }
                            className="text-xs mt-1 capitalize"
                          >
                            {doc.verification_status}
                          </Badge>
                        </div>
                      </div>
                      <CheckCircle2
                        className={`h-5 w-5 flex-shrink-0 ${
                          doc.verification_status === 'approved'
                            ? 'text-green-600'
                            : 'text-muted-foreground'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No identity documents uploaded.</p>
              )}
            </CardContent>
          </Card>

          {/* Academic Documents */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Academic Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : academicDocs.length > 0 ? (
                <div className="space-y-3">
                  {academicDocs.map((doc) => (
                    <div
                      key={doc._id}
                      className="p-4 rounded-lg bg-muted/50 border border-border"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-primary flex-shrink-0" />
                          <div>
                            <p className="font-medium text-sm capitalize">
                              {doc.document_type.replace(/_/g, ' ')}
                            </p>
                            {doc.previous_school_name && (
                              <p className="text-xs text-muted-foreground mt-1">
                                From: {doc.previous_school_name}
                              </p>
                            )}
                          </div>
                        </div>
                        <Badge
                          variant={
                            doc.verification_status === 'approved'
                              ? 'default'
                              : doc.verification_status === 'rejected'
                              ? 'destructive'
                              : 'secondary'
                          }
                          className="text-xs capitalize"
                        >
                          {doc.verification_status}
                        </Badge>
                      </div>
                      {(doc.academic_year || doc.previous_board || doc.class_completed) && (
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          {doc.academic_year && <span>Year: {doc.academic_year}</span>}
                          {doc.previous_board && <span>Board: {doc.previous_board}</span>}
                          {doc.class_completed && <span>Class: {doc.class_completed}</span>}
                        </div>
                      )}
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

        </TabsContent>

        {/* ── Other tabs (redirect stubs) ──────────────────────────────────── */}
        <TabsContent value="attendance" className="mt-6">
          <Card className="border-2">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">Redirecting to Attendance page...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assignments" className="mt-6">
          <Card className="border-2">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">Redirecting to Assignments page...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="grades" className="mt-6">
          <Card className="border-2">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">Redirecting to Grades page...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="classes" className="mt-6">
          <Card className="border-2">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">Redirecting to Classes page...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}



















































































// 'use client'

// import { useAuth } from '@/lib/auth-context'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Label } from '@/components/ui/label'
// import { Avatar, AvatarFallback } from '@/components/ui/avatar'
// import { Badge } from '@/components/ui/badge'
// import { Progress } from '@/components/ui/progress'
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
// import { 
//   User, 
//   Mail, 
//   Phone, 
//   MapPin, 
//   GraduationCap, 
//   Calendar, 
//   Award, 
//   BookOpen, 
//   CheckCircle2,
//   Clock,
//   AlertCircle,
//   Users,
//   FileText,
//   Shield,
//   KeyRound,
//   FileCheck,
//   ArrowRight
// } from 'lucide-react'
// import { mockGrades, mockHomework, mockAttendance, mockSchedule, mockStudentDetails } from '@/lib/mock-data'
// import Link from 'next/link'
// import { useRouter } from 'next/navigation'

// export default function ProfilePage() {
//   const { user } = useAuth()
//   const router = useRouter()

//   const overallGrade = Math.round(
//     mockGrades.reduce((acc, grade) => acc + (grade.grade / grade.maxGrade) * 100, 0) / mockGrades.length
//   )

//   const completedHomework = mockHomework.filter(hw => hw.status === 'submitted' || hw.status === 'graded').length
//   const totalHomework = mockHomework.length
//   const pendingHomework = mockHomework.filter(hw => hw.status === 'pending' || hw.status === 'overdue')

//   const totalClasses = mockAttendance.length
//   const presentClasses = mockAttendance.filter(a => a.status === 'present').length
//   const attendanceRate = Math.round((presentClasses / totalClasses) * 100)

//   return (
//     <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
//       {/* Profile Header */}
//       <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary via-primary/95 to-secondary p-6 sm:p-8 shadow-xl">
//         <div className="relative z-10">
//           <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
//             <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-4 border-white/20 shadow-xl ring-4 ring-white/10">
//               <AvatarFallback className="bg-white text-primary text-xl sm:text-2xl font-bold">
//                 {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
//               </AvatarFallback>
//             </Avatar>
            
//             <div className="flex-1 text-white">
//               <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
//                 <h1 className="text-2xl sm:text-3xl font-bold">{mockStudentDetails.fullName}</h1>
//                 <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 w-fit capitalize">
//                   {mockStudentDetails.status} Student
//                 </Badge>
//               </div>
              
//               <div className="flex flex-wrap gap-3 sm:gap-4 text-sm text-white/90">
//                 <div className="flex items-center gap-2">
//                   <GraduationCap className="h-4 w-4" />
//                   <span>{mockStudentDetails.academic.className} - {mockStudentDetails.academic.sectionName}</span>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <Calendar className="h-4 w-4" />
//                   <span>Roll No: {mockStudentDetails.academic.rollNumber}</span>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <KeyRound className="h-4 w-4" />
//                   <span className="font-mono text-xs">{mockStudentDetails.studentCode}</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
        
//         <div className="absolute inset-0 opacity-10">
//           <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-32 -translate-y-32" />
//         </div>
//       </div>

//       {/* Class Teacher Info */}
//       {mockStudentDetails.academic.classTeacher && (
//         <Card className="border-2 shadow-lg bg-gradient-to-br from-card to-secondary/5">
//           <CardHeader>
//             <CardTitle className="flex items-center gap-2">
//               <Users className="h-5 w-5 text-primary" />
//               Class Teacher
//             </CardTitle>
//           </CardHeader>
//           <CardContent>
//             <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
//               <Avatar className="h-16 w-16 border-2 border-primary/20">
//                 <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
//                   {mockStudentDetails.academic.classTeacher.name.split(' ').map(n => n[0]).join('')}
//                 </AvatarFallback>
//               </Avatar>
              
//               <div className="flex-1 space-y-2">
//                 <div>
//                   <h3 className="text-lg font-semibold">{mockStudentDetails.academic.classTeacher.name}</h3>
//                   <p className="text-sm text-muted-foreground">{mockStudentDetails.academic.classTeacher.subject} Teacher</p>
//                 </div>
                
//                 <div className="flex flex-wrap gap-4 text-sm">
//                   <div className="flex items-center gap-2 text-muted-foreground">
//                     <Mail className="h-4 w-4" />
//                     <span className="break-all">{mockStudentDetails.academic.classTeacher.email}</span>
//                   </div>
//                   <div className="flex items-center gap-2 text-muted-foreground">
//                     <Phone className="h-4 w-4" />
//                     <span>{mockStudentDetails.academic.classTeacher.phone}</span>
//                   </div>
//                 </div>
//               </div>
              
//               <Button variant="outline" size="sm" className="bg-transparent">
//                 <Mail className="h-4 w-4 mr-2" />
//                 Contact
//               </Button>
//             </div>
//           </CardContent>
//         </Card>
//       )}

//       {/* Tabs Section */}
//       <Tabs defaultValue="details" className="w-full">
//         <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto gap-2">
//           <TabsTrigger value="details" className="text-xs sm:text-sm">Details</TabsTrigger>
//           <TabsTrigger value="attendance" className="text-xs sm:text-sm" onClick={() => router.push('/attendance')}>
//             Attendance
//           </TabsTrigger>
//           <TabsTrigger value="assignments" className="text-xs sm:text-sm" onClick={() => router.push('/homework')}>
//             Assignments
//           </TabsTrigger>
//           <TabsTrigger value="grades" className="text-xs sm:text-sm" onClick={() => router.push('/grades')}>
//             Grades
//           </TabsTrigger>
//           <TabsTrigger value="classes" className="text-xs sm:text-sm" onClick={() => router.push('/classes')}>
//             Classes
//           </TabsTrigger>
//         </TabsList>

//         {/* Personal Details Tab */}
//         <TabsContent value="details" className="space-y-4 mt-6">
//           {/* Quick Stats */}
//           <div className="grid gap-4 sm:grid-cols-3">
//             <Card className="border-2">
//               <CardContent className="pt-6">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <p className="text-sm text-muted-foreground">Attendance</p>
//                     <p className="text-2xl font-bold text-primary">{attendanceRate}%</p>
//                   </div>
//                   <CheckCircle2 className="h-8 w-8 text-primary" />
//                 </div>
//               </CardContent>
//             </Card>

//             <Card className="border-2">
//               <CardContent className="pt-6">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <p className="text-sm text-muted-foreground">Overall Grade</p>
//                     <p className="text-2xl font-bold text-accent">{overallGrade}%</p>
//                   </div>
//                   <Award className="h-8 w-8 text-accent" />
//                 </div>
//               </CardContent>
//             </Card>

//             <Card className="border-2">
//               <CardContent className="pt-6">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <p className="text-sm text-muted-foreground">Pending Tasks</p>
//                     <p className="text-2xl font-bold text-secondary">{pendingHomework.length}</p>
//                   </div>
//                   <BookOpen className="h-8 w-8 text-secondary" />
//                 </div>
//               </CardContent>
//             </Card>
//           </div>

//           <div className="grid gap-6 lg:grid-cols-2">
//             {/* Personal Information */}
//             <Card className="border-2">
//               <CardHeader>
//                 <CardTitle className="text-lg flex items-center gap-2">
//                   <User className="h-5 w-5 text-primary" />
//                   Personal Information
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Full Name</Label>
//                   <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
//                     <span className="font-medium">{mockStudentDetails.fullName}</span>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Gender</Label>
//                   <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
//                     <span className="font-medium capitalize">{mockStudentDetails.gender}</span>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Date of Birth</Label>
//                   <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
//                     <Calendar className="h-4 w-4 text-muted-foreground" />
//                     <span className="font-medium">
//                       {new Date(mockStudentDetails.dateOfBirth).toLocaleDateString('en-IN', { 
//                         day: 'numeric', 
//                         month: 'long', 
//                         year: 'numeric' 
//                       })}
//                     </span>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Blood Group</Label>
//                   <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
//                     <span className="font-medium">{mockStudentDetails.bloodGroup}</span>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Academic Information */}
//             <Card className="border-2">
//               <CardHeader>
//                 <CardTitle className="text-lg flex items-center gap-2">
//                   <GraduationCap className="h-5 w-5 text-primary" />
//                   Academic Information
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-4">
//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Student Code</Label>
//                   <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
//                     <span className="font-mono font-medium">{mockStudentDetails.studentCode}</span>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Class & Section</Label>
//                   <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
//                     <span className="font-medium">
//                       {mockStudentDetails.academic.className} - {mockStudentDetails.academic.sectionName}
//                     </span>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Roll Number</Label>
//                   <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
//                     <span className="font-medium">{mockStudentDetails.academic.rollNumber}</span>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Academic Year</Label>
//                   <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
//                     <span className="font-medium">{mockStudentDetails.academic.academicYear}</span>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Status</Label>
//                   <div className="p-3 rounded-lg bg-muted/50">
//                     <Badge variant="secondary" className="capitalize">{mockStudentDetails.academic.status}</Badge>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Authentication Details */}
//           <Card className="border-2">
//             <CardHeader>
//               <CardTitle className="text-lg flex items-center gap-2">
//                 <Shield className="h-5 w-5 text-primary" />
//                 Account Information
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="grid gap-4 sm:grid-cols-2">
//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Username</Label>
//                   <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
//                     <KeyRound className="h-4 w-4 text-muted-foreground" />
//                     <span className="font-mono text-sm">{mockStudentDetails.auth.username}</span>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Account Status</Label>
//                   <div className="p-3 rounded-lg bg-muted/50">
//                     <Badge variant="default" className="capitalize">{mockStudentDetails.auth.status}</Badge>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Last Login</Label>
//                   <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
//                     <Clock className="h-4 w-4 text-muted-foreground" />
//                     <span className="text-sm">
//                       {new Date(mockStudentDetails.auth.lastLoginAt).toLocaleString('en-IN', {
//                         day: 'numeric',
//                         month: 'short',
//                         year: 'numeric',
//                         hour: '2-digit',
//                         minute: '2-digit'
//                       })}
//                     </span>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-sm text-muted-foreground">Student Type</Label>
//                   <div className="p-3 rounded-lg bg-muted/50">
//                     <Badge variant="outline" className="capitalize">{mockStudentDetails.studentType}</Badge>
//                   </div>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           {/* Contact Information */}
//           <Card className="border-2">
//             <CardHeader>
//               <CardTitle className="text-lg flex items-center gap-2">
//                 <Phone className="h-5 w-5 text-primary" />
//                 Contact Information
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="space-y-3">
//                 {mockStudentDetails.contactInfo.map((contact, index) => (
//                   <div key={index} className="p-4 rounded-lg bg-muted/50 border border-border">
//                     <div className="flex items-center justify-between mb-3">
//                       <Badge variant="outline" className="capitalize">{contact.contactType}</Badge>
//                       {contact.isPrimary && <Badge variant="default">Primary Contact</Badge>}
//                     </div>
//                     <div className="grid gap-3 sm:grid-cols-2 text-sm">
//                       <div className="flex items-center gap-2">
//                         <Phone className="h-4 w-4 text-muted-foreground" />
//                         <span>{contact.mobile}</span>
//                         {contact.mobileVerified && (
//                           <Badge variant="secondary" className="text-xs">
//                             <CheckCircle2 className="h-3 w-3 mr-1" />
//                             Verified
//                           </Badge>
//                         )}
//                       </div>
//                       <div className="flex items-center gap-2">
//                         <Mail className="h-4 w-4 text-muted-foreground" />
//                         <span className="truncate">{contact.email}</span>
//                         {contact.emailVerified && (
//                           <Badge variant="secondary" className="text-xs">
//                             <CheckCircle2 className="h-3 w-3 mr-1" />
//                             Verified
//                           </Badge>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </CardContent>
//           </Card>

//           {/* Guardian Information */}
//           <Card className="border-2">
//             <CardHeader>
//               <CardTitle className="text-lg flex items-center gap-2">
//                 <Users className="h-5 w-5 text-primary" />
//                 Guardian Information
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="space-y-3">
//                 {mockStudentDetails.guardians.map((guardian, index) => (
//                   <div key={index} className="p-4 rounded-lg bg-muted/50 border border-border">
//                     <div className="flex items-center justify-between mb-3">
//                       <div>
//                         <h4 className="font-semibold">{guardian.name}</h4>
//                         <Badge variant="outline" className="capitalize text-xs mt-1">{guardian.relation}</Badge>
//                       </div>
//                       {guardian.isPrimary && <Badge variant="default">Primary Guardian</Badge>}
//                     </div>
//                     <div className="grid gap-3 sm:grid-cols-2 text-sm">
//                       <div className="flex items-center gap-2 text-muted-foreground">
//                         <Phone className="h-4 w-4" />
//                         <span>{guardian.mobile}</span>
//                       </div>
//                       {guardian.email && (
//                         <div className="flex items-center gap-2 text-muted-foreground">
//                           <Mail className="h-4 w-4" />
//                           <span className="truncate">{guardian.email}</span>
//                         </div>
//                       )}
//                       {guardian.occupation && (
//                         <div className="flex items-center gap-2 text-muted-foreground">
//                           <FileText className="h-4 w-4" />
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
//           <Card className="border-2">
//             <CardHeader>
//               <CardTitle className="text-lg flex items-center gap-2">
//                 <MapPin className="h-5 w-5 text-primary" />
//                 Address Information
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="grid gap-4 sm:grid-cols-2">
//                 {mockStudentDetails.addresses.map((address, index) => (
//                   <div key={index} className="p-4 rounded-lg bg-muted/50 border border-border">
//                     <Badge variant="outline" className="mb-3 capitalize">{address.addressType} Address</Badge>
//                     <div className="space-y-2 text-sm">
//                       <p className="font-medium">{address.address}</p>
//                       <p className="text-muted-foreground">
//                         {address.city}, {address.state}
//                       </p>
//                       <p className="text-muted-foreground">PIN: {address.pincode}</p>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </CardContent>
//           </Card>

//           {/* Identity Documents */}
//           <Card className="border-2">
//             <CardHeader>
//               <CardTitle className="text-lg flex items-center gap-2">
//                 <FileCheck className="h-5 w-5 text-primary" />
//                 Identity Documents
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="grid gap-3 sm:grid-cols-2">
//                 {mockStudentDetails.identityDocuments.map((doc, index) => (
//                   <div key={index} className="p-4 rounded-lg bg-muted/50 border border-border flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                       <FileCheck className="h-5 w-5 text-primary" />
//                       <div>
//                         <p className="font-medium text-sm capitalize">{doc.documentType.replace(/_/g, ' ')}</p>
//                         <Badge 
//                           variant={doc.verificationStatus === 'approved' ? 'default' : doc.verificationStatus === 'rejected' ? 'destructive' : 'secondary'} 
//                           className="text-xs mt-1 capitalize"
//                         >
//                           {doc.verificationStatus}
//                         </Badge>
//                       </div>
//                     </div>
//                     <CheckCircle2 className={`h-5 w-5 ${doc.verificationStatus === 'approved' ? 'text-green-600' : 'text-muted-foreground'}`} />
//                   </div>
//                 ))}
//               </div>
//             </CardContent>
//           </Card>

//           {/* Academic Documents */}
//           <Card className="border-2">
//             <CardHeader>
//               <CardTitle className="text-lg flex items-center gap-2">
//                 <FileText className="h-5 w-5 text-primary" />
//                 Academic Documents
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="space-y-3">
//                 {mockStudentDetails.academicDocuments.map((doc, index) => (
//                   <div key={index} className="p-4 rounded-lg bg-muted/50 border border-border">
//                     <div className="flex items-center justify-between mb-2">
//                       <div className="flex items-center gap-3">
//                         <FileText className="h-5 w-5 text-primary" />
//                         <div>
//                           <p className="font-medium text-sm capitalize">{doc.documentType.replace(/_/g, ' ')}</p>
//                           {doc.previousSchoolName && (
//                             <p className="text-xs text-muted-foreground mt-1">From: {doc.previousSchoolName}</p>
//                           )}
//                         </div>
//                       </div>
//                       <Badge 
//                         variant={doc.verificationStatus === 'approved' ? 'default' : doc.verificationStatus === 'rejected' ? 'destructive' : 'secondary'} 
//                         className="text-xs capitalize"
//                       >
//                         {doc.verificationStatus}
//                       </Badge>
//                     </div>
//                     {doc.academicYear && (
//                       <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
//                         <span>Year: {doc.academicYear}</span>
//                         {doc.previousBoard && <span>Board: {doc.previousBoard}</span>}
//                         {doc.classCompleted && <span>Class: {doc.classCompleted}</span>}
//                       </div>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         {/* Other tabs - Quick navigation cards */}
//         <TabsContent value="attendance" className="mt-6">
//           <Card className="border-2">
//             <CardContent className="pt-6 text-center">
//               <p className="text-muted-foreground mb-4">Redirecting to Attendance page...</p>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         <TabsContent value="assignments" className="mt-6">
//           <Card className="border-2">
//             <CardContent className="pt-6 text-center">
//               <p className="text-muted-foreground mb-4">Redirecting to Assignments page...</p>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         <TabsContent value="grades" className="mt-6">
//           <Card className="border-2">
//             <CardContent className="pt-6 text-center">
//               <p className="text-muted-foreground mb-4">Redirecting to Grades page...</p>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         <TabsContent value="classes" className="mt-6">
//           <Card className="border-2">
//             <CardContent className="pt-6 text-center">
//               <p className="text-muted-foreground mb-4">Redirecting to Classes page...</p>
//             </CardContent>
//           </Card>
//         </TabsContent>
//       </Tabs>
//     </div>
//   )
// }
