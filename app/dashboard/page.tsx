'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  BookOpen, Calendar, FileText, Clock, AlertCircle,
  ArrowRight, Users, GraduationCap, MapPin, Loader2,
  RefreshCcw, CheckCircle2, XCircle, BookMarked, Pin,
  IndianRupee, PlayCircle, BarChart3
} from 'lucide-react'
import Link from 'next/link'
import { API_CONFIG } from '@/lib/api'

// API imports
import { attendanceApi, AttendanceRecord } from '@/lib/api/attendance'
import { classScheduleApi, ClassSchedule } from '@/lib/api/class-schedule'
import { homeworkApi, HomeworkAssignment, HomeworkSubmission } from '@/lib/api/homework'
import { assessmentsApi, Assessment, AssessmentAttempt } from '@/lib/api/assessments'
import { noticesApi, Notice } from '@/lib/api/notices'
import { studentFeeApi, StudentFee } from '@/lib/api/fees'

// Day mapping
const DAY_MAP: Record<number, string> = {
  0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat',
}
const DAY_LABEL: Record<string, string> = {
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday',
  thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
}

interface HomeworkWithStatus extends HomeworkAssignment {
  computedStatus: 'pending' | 'submitted' | 'graded' | 'overdue'
  submission?: HomeworkSubmission
}

// Assessment with status derived from attempt data
interface AssessmentWithStatus extends Assessment {
  computedStatus: 'available' | 'upcoming' | 'completed' | 'closed'
  latestAttempt?: AssessmentAttempt
}

// ─── helpers ────────────────────────────────────────────────────────────────

function isAvailableNow(a: Assessment): boolean {
  const now = new Date()
  const from = a.available_from ? parseIndianDateTime(a.available_from) : null
  const until = a.available_until ? parseIndianDateTime(a.available_until) : null
  if (from && now.getTime() < from) return false
  if (until && now.getTime() > until) return false
  return true
}

// Parse Indian-formatted datetime: "15/03/2026, 11:45:30 AM" → timestamp
function parseIndianDateTime(str: string): number {
  try {
    const [datePart, timePart] = str.split(', ')
    if (!datePart || !timePart) return Date.now()
    const [day, month, year] = datePart.split('/')
    const reordered = `${year}-${month}-${day} ${timePart}`
    const ts = new Date(reordered).getTime()
    return isNaN(ts) ? Date.now() : ts
  } catch {
    return Date.now()
  }
}

function getAssessmentStatus(
  a: Assessment,
  attempt?: AssessmentAttempt
): AssessmentWithStatus['computedStatus'] {
  if (a.status === 'closed') return 'closed'
  if (attempt && (attempt.status === 'submitted' || attempt.status === 'auto_submitted')) return 'completed'
  if (a.status === 'published' && isAvailableNow(a)) return 'available'
  return 'upcoming'
}

function getSubjectName(s: Assessment['subject_id']): string {
  if (!s) return 'Unknown'
  if (typeof s === 'string') return s
  return s.subject_name
}

export default function DashboardPage() {
  const { user } = useAuth()

  // State
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [todayClasses, setTodayClasses] = useState<ClassSchedule[]>([])
  const [homework, setHomework] = useState<HomeworkWithStatus[]>([])
  const [assessments, setAssessments] = useState<AssessmentWithStatus[]>([])
  const [studentFees, setStudentFees] = useState<StudentFee[]>([])
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  // Individual loading states
  const [loadingAttendance, setLoadingAttendance] = useState(true)
  const [loadingClasses, setLoadingClasses] = useState(true)
  const [loadingHomework, setLoadingHomework] = useState(true)
  const [loadingAssessments, setLoadingAssessments] = useState(true)
  const [loadingFees, setLoadingFees] = useState(true)
  const [loadingNotices, setLoadingNotices] = useState(true)

  const todayDayKey = DAY_MAP[new Date().getDay()]

  // ─── Fetch Attendance ──────────────────────────────────────────────
  const fetchAttendance = async () => {
    if (!user?.studentId) return
    try {
      setLoadingAttendance(true)
      const res = await attendanceApi.getByStudent(user.studentId)
      const data = res.data || res.result || []
      setAttendance(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error('Attendance fetch error:', e)
    } finally {
      setLoadingAttendance(false)
    }
  }

  // ─── Fetch Today's Classes ─────────────────────────────────────────
  const fetchTodayClasses = async () => {
    if (!user?.classId) return
    try {
      setLoadingClasses(true)
      const res = await classScheduleApi.getByClass(user.classId, {
        section_id: user.sectionId,
        academic_year: user.academicYear,
      })
      const data = res.data || res.result || []
      const all: ClassSchedule[] = Array.isArray(data) ? data : []
      const todays = all
        .filter(c => c.day_of_week === todayDayKey && c.status === 'active')
        .sort((a, b) => a.start_time.localeCompare(b.start_time))
      setTodayClasses(todays)
    } catch (e) {
      console.error('Classes fetch error:', e)
    } finally {
      setLoadingClasses(false)
    }
  }

  // ─── Fetch Homework ────────────────────────────────────────────────
  const fetchHomework = async () => {
    if (!user?.classId || !user?.studentId) return
    try {
      setLoadingHomework(true)
      const [hwRes, subRes] = await Promise.all([
        homeworkApi.getByClass(user.classId, { section_id: user.sectionId }),
        homeworkApi.getAllSubmissions({ student_id: user.studentId }),
      ])
      const hwData: HomeworkAssignment[] = hwRes.data || hwRes.result || []
      const subData: HomeworkSubmission[] = subRes.data || subRes.result || []
      const now = new Date()

      const merged: HomeworkWithStatus[] = hwData.map(hw => {
        const submission = subData.find(s =>
          typeof s.homework_id === 'object'
            ? s.homework_id._id === hw._id
            : s.homework_id === hw._id
        )
        let computedStatus: HomeworkWithStatus['computedStatus'] = 'pending'
        if (submission) {
          computedStatus = submission.status === 'evaluated' && submission.marks_obtained !== undefined
            ? 'graded' : 'submitted'
        } else if (new Date(hw.due_date) < now) {
          computedStatus = 'overdue'
        }
        return { ...hw, computedStatus, submission }
      })

      setHomework(merged)
    } catch (e) {
      console.error('Homework fetch error:', e)
    } finally {
      setLoadingHomework(false)
    }
  }

  // ─── Fetch Assessments ─────────────────────────────────────────────
  const fetchAssessments = async () => {
    if (!user?.classId || !user?.studentId) return
    try {
      setLoadingAssessments(true)

      // Fetch published assessments for this class/section + student's attempts
      const [aRes, attRes] = await Promise.all([
        assessmentsApi.getAllAssessments({
          class_id: user.classId,
          section_id: user.sectionId || undefined,
          status: 'published',
        }),
        assessmentsApi.getAttemptsByStudent(user.studentId),
      ])

      const aData: Assessment[] = aRes.data || []
      const attData: AssessmentAttempt[] = attRes.data || []

      // Build a map: assessment_id → latest attempt
      const attemptsMap: Record<string, AssessmentAttempt> = {}
      attData.forEach(att => {
        const aId = typeof att.assessment_id === 'string'
          ? att.assessment_id
          : att.assessment_id._id
        if (!attemptsMap[aId] || att.attempt_number > (attemptsMap[aId]?.attempt_number ?? 0)) {
          attemptsMap[aId] = att
        }
      })

      const merged: AssessmentWithStatus[] = aData.map(a => {
        const latestAttempt = attemptsMap[a._id]
        return {
          ...a,
          computedStatus: getAssessmentStatus(a, latestAttempt),
          latestAttempt,
        }
      })

      setAssessments(merged)
    } catch (e) {
      console.error('Assessments fetch error:', e)
    } finally {
      setLoadingAssessments(false)
    }
  }

  // ─── Fetch Notices ─────────────────────────────────────────────────
  const fetchNotices = async () => {
    if (!user?.studentId || !user?.instituteId) return
    try {
      setLoadingNotices(true)
      const res = await noticesApi.getByStudent(user.studentId, user.instituteId)
      const data = res.data || res.result
      const list: Notice[] = Array.isArray(data) ? data : []
      list.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1
        if (!a.isPinned && b.isPinned) return 1
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })
      setNotices(list)
    } catch (e) {
      console.error('Notices fetch error:', e)
    } finally {
      setLoadingNotices(false)
    }
  }

  // ─── Fetch Fees ────────────────────────────────────────────────────
  const fetchFees = async () => {
    if (!user?.studentId) return
    try {
      setLoadingFees(true)
      const res = await studentFeeApi.getByStudentId(user.studentId, {
        academic_year: user.academicYear || undefined,
      })
      const data = res.data || res.result || []
      setStudentFees(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error('Fees fetch error:', e)
    } finally {
      setLoadingFees(false)
    }
  }

  // ─── Orchestrate ───────────────────────────────────────────────────
  const fetchAll = async () => {
    setLoading(true)
    await Promise.all([
      fetchAttendance(),
      fetchTodayClasses(),
      fetchHomework(),
      fetchAssessments(),
      fetchNotices(),
      fetchFees(),
    ])
    setLastUpdated(new Date())
    setLoading(false)
  }

  useEffect(() => {
    if (user) fetchAll()
  }, [user])

  // ─── Computed values ───────────────────────────────────────────────
  const totalClasses = attendance.length
  const presentCount = attendance.filter(a => a.status === 'present').length
  const absentCount = attendance.filter(a => a.status === 'absent').length
  const leaveCount = attendance.filter(a => a.status === 'leave').length
  const attendancePct = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 0

  const pendingHw = homework.filter(h => h.computedStatus === 'pending')
  const overdueHw = homework.filter(h => h.computedStatus === 'overdue')
  const submittedHw = homework.filter(h => h.computedStatus === 'submitted' || h.computedStatus === 'graded')
  const dashboardHw = [...overdueHw, ...pendingHw].slice(0, 4)

  // Assessment computed values
  const availableAssessments = assessments.filter(a => a.computedStatus === 'available')
  const upcomingAssessments = assessments.filter(a => a.computedStatus === 'upcoming')
  const completedAssessments = assessments.filter(a => a.computedStatus === 'completed')
  // Show available first, then upcoming — max 3 on dashboard
  const dashboardAssessments = [...availableAssessments, ...upcomingAssessments].slice(0, 3)

  // Average score across completed assessments that have a percentage
  const completedWithScore = completedAssessments.filter(a => a.latestAttempt?.percentage !== null)
  const avgScore = completedWithScore.length > 0
    ? Math.round(
        completedWithScore.reduce((sum, a) => sum + (a.latestAttempt?.percentage ?? 0), 0)
        / completedWithScore.length
      )
    : null

  // Fee computed values
  const totalDue = studentFees.reduce((acc, f) =>
    f.status === 'pending' || f.status === 'overdue' || f.status === 'partial'
      ? acc + f.due_amount : acc, 0
  )
  const overdueFeesCount = studentFees.filter(f => f.status === 'overdue').length
  const pendingFeesCount = studentFees.filter(f => f.status === 'pending' || f.status === 'partial').length
  const hasOverdue = overdueFeesCount > 0

  const initials = (user?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase()

  const fmt12h = (t: string) => {
    if (!t) return ''
    const [h, m] = t.split(':').map(Number)
    const ampm = h >= 12 ? 'PM' : 'AM'
    const hour = h % 12 || 12
    return `${hour}:${String(m).padStart(2, '0')} ${ampm}`
  }

  return (
    <div className="space-y-4 sm:space-y-6 px-4 sm:px-6 lg:px-8 pb-8 pt-4 sm:pt-6">

      {/* ── School Banner ──────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-lg sm:rounded-xl border border-border shadow-lg">
        <div className="absolute inset-0">
          <img src="/school-building.jpg" alt="School" className="w-full h-full object-cover" />
          {/* <div className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/90 to-secondary/95 backdrop-blur-[2px]" /> */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#f97316]  via-[#f7a14a] via-[#3b82f6] via-[#3b82f6] to-[#0693d4] backdrop-blur-[2px]" />
        </div>
        <div className="relative z-10 p-3 sm:p-4 md:p-6">
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
                <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex-shrink-0 shadow-lg">
                  <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-white leading-tight drop-shadow-lg">
                    {user?.instituteName || 'School Management System'}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/90 mt-0.5 drop-shadow">
                    {user?.instituteCode ? `Code: ${user.instituteCode}` : 'Learn • Grow • Succeed'}
                  </p>
                </div>
              </div>
              <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm hover:bg-white/30 text-xs whitespace-nowrap flex-shrink-0 shadow-lg capitalize">
                {user?.instituteType || 'School'}
              </Badge>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-xs sm:text-sm text-white/90 pl-12 sm:pl-14 md:pl-16">
              <span className="flex items-center gap-1.5 drop-shadow">
                <Calendar className="h-3 w-3" />
                <span>Academic Year: {user?.academicYear || '—'}</span>
              </span>
              {lastUpdated && (
                <>
                  <span className="hidden sm:inline text-white/50">•</span>
                  <span className="flex items-center gap-1.5 text-white/70">
                    <Clock className="h-3 w-3" />
                    <span>Updated {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Student Hero Card ──────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary via-primary/95 to-secondary p-4 sm:p-6 md:p-8 shadow-xl">
        <div className="relative z-10">
          <div className="flex flex-col gap-4 md:gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:gap-6">
              <Avatar className="h-20 w-20 md:h-24 md:w-24 border-4 border-white/20 shadow-xl ring-4 ring-white/10">
                <AvatarFallback className="bg-white text-primary text-xl md:text-2xl font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-white">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                  <h1 className="text-2xl md:text-3xl font-bold leading-tight">{user?.name}</h1>
                  <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 w-fit">Active</Badge>
                </div>
                <div className="flex flex-wrap gap-3 md:gap-4 text-sm md:text-base text-white/90">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    <span className="font-medium">{user?.className || '—'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span className="font-medium">Section {user?.sectionName || '—'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span className="font-medium">{user?.academicYear || '—'}</span>
                  </div>
                </div>
                <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs md:text-sm text-white/80">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Student ID:</span>
                    <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{user?.studentCode || user?.studentId}</span>
                  </div>
                  {user?.rollNumber && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Roll No:</span>
                      <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{user.rollNumber}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-3 md:gap-6">
                {/* Attendance stat */}
                <div className="text-center">
                  {loadingAttendance ? (
                    <Loader2 className="h-5 w-5 animate-spin text-white/60 mx-auto" />
                  ) : (
                    <div className="text-2xl md:text-3xl font-bold text-white">{attendancePct}%</div>
                  )}
                  <div className="text-xs text-white/80 mt-1">Attendance</div>
                </div>
                {/* Pending HW stat */}
                <div className="text-center">
                  {loadingHomework ? (
                    <Loader2 className="h-5 w-5 animate-spin text-white/60 mx-auto" />
                  ) : (
                    <div className="text-2xl md:text-3xl font-bold text-white">{pendingHw.length + overdueHw.length}</div>
                  )}
                  <div className="text-xs text-white/80 mt-1">Pending HW</div>
                </div>
                {/* Assessments stat — replaces old Exams stat */}
                <div className="text-center">
                  {loadingAssessments ? (
                    <Loader2 className="h-5 w-5 animate-spin text-white/60 mx-auto" />
                  ) : (
                    <div className="text-2xl md:text-3xl font-bold text-white">{availableAssessments.length}</div>
                  )}
                  <div className="text-xs text-white/80 mt-1">Tests Due</div>
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={fetchAll}
                disabled={loading}
                className="w-full bg-white text-primary hover:bg-white/90"
              >
                <RefreshCcw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh Data
              </Button>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-32 -translate-y-32" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl transform -translate-x-48 translate-y-48" />
        </div>
      </div>

      {/* ── Performance Overview Cards ─────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {/* Attendance Card */}
        <Card className="border-2 hover:shadow-lg transition-all bg-gradient-to-br from-card to-secondary/5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance</CardTitle>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/10">
              <Calendar className="h-5 w-5 text-secondary" />
            </div>
          </CardHeader>
          <CardContent>
            {loadingAttendance ? (
              <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /><span className="text-sm text-muted-foreground">Loading...</span></div>
            ) : (
              <>
                <div className="text-3xl font-bold">{attendancePct}%</div>
                <Progress value={attendancePct} className="mt-2 h-2" />
                <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                  <span className="text-green-600">✓ {presentCount} Present</span>
                  <span className="text-red-500">✗ {absentCount} Absent</span>
                </div>
              </>
            )}
            <Button asChild variant="ghost" size="sm" className="w-full mt-3 bg-transparent">
              <Link href="/attendance" className="flex items-center justify-center gap-1">
                View Details <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Fee Management Card */}
        <Card className="border-2 hover:shadow-lg transition-all bg-gradient-to-br from-card to-green-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fee Management</CardTitle>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
              <FileText className="h-5 w-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            {loadingFees ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : (
              <>
                <div className={`flex items-baseline gap-0.5 text-3xl font-bold ${hasOverdue ? 'text-red-600' : totalDue > 0 ? 'text-amber-600' : 'text-green-600'}`}>
                  <IndianRupee className="h-5 w-5 mt-1" />
                  <span>{totalDue.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center gap-1 mt-2">
                  {hasOverdue ? (
                    <>
                      <AlertCircle className="h-3 w-3 text-red-600" />
                      <span className="text-xs text-red-600 font-medium">
                        {overdueFeesCount} Overdue{pendingFeesCount > 0 ? `, ${pendingFeesCount} Pending` : ''}
                      </span>
                    </>
                  ) : totalDue > 0 ? (
                    <>
                      <Clock className="h-3 w-3 text-amber-600" />
                      <span className="text-xs text-amber-600 font-medium">{pendingFeesCount} Pending</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                      <span className="text-xs text-green-600 font-medium">All fees paid</span>
                    </>
                  )}
                </div>
              </>
            )}
            <Button asChild variant="ghost" size="sm" className="w-full mt-3 bg-transparent">
              <Link href="/fees" className="flex items-center justify-center gap-1">
                View Fees <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Homework Card */}
        <Card className="border-2 hover:shadow-lg transition-all bg-gradient-to-br from-card to-[#F1AF37]/5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assignments</CardTitle>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F1AF37]/10">
              <BookOpen className="h-5 w-5 text-[#D87331]" />
            </div>
          </CardHeader>
          <CardContent>
            {loadingHomework ? (
              <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /><span className="text-sm text-muted-foreground">Loading...</span></div>
            ) : (
              <>
                <div className="text-3xl font-bold">{homework.length}</div>
                <div className="flex gap-3 mt-2 text-xs">
                  {overdueHw.length > 0 && (
                    <span className="text-red-600 font-medium flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />{overdueHw.length} Overdue
                    </span>
                  )}
                  <span className="text-muted-foreground">{submittedHw.length} Done</span>
                </div>
              </>
            )}
            <Button asChild variant="ghost" size="sm" className="w-full mt-3 bg-transparent">
              <Link href="/homework" className="flex items-center justify-center gap-1">
                View All <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Assessments Card — replaces old Exams Card */}
        <Card className="border-2 hover:shadow-lg transition-all bg-gradient-to-br from-card to-primary/5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assessments</CardTitle>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <BookMarked className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            {loadingAssessments ? (
              <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /><span className="text-sm text-muted-foreground">Loading...</span></div>
            ) : (
              <>
                <div className="text-3xl font-bold">{assessments.length}</div>
                <div className="flex gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
                  {availableAssessments.length > 0 && (
                    <span className="text-blue-600 font-medium flex items-center gap-1">
                      <PlayCircle className="h-3 w-3" />
                      {availableAssessments.length} Available
                    </span>
                  )}
                  {completedAssessments.length > 0 && (
                    <span className="text-green-600 font-medium flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      {completedAssessments.length} Done
                    </span>
                  )}
                  {avgScore !== null && (
                    <span className="text-muted-foreground flex items-center gap-1">
                      <BarChart3 className="h-3 w-3" />
                      Avg {avgScore}%
                    </span>
                  )}
                </div>
              </>
            )}
            <Button asChild variant="ghost" size="sm" className="w-full mt-3 bg-transparent">
              <Link href="/exams" className="flex items-center justify-center gap-1">
                View All <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* ── Notice Board ───────────────────────────────────────────── */}
      <Card className="border-2 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-secondary/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Pin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold">Notice Board</CardTitle>
                <p className="text-sm text-muted-foreground">Important announcements</p>
              </div>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/notices">View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {loadingNotices ? (
            <div className="flex items-center justify-center py-8 gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Loading notices...</span>
            </div>
          ) : notices.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Pin className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No notices at the moment</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {notices.slice(0, 3).map((notice) => {
                const NOTICE_BADGE: Record<string, string> = {
                  urgent:   'bg-red-100 text-red-800',
                  academic: 'bg-blue-100 text-blue-800',
                  events:   'bg-purple-100 text-purple-800',
                  news:     'bg-orange-100 text-orange-800',
                }
                const isImg = notice.docUrl && /\.(jpg|jpeg|png|gif|webp)$/i.test(notice.docUrl)
                return (
                  <div key={notice._id} className="relative rounded-xl border-2 border-border bg-gradient-to-br from-card to-muted/10 hover:shadow-lg transition-all overflow-hidden flex flex-col">
                    {isImg && (
                      <div className="relative w-full h-28 overflow-hidden bg-muted">
                        <img src={`${API_CONFIG.BASE_URL}${notice.docUrl}`} alt={notice.title} className="w-full h-full object-cover" />
                        {notice.isPinned && <Pin className="absolute top-2 right-2 h-3.5 w-3.5 text-white fill-white drop-shadow" />}
                      </div>
                    )}
                    <div className="p-4 flex flex-col flex-1">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <Badge className={`${NOTICE_BADGE[notice.category] ?? NOTICE_BADGE.news} border-0 text-xs capitalize`}>
                          {notice.category}
                        </Badge>
                        {notice.isPinned && !isImg && <Pin className="h-3.5 w-3.5 text-primary fill-primary flex-shrink-0 mt-0.5" />}
                      </div>
                      <h4 className="font-semibold text-sm leading-snug mb-1.5 line-clamp-2">{notice.title}</h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed flex-1">{notice.content}</p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/50 mb-3">
                        <span className="capitalize">{notice.createdByRole?.replace('_', ' ')}</span>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        </div>
                      </div>
                      <Button asChild variant="secondary" size="sm" className="w-full">
                        <Link href={`/notices/${notice._id}`} className="flex items-center justify-center gap-1.5">
                          View Details <ArrowRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Main Content Grid ──────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-3">

        {/* Today's Classes */}
        <Card className="border-2 lg:col-span-1 bg-gradient-to-br from-card to-[#F1AF37]/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F1AF37]/20">
                  <Clock className="h-4 w-4 text-[#D87331]" />
                </div>
                Today's Classes
              </CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/classes" className="text-[#D87331] hover:text-[#D87331]/80">View All</Link>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {DAY_LABEL[todayDayKey]} · {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}
            </p>
          </CardHeader>
          <CardContent>
            {loadingClasses ? (
              <div className="flex items-center justify-center py-8 gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : todayClasses.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No classes scheduled today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayClasses.slice(0, 4).map((cls, index) => (
                  <div key={cls._id} className="relative p-4 rounded-xl bg-card hover:shadow-md transition-all border-2 border-[#F1AF37]/20 hover:border-[#F1AF37]/50">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[#F1AF37]/20 to-[#D88931]/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-lg font-bold text-[#D87331]">{index + 1}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="font-semibold text-sm text-[#535359] leading-tight truncate">
                            {cls.subject_id.subject_name}
                          </h4>
                          <Badge className="bg-[#F1AF37]/10 text-[#D87331] border-[#F1AF37]/30 text-xs flex-shrink-0">
                            {fmt12h(cls.start_time)}
                          </Badge>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-xs text-[#9B9A94]">
                            <Users className="h-3 w-3" />
                            <span className="truncate">{cls.teacher_id.full_name}</span>
                          </div>
                          {cls.room_number && (
                            <div className="flex items-center gap-1.5 text-xs text-[#9B9A94]">
                              <MapPin className="h-3 w-3" />
                              <span>Room {cls.room_number}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {todayClasses.length > 4 && (
                  <p className="text-xs text-center text-muted-foreground">+{todayClasses.length - 4} more classes</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Upcoming / Available Assessments ── replaces Upcoming Exams */}
        <Card className="border-2 lg:col-span-2 bg-gradient-to-br from-card to-[#1897C6]/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1897C6]/20">
                  <BookMarked className="h-4 w-4 text-[#1897C6]" />
                </div>
                Assessments
              </CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/exams" className="text-[#1897C6] hover:text-[#1897C6]/80">View All</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingAssessments ? (
              <div className="flex items-center justify-center py-8 gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : dashboardAssessments.length === 0 ? (
              <div className="text-center py-8 text-[#9B9A94]">
                <BookMarked className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No upcoming assessments</p>
                {completedAssessments.length > 0 && (
                  <p className="text-xs mt-1 text-green-600 font-medium">
                    {completedAssessments.length} assessment{completedAssessments.length > 1 ? 's' : ''} completed
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {dashboardAssessments.map((assessment) => {
                  const subject = getSubjectName(assessment.subject_id)
                  const isAvailable = assessment.computedStatus === 'available'
                  const attempt = assessment.latestAttempt

                  return (
                    <div
                      key={assessment._id}
                      className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 p-4 rounded-xl bg-card hover:shadow-lg transition-all border-2 border-[#1897C6]/20 hover:border-[#1897C6]/50"
                    >
                      {/* Icon */}
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl flex-shrink-0 ${
                        isAvailable
                          ? 'bg-gradient-to-br from-[#1897C6]/20 to-[#67BAC3]/20'
                          : 'bg-gradient-to-br from-amber-500/10 to-amber-400/10'
                      }`}>
                        {isAvailable
                          ? <PlayCircle className="h-6 w-6 text-[#1897C6]" />
                          : <Clock className="h-6 w-6 text-amber-600" />
                        }
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-1">
                          <h4 className="font-semibold text-sm leading-tight text-[#535359] truncate">
                            {assessment.title}
                          </h4>
                          <Badge className={`text-xs flex-shrink-0 w-fit ${
                            isAvailable
                              ? 'bg-[#1897C6]/10 text-[#1897C6] border-[#1897C6]/30'
                              : 'bg-amber-500/10 text-amber-700 border-amber-500/30'
                          }`}>
                            {isAvailable ? 'Available' : 'Upcoming'}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap mt-1">
                          {/* Subject */}
                          <Badge variant="secondary" className="text-xs bg-[#F1AF37]/10 text-[#D87331] border-[#F1AF37]/30">
                            {subject}
                          </Badge>
                          {/* Duration */}
                          {assessment.duration_minutes && (
                            <div className="flex items-center gap-1 text-xs text-[#9B9A94]">
                              <Clock className="h-3 w-3" />
                              <span>{assessment.duration_minutes} min</span>
                            </div>
                          )}
                          {/* Marks */}
                          {assessment.total_marks && (
                            <div className="flex items-center gap-1 text-xs text-[#9B9A94]">
                              <BarChart3 className="h-3 w-3" />
                              <span>{assessment.total_marks} marks</span>
                            </div>
                          )}
                          {/* Available until */}
                          {isAvailable && assessment.available_until && (
                            <div className="flex items-center gap-1 text-xs text-red-500 font-medium">
                              <AlertCircle className="h-3 w-3" />
                              <span>Closes: {assessment.available_until}</span>
                            </div>
                          )}
                          {/* Opens at */}
                          {!isAvailable && assessment.available_from && (
                            <div className="flex items-center gap-1 text-xs text-[#9B9A94]">
                              <Calendar className="h-3 w-3" />
                              <span>Opens: {assessment.available_from}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* CTA button */}
                      <Button
                        asChild
                        size="sm"
                        className={`flex-shrink-0 w-full sm:w-auto font-bold shadow-md ${
                          isAvailable
                            ? 'bg-gradient-to-r from-[#1897C6] to-[#67BAC3] hover:from-[#0D7AA3] hover:to-[#1897C6] text-white'
                            : 'bg-transparent border-2 border-amber-300 text-amber-700 hover:bg-amber-50'
                        }`}
                        variant={isAvailable ? 'default' : 'outline'}
                      >
                        <Link
                          href={isAvailable ? `/exams/${assessment._id}` : '/exams'}
                          className="flex items-center gap-1"
                        >
                          {isAvailable ? (
                            <><PlayCircle className="h-3.5 w-3.5" /> Start</>
                          ) : (
                            <><ArrowRight className="h-3 w-3" /> View</>
                          )}
                        </Link>
                      </Button>
                    </div>
                  )
                })}

                {/* Summary footer when there are more */}
                {(availableAssessments.length + upcomingAssessments.length) > 3 && (
                  <p className="text-xs text-center text-muted-foreground pt-1">
                    +{(availableAssessments.length + upcomingAssessments.length) - 3} more assessment{(availableAssessments.length + upcomingAssessments.length) - 3 > 1 ? 's' : ''}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Assignments */}
        <Card className="border-2 lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold">Assignments</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/homework">View All</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingHomework ? (
              <div className="flex items-center justify-center py-8 gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : dashboardHw.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-green-500 opacity-60" />
                <p className="text-sm font-medium text-green-700">All caught up!</p>
                <p className="text-xs text-muted-foreground mt-1">No pending assignments</p>
              </div>
            ) : (
              <div className="space-y-3">
                {dashboardHw.map((hw) => (
                  <div key={hw._id} className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-xl bg-card hover:shadow-md transition-all border-2 border-border/50 hover:border-primary/30">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl flex-shrink-0 ${
                      hw.computedStatus === 'overdue' ? 'bg-destructive/10' : 'bg-accent/10'
                    }`}>
                      {hw.computedStatus === 'overdue'
                        ? <AlertCircle className="h-6 w-6 text-destructive" />
                        : <BookOpen className="h-6 w-6 text-accent" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-1">
                        <h4 className="font-semibold text-sm leading-tight">{hw.title}</h4>
                        {hw.computedStatus === 'overdue' && (
                          <Badge variant="destructive" className="text-xs flex-shrink-0 w-fit">Overdue</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap mt-1">
                        <Badge variant="secondary" className="text-xs">{hw.subject_id.subject_name}</Badge>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>Due {new Date(hw.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        </div>
                        <Badge variant="outline" className="text-xs capitalize">{hw.priority}</Badge>
                      </div>
                    </div>
                    <Button asChild size="sm" variant="outline" className="flex-shrink-0 w-full sm:w-auto bg-transparent">
                      <Link href={`/homework/${hw._id}`} className="flex items-center gap-1">
                        Submit <ArrowRight className="h-3 w-3" />
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Attendance Summary */}
        <Card className="border-2 lg:col-span-1 bg-gradient-to-br from-card to-secondary/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/20">
                  <Calendar className="h-4 w-4 text-secondary" />
                </div>
                Attendance
              </CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link href="/attendance">View All</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingAttendance ? (
              <div className="flex items-center justify-center py-8 gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center py-4">
                  <div className={`text-5xl font-bold mb-1 ${attendancePct >= 75 ? 'text-green-600' : 'text-red-500'}`}>
                    {attendancePct}%
                  </div>
                  <p className="text-xs text-muted-foreground">{totalClasses} total days recorded</p>
                  <Progress value={attendancePct} className="mt-3 h-2" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="text-center p-3 rounded-lg bg-green-50 border border-green-100">
                    <CheckCircle2 className="h-4 w-4 text-green-600 mx-auto mb-1" />
                    <div className="text-lg font-bold text-green-700">{presentCount}</div>
                    <div className="text-xs text-green-600">Present</div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-red-50 border border-red-100">
                    <XCircle className="h-4 w-4 text-red-500 mx-auto mb-1" />
                    <div className="text-lg font-bold text-red-600">{absentCount}</div>
                    <div className="text-xs text-red-500">Absent</div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-blue-50 border border-blue-100">
                    <Clock className="h-4 w-4 text-blue-500 mx-auto mb-1" />
                    <div className="text-lg font-bold text-blue-600">{leaveCount}</div>
                    <div className="text-xs text-blue-500">Leave</div>
                  </div>
                </div>
                {attendancePct < 75 && (
                  <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-red-700 font-medium">
                      Attendance below 75%. Please attend more classes.
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  )
}













































































// 'use client'

// import { useEffect, useState } from 'react'
// import { useAuth } from '@/lib/auth-context'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import { Progress } from '@/components/ui/progress'
// import { Avatar, AvatarFallback } from '@/components/ui/avatar'
// import { 
//   BookOpen, Calendar, FileText, Clock, AlertCircle, 
//   ArrowRight, Users, GraduationCap, MapPin, Loader2,
//   RefreshCcw, CheckCircle2, XCircle, BookMarked, Pin,
//   IndianRupee
// } from 'lucide-react'
// import Link from 'next/link'
// import { API_CONFIG } from '@/lib/api'

// // API imports
// import { attendanceApi, AttendanceRecord } from '@/lib/api/attendance'
// import { classScheduleApi, ClassSchedule } from '@/lib/api/class-schedule'
// import { homeworkApi, HomeworkAssignment, HomeworkSubmission } from '@/lib/api/homework'
// import { examsApi, ExamSchedule, StudentExamResult } from '@/lib/api/exams'
// import { noticesApi, Notice } from '@/lib/api/notices'
// import { studentFeeApi, StudentFee } from '@/lib/api/fees'

// // Day mapping
// const DAY_MAP: Record<number, string> = {
//   0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat',
// }
// const DAY_LABEL: Record<string, string> = {
//   mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday',
//   thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
// }

// interface HomeworkWithStatus extends HomeworkAssignment {
//   computedStatus: 'pending' | 'submitted' | 'graded' | 'overdue'
//   submission?: HomeworkSubmission
// }

// interface ScheduleWithResult extends ExamSchedule {
//   computedStatus: 'upcoming' | 'completed'
//   result?: StudentExamResult
// }

// export default function DashboardPage() {
//   const { user } = useAuth()

//   // State
//   const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
//   const [todayClasses, setTodayClasses] = useState<ClassSchedule[]>([])
//   const [homework, setHomework] = useState<HomeworkWithStatus[]>([])
//   const [exams, setExams] = useState<ScheduleWithResult[]>([])
//   const [studentFees, setStudentFees] = useState<StudentFee[]>([])
//   const [loading, setLoading] = useState(true)
//   const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

//   // Individual loading states
//   const [loadingAttendance, setLoadingAttendance] = useState(true)
//   const [loadingClasses, setLoadingClasses] = useState(true)
//   const [loadingHomework, setLoadingHomework] = useState(true)
//   const [loadingExams, setLoadingExams] = useState(true)
//   const [loadingFees, setLoadingFees] = useState(true)
//   const [notices, setNotices] = useState<Notice[]>([])
//   const [loadingNotices, setLoadingNotices] = useState(true)

//   const todayDayKey = DAY_MAP[new Date().getDay()]

//   // ─── Fetch Attendance ──────────────────────────────────────────────
//   const fetchAttendance = async () => {
//     if (!user?.studentId) return
//     try {
//       setLoadingAttendance(true)
//       const res = await attendanceApi.getByStudent(user.studentId)
//       const data = res.data || res.result || []
//       setAttendance(Array.isArray(data) ? data : [])
//     } catch (e) {
//       console.error('Attendance fetch error:', e)
//     } finally {
//       setLoadingAttendance(false)
//     }
//   }

//   // ─── Fetch Today's Classes ─────────────────────────────────────────
//   const fetchTodayClasses = async () => {
//     if (!user?.classId) return
//     try {
//       setLoadingClasses(true)
//       const res = await classScheduleApi.getByClass(user.classId, {
//         section_id: user.sectionId,
//         academic_year: user.academicYear,
//       })
//       const data = res.data || res.result || []
//       const all: ClassSchedule[] = Array.isArray(data) ? data : []
//       const todays = all
//         .filter(c => c.day_of_week === todayDayKey && c.status === 'active')
//         .sort((a, b) => a.start_time.localeCompare(b.start_time))
//       setTodayClasses(todays)
//     } catch (e) {
//       console.error('Classes fetch error:', e)
//     } finally {
//       setLoadingClasses(false)
//     }
//   }

//   // ─── Fetch Homework ────────────────────────────────────────────────
//   const fetchHomework = async () => {
//     if (!user?.classId || !user?.studentId) return
//     try {
//       setLoadingHomework(true)
//       const [hwRes, subRes] = await Promise.all([
//         homeworkApi.getByClass(user.classId, { section_id: user.sectionId }),
//         homeworkApi.getAllSubmissions({ student_id: user.studentId }),
//       ])
//       const hwData: HomeworkAssignment[] = hwRes.data || hwRes.result || []
//       const subData: HomeworkSubmission[] = subRes.data || subRes.result || []
//       const now = new Date()

//       const merged: HomeworkWithStatus[] = hwData.map(hw => {
//         const submission = subData.find(s =>
//           typeof s.homework_id === 'object'
//             ? s.homework_id._id === hw._id
//             : s.homework_id === hw._id
//         )
//         let computedStatus: HomeworkWithStatus['computedStatus'] = 'pending'
//         if (submission) {
//           computedStatus = submission.status === 'evaluated' && submission.marks_obtained !== undefined
//             ? 'graded' : 'submitted'
//         } else if (new Date(hw.due_date) < now) {
//           computedStatus = 'overdue'
//         }
//         return { ...hw, computedStatus, submission }
//       })

//       setHomework(merged)
//     } catch (e) {
//       console.error('Homework fetch error:', e)
//     } finally {
//       setLoadingHomework(false)
//     }
//   }

//   // ─── Fetch Exams ───────────────────────────────────────────────────
//   const fetchExams = async () => {
//     if (!user?.classId || !user?.studentId) return
//     try {
//       setLoadingExams(true)
//       const [schedRes, resRes] = await Promise.all([
//         examsApi.getAllSchedules({ class_id: user.classId, section_id: user.sectionId }),
//         examsApi.getResultsByStudent(user.studentId),
//       ])
//       const schedData: ExamSchedule[] = schedRes.data || schedRes.result || []
//       const resData: StudentExamResult[] = resRes.data || resRes.result || []
//       const now = new Date()

//       const merged: ScheduleWithResult[] = schedData.map(s => {
//         const result = resData.find(r =>
//           typeof r.exam_schedule_id === 'object'
//             ? r.exam_schedule_id._id === s._id
//             : r.exam_schedule_id === s._id
//         )
//         const computedStatus: 'upcoming' | 'completed' =
//           result || new Date(s.exam_date) < now ? 'completed' : 'upcoming'
//         return { ...s, computedStatus, result }
//       })

//       setExams(merged)
//     } catch (e) {
//       console.error('Exams fetch error:', e)
//     } finally {
//       setLoadingExams(false)
//     }
//   }

//   // ─── Fetch Notices ─────────────────────────────────────────────────
//   const fetchNotices = async () => {
//     if (!user?.studentId || !user?.instituteId) return
//     try {
//       setLoadingNotices(true)
//       const res = await noticesApi.getByStudent(user.studentId, user.instituteId)
//       const data = res.data || res.result
//       const list: Notice[] = Array.isArray(data) ? data : []
//       list.sort((a, b) => {
//         if (a.isPinned && !b.isPinned) return -1
//         if (!a.isPinned && b.isPinned) return 1
//         return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
//       })
//       setNotices(list)
//     } catch (e) {
//       console.error('Notices fetch error:', e)
//     } finally {
//       setLoadingNotices(false)
//     }
//   }

//   // ─── Fetch Fees ────────────────────────────────────────────────────
//   const fetchFees = async () => {
//     if (!user?.studentId) return
//     try {
//       setLoadingFees(true)
//       const res = await studentFeeApi.getByStudentId(user.studentId, {
//         academic_year: user.academicYear || undefined,
//       })
//       const data = res.data || res.result || []
//       setStudentFees(Array.isArray(data) ? data : [])
//     } catch (e) {
//       console.error('Fees fetch error:', e)
//     } finally {
//       setLoadingFees(false)
//     }
//   }

//   // ─── Orchestrate ───────────────────────────────────────────────────
//   const fetchAll = async () => {
//     setLoading(true)
//     await Promise.all([
//       fetchAttendance(),
//       fetchTodayClasses(),
//       fetchHomework(),
//       fetchExams(),
//       fetchNotices(),
//       fetchFees(),
//     ])
//     setLastUpdated(new Date())
//     setLoading(false)
//   }

//   useEffect(() => {
//     if (user) fetchAll()
//   }, [user])

//   // ─── Computed values ───────────────────────────────────────────────
//   const totalClasses = attendance.length
//   const presentCount = attendance.filter(a => a.status === 'present').length
//   const absentCount = attendance.filter(a => a.status === 'absent').length
//   const leaveCount = attendance.filter(a => a.status === 'leave').length
//   const attendancePct = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 0

//   const pendingHw = homework.filter(h => h.computedStatus === 'pending')
//   const overdueHw = homework.filter(h => h.computedStatus === 'overdue')
//   const submittedHw = homework.filter(h => h.computedStatus === 'submitted' || h.computedStatus === 'graded')
//   const dashboardHw = [...overdueHw, ...pendingHw].slice(0, 4)

//   const upcomingExams = exams.filter(e => e.computedStatus === 'upcoming').slice(0, 3)

//   // Fee computed values
//   const totalDue = studentFees.reduce((acc, f) =>
//     f.status === 'pending' || f.status === 'overdue' || f.status === 'partial'
//       ? acc + f.due_amount : acc, 0
//   )
//   const overdueFeesCount = studentFees.filter(f => f.status === 'overdue').length
//   const pendingFeesCount = studentFees.filter(f => f.status === 'pending' || f.status === 'partial').length
//   const hasOverdue = overdueFeesCount > 0

//   const initials = (user?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase()

//   const fmt12h = (t: string) => {
//     if (!t) return ''
//     const [h, m] = t.split(':').map(Number)
//     const ampm = h >= 12 ? 'PM' : 'AM'
//     const hour = h % 12 || 12
//     return `${hour}:${String(m).padStart(2, '0')} ${ampm}`
//   }

//   return (
//     <div className="space-y-4 sm:space-y-6 px-4 sm:px-6 lg:px-8 pb-8 pt-4 sm:pt-6">

//       {/* ── School Banner ──────────────────────────────────────────── */}
//       <div className="relative overflow-hidden rounded-lg sm:rounded-xl border border-border shadow-lg">
//         <div className="absolute inset-0">
//           <img src="/school-building.jpg" alt="School" className="w-full h-full object-cover" />
//           <div className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/90 to-secondary/95 backdrop-blur-[2px]" />
//         </div>
//         <div className="relative z-10 p-3 sm:p-4 md:p-6">
//           <div className="flex flex-col gap-3 sm:gap-4">
//             <div className="flex items-start justify-between gap-3">
//               <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
//                 <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex-shrink-0 shadow-lg">
//                   <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <h2 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-white leading-tight drop-shadow-lg">
//                     {user?.instituteName || 'School Management System'}
//                   </h2>
//                   <p className="text-xs sm:text-sm text-white/90 mt-0.5 drop-shadow">
//                     {user?.instituteCode ? `Code: ${user.instituteCode}` : 'Learn • Grow • Succeed'}
//                   </p>
//                 </div>
//               </div>
//               <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm hover:bg-white/30 text-xs whitespace-nowrap flex-shrink-0 shadow-lg capitalize">
//                 {user?.instituteType || 'School'}
//               </Badge>
//             </div>
//             <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-xs sm:text-sm text-white/90 pl-12 sm:pl-14 md:pl-16">
//               <span className="flex items-center gap-1.5 drop-shadow">
//                 <Calendar className="h-3 w-3" />
//                 <span>Academic Year: {user?.academicYear || '—'}</span>
//               </span>
//               {lastUpdated && (
//                 <>
//                   <span className="hidden sm:inline text-white/50">•</span>
//                   <span className="flex items-center gap-1.5 text-white/70">
//                     <Clock className="h-3 w-3" />
//                     <span>Updated {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
//                   </span>
//                 </>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ── Student Hero Card ──────────────────────────────────────── */}
//       <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary via-primary/95 to-secondary p-4 sm:p-6 md:p-8 shadow-xl">
//         <div className="relative z-10">
//           <div className="flex flex-col gap-4 md:gap-6 lg:flex-row lg:items-center lg:justify-between">
//             <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 md:gap-6">
//               <Avatar className="h-20 w-20 md:h-24 md:w-24 border-4 border-white/20 shadow-xl ring-4 ring-white/10">
//                 <AvatarFallback className="bg-white text-primary text-xl md:text-2xl font-bold">
//                   {initials}
//                 </AvatarFallback>
//               </Avatar>
//               <div className="flex-1 text-white">
//                 <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
//                   <h1 className="text-2xl md:text-3xl font-bold leading-tight">{user?.name}</h1>
//                   <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 w-fit">Active</Badge>
//                 </div>
//                 <div className="flex flex-wrap gap-3 md:gap-4 text-sm md:text-base text-white/90">
//                   <div className="flex items-center gap-2">
//                     <GraduationCap className="h-4 w-4" />
//                     <span className="font-medium">{user?.className || '—'}</span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Users className="h-4 w-4" />
//                     <span className="font-medium">Section {user?.sectionName || '—'}</span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Calendar className="h-4 w-4" />
//                     <span className="font-medium">{user?.academicYear || '—'}</span>
//                   </div>
//                 </div>
//                 <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs md:text-sm text-white/80">
//                   <div className="flex items-center gap-2">
//                     <span className="font-medium">Student ID:</span>
//                     <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{user?.studentCode || user?.studentId}</span>
//                   </div>
//                   {user?.rollNumber && (
//                     <div className="flex items-center gap-2">
//                       <span className="font-medium">Roll No:</span>
//                       <span className="font-mono bg-white/10 px-2 py-0.5 rounded">{user.rollNumber}</span>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>

//             <div className="flex flex-col gap-4">
//               <div className="grid grid-cols-3 gap-3 md:gap-6">
//                 <div className="text-center">
//                   {loadingAttendance ? (
//                     <Loader2 className="h-5 w-5 animate-spin text-white/60 mx-auto" />
//                   ) : (
//                     <div className="text-2xl md:text-3xl font-bold text-white">{attendancePct}%</div>
//                   )}
//                   <div className="text-xs text-white/80 mt-1">Attendance</div>
//                 </div>
//                 <div className="text-center">
//                   {loadingHomework ? (
//                     <Loader2 className="h-5 w-5 animate-spin text-white/60 mx-auto" />
//                   ) : (
//                     <div className="text-2xl md:text-3xl font-bold text-white">{pendingHw.length + overdueHw.length}</div>
//                   )}
//                   <div className="text-xs text-white/80 mt-1">Pending HW</div>
//                 </div>
//                 <div className="text-center">
//                   {loadingExams ? (
//                     <Loader2 className="h-5 w-5 animate-spin text-white/60 mx-auto" />
//                   ) : (
//                     <div className="text-2xl md:text-3xl font-bold text-white">{upcomingExams.length}</div>
//                   )}
//                   <div className="text-xs text-white/80 mt-1">Exams</div>
//                 </div>
//               </div>
//               <Button
//                 variant="secondary"
//                 size="sm"
//                 onClick={fetchAll}
//                 disabled={loading}
//                 className="w-full bg-white text-primary hover:bg-white/90"
//               >
//                 <RefreshCcw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
//                 Refresh Data
//               </Button>
//             </div>
//           </div>
//         </div>

//         <div className="absolute inset-0 opacity-10">
//           <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl transform translate-x-32 -translate-y-32" />
//           <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl transform -translate-x-48 translate-y-48" />
//         </div>
//       </div>

//       {/* ── Performance Overview Cards ─────────────────────────────── */}
//       <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

//         {/* Attendance Card */}
//         <Card className="border-2 hover:shadow-lg transition-all bg-gradient-to-br from-card to-secondary/5">
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Attendance</CardTitle>
//             <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/10">
//               <Calendar className="h-5 w-5 text-secondary" />
//             </div>
//           </CardHeader>
//           <CardContent>
//             {loadingAttendance ? (
//               <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /><span className="text-sm text-muted-foreground">Loading...</span></div>
//             ) : (
//               <>
//                 <div className="text-3xl font-bold">{attendancePct}%</div>
//                 <Progress value={attendancePct} className="mt-2 h-2" />
//                 <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
//                   <span className="text-green-600">✓ {presentCount} Present</span>
//                   <span className="text-red-500">✗ {absentCount} Absent</span>
//                 </div>
//               </>
//             )}
//             <Button asChild variant="ghost" size="sm" className="w-full mt-3 bg-transparent">
//               <Link href="/attendance" className="flex items-center justify-center gap-1">
//                 View Details <ArrowRight className="h-3 w-3" />
//               </Link>
//             </Button>
//           </CardContent>
//         </Card>

//         {/* ── Fee Management Card (dynamic) ── */}
//         <Card className="border-2 hover:shadow-lg transition-all bg-gradient-to-br from-card to-green-50">
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Fee Management</CardTitle>
//             <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
//               <FileText className="h-5 w-5 text-green-600" />
//             </div>
//           </CardHeader>
//           <CardContent>
//             {loadingFees ? (
//               <div className="flex items-center gap-2">
//                 <Loader2 className="h-4 w-4 animate-spin" />
//                 <span className="text-sm text-muted-foreground">Loading...</span>
//               </div>
//             ) : (
//               <>
//                 <div className={`flex items-baseline gap-0.5 text-3xl font-bold ${hasOverdue ? 'text-red-600' : totalDue > 0 ? 'text-amber-600' : 'text-green-600'}`}>
//                   <IndianRupee className="h-5 w-5 mt-1" />
//                   <span>{totalDue.toLocaleString('en-IN')}</span>
//                 </div>
//                 <div className="flex items-center gap-1 mt-2">
//                   {hasOverdue ? (
//                     <>
//                       <AlertCircle className="h-3 w-3 text-red-600" />
//                       <span className="text-xs text-red-600 font-medium">
//                         {overdueFeesCount} Overdue{pendingFeesCount > 0 ? `, ${pendingFeesCount} Pending` : ''}
//                       </span>
//                     </>
//                   ) : totalDue > 0 ? (
//                     <>
//                       <Clock className="h-3 w-3 text-amber-600" />
//                       <span className="text-xs text-amber-600 font-medium">
//                         {pendingFeesCount} Pending
//                       </span>
//                     </>
//                   ) : (
//                     <>
//                       <CheckCircle2 className="h-3 w-3 text-green-600" />
//                       <span className="text-xs text-green-600 font-medium">All fees paid</span>
//                     </>
//                   )}
//                 </div>
//               </>
//             )}
//             <Button asChild variant="ghost" size="sm" className="w-full mt-3 bg-transparent">
//               <Link href="/fees" className="flex items-center justify-center gap-1">
//                 View Fees <ArrowRight className="h-3 w-3" />
//               </Link>
//             </Button>
//           </CardContent>
//         </Card>

//         {/* Homework Card */}
//         <Card className="border-2 hover:shadow-lg transition-all bg-gradient-to-br from-card to-[#F1AF37]/5">
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Assignments</CardTitle>
//             <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F1AF37]/10">
//               <BookOpen className="h-5 w-5 text-[#D87331]" />
//             </div>
//           </CardHeader>
//           <CardContent>
//             {loadingHomework ? (
//               <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /><span className="text-sm text-muted-foreground">Loading...</span></div>
//             ) : (
//               <>
//                 <div className="text-3xl font-bold">{homework.length}</div>
//                 <div className="flex gap-3 mt-2 text-xs">
//                   {overdueHw.length > 0 && (
//                     <span className="text-red-600 font-medium flex items-center gap-1">
//                       <AlertCircle className="h-3 w-3" />{overdueHw.length} Overdue
//                     </span>
//                   )}
//                   <span className="text-muted-foreground">{submittedHw.length} Done</span>
//                 </div>
//               </>
//             )}
//             <Button asChild variant="ghost" size="sm" className="w-full mt-3 bg-transparent">
//               <Link href="/homework" className="flex items-center justify-center gap-1">
//                 View All <ArrowRight className="h-3 w-3" />
//               </Link>
//             </Button>
//           </CardContent>
//         </Card>

//         {/* Exams Card */}
//         <Card className="border-2 hover:shadow-lg transition-all bg-gradient-to-br from-card to-primary/5">
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Exams</CardTitle>
//             <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
//               <BookMarked className="h-5 w-5 text-primary" />
//             </div>
//           </CardHeader>
//           <CardContent>
//             {loadingExams ? (
//               <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /><span className="text-sm text-muted-foreground">Loading...</span></div>
//             ) : (
//               <>
//                 <div className="text-3xl font-bold">{exams.length}</div>
//                 <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
//                   <span className="text-blue-600 font-medium">{upcomingExams.length} Upcoming</span>
//                   <span>{exams.filter(e => e.computedStatus === 'completed').length} Done</span>
//                 </div>
//               </>
//             )}
//             <Button asChild variant="ghost" size="sm" className="w-full mt-3 bg-transparent">
//               <Link href="/exams" className="flex items-center justify-center gap-1">
//                 View All <ArrowRight className="h-3 w-3" />
//               </Link>
//             </Button>
//           </CardContent>
//         </Card>
//       </div>

//       {/* ── Notice Board ───────────────────────────────────────────── */}
//       <Card className="border-2 shadow-lg">
//         <CardHeader className="bg-gradient-to-r from-primary/5 to-secondary/5">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-2">
//               <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
//                 <Pin className="h-5 w-5 text-primary" />
//               </div>
//               <div>
//                 <CardTitle className="text-xl font-bold">Notice Board</CardTitle>
//                 <p className="text-sm text-muted-foreground">Important announcements</p>
//               </div>
//             </div>
//             <Button asChild variant="ghost" size="sm">
//               <Link href="/notices">View All</Link>
//             </Button>
//           </div>
//         </CardHeader>
//         <CardContent className="pt-6">
//           {loadingNotices ? (
//             <div className="flex items-center justify-center py-8 gap-2">
//               <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
//               <span className="text-sm text-muted-foreground">Loading notices...</span>
//             </div>
//           ) : notices.length === 0 ? (
//             <div className="text-center py-8 text-muted-foreground">
//               <Pin className="h-10 w-10 mx-auto mb-2 opacity-30" />
//               <p className="text-sm">No notices at the moment</p>
//             </div>
//           ) : (
//             <div className="grid gap-4 md:grid-cols-3">
//               {notices.slice(0, 3).map((notice) => {
//                 const NOTICE_BADGE: Record<string, string> = {
//                   urgent:   'bg-red-100 text-red-800',
//                   academic: 'bg-blue-100 text-blue-800',
//                   events:   'bg-purple-100 text-purple-800',
//                   news:     'bg-orange-100 text-orange-800',
//                 }
//                 const isImg = notice.docUrl && /\.(jpg|jpeg|png|gif|webp)$/i.test(notice.docUrl)
//                 return (
//                   <div key={notice._id} className="relative rounded-xl border-2 border-border bg-gradient-to-br from-card to-muted/10 hover:shadow-lg transition-all overflow-hidden flex flex-col">
//                     {isImg && (
//                       <div className="relative w-full h-28 overflow-hidden bg-muted">
//                         <img src={`${API_CONFIG.BASE_URL}${notice.docUrl}`} alt={notice.title} className="w-full h-full object-cover" />
//                         {notice.isPinned && <Pin className="absolute top-2 right-2 h-3.5 w-3.5 text-white fill-white drop-shadow" />}
//                       </div>
//                     )}
//                     <div className="p-4 flex flex-col flex-1">
//                       <div className="flex items-start justify-between gap-2 mb-2">
//                         <Badge className={`${NOTICE_BADGE[notice.category] ?? NOTICE_BADGE.news} border-0 text-xs capitalize`}>
//                           {notice.category}
//                         </Badge>
//                         {notice.isPinned && !isImg && <Pin className="h-3.5 w-3.5 text-primary fill-primary flex-shrink-0 mt-0.5" />}
//                       </div>
//                       <h4 className="font-semibold text-sm leading-snug mb-1.5 line-clamp-2">{notice.title}</h4>
//                       <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed flex-1">{notice.content}</p>
//                       <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/50 mb-3">
//                         <span className="capitalize">{notice.createdByRole?.replace('_', ' ')}</span>
//                         <div className="flex items-center gap-1">
//                           <Clock className="h-3 w-3" />
//                           <span>{new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
//                         </div>
//                       </div>
//                       <Button asChild variant="secondary" size="sm" className="w-full">
//                         <Link href={`/notices/${notice._id}`} className="flex items-center justify-center gap-1.5">
//                           View Details <ArrowRight className="h-3 w-3" />
//                         </Link>
//                       </Button>
//                     </div>
//                   </div>
//                 )
//               })}
//             </div>
//           )}
//         </CardContent>
//       </Card>

//       {/* ── Main Content Grid ──────────────────────────────────────── */}
//       <div className="grid gap-6 lg:grid-cols-3">

//         {/* Today's Classes */}
//         <Card className="border-2 lg:col-span-1 bg-gradient-to-br from-card to-[#F1AF37]/5">
//           <CardHeader>
//             <div className="flex items-center justify-between">
//               <CardTitle className="text-lg font-bold flex items-center gap-2">
//                 <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F1AF37]/20">
//                   <Clock className="h-4 w-4 text-[#D87331]" />
//                 </div>
//                 Today's Classes
//               </CardTitle>
//               <Button asChild variant="ghost" size="sm">
//                 <Link href="/classes" className="text-[#D87331] hover:text-[#D87331]/80">View All</Link>
//               </Button>
//             </div>
//             <p className="text-xs text-muted-foreground mt-1">
//               {DAY_LABEL[todayDayKey]} · {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}
//             </p>
//           </CardHeader>
//           <CardContent>
//             {loadingClasses ? (
//               <div className="flex items-center justify-center py-8 gap-2">
//                 <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
//                 <span className="text-sm text-muted-foreground">Loading...</span>
//               </div>
//             ) : todayClasses.length === 0 ? (
//               <div className="text-center py-8 text-muted-foreground">
//                 <CheckCircle2 className="h-10 w-10 mx-auto mb-2 opacity-30" />
//                 <p className="text-sm">No classes scheduled today</p>
//               </div>
//             ) : (
//               <div className="space-y-3">
//                 {todayClasses.slice(0, 4).map((cls, index) => (
//                   <div key={cls._id} className="relative p-4 rounded-xl bg-card hover:shadow-md transition-all border-2 border-[#F1AF37]/20 hover:border-[#F1AF37]/50">
//                     <div className="flex items-start gap-3">
//                       <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-[#F1AF37]/20 to-[#D88931]/20 flex items-center justify-center flex-shrink-0">
//                         <span className="text-lg font-bold text-[#D87331]">{index + 1}</span>
//                       </div>
//                       <div className="flex-1 min-w-0">
//                         <div className="flex items-start justify-between gap-2 mb-1">
//                           <h4 className="font-semibold text-sm text-[#535359] leading-tight truncate">
//                             {cls.subject_id.subject_name}
//                           </h4>
//                           <Badge className="bg-[#F1AF37]/10 text-[#D87331] border-[#F1AF37]/30 text-xs flex-shrink-0">
//                             {fmt12h(cls.start_time)}
//                           </Badge>
//                         </div>
//                         <div className="space-y-1">
//                           <div className="flex items-center gap-1.5 text-xs text-[#9B9A94]">
//                             <Users className="h-3 w-3" />
//                             <span className="truncate">{cls.teacher_id.full_name}</span>
//                           </div>
//                           {cls.room_number && (
//                             <div className="flex items-center gap-1.5 text-xs text-[#9B9A94]">
//                               <MapPin className="h-3 w-3" />
//                               <span>Room {cls.room_number}</span>
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//                 {todayClasses.length > 4 && (
//                   <p className="text-xs text-center text-muted-foreground">+{todayClasses.length - 4} more classes</p>
//                 )}
//               </div>
//             )}
//           </CardContent>
//         </Card>

//         {/* Upcoming Exams */}
//         <Card className="border-2 lg:col-span-2 bg-gradient-to-br from-card to-[#1897C6]/5">
//           <CardHeader>
//             <div className="flex items-center justify-between">
//               <CardTitle className="text-lg font-bold flex items-center gap-2">
//                 <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1897C6]/20">
//                   <FileText className="h-4 w-4 text-[#1897C6]" />
//                 </div>
//                 Upcoming Exams
//               </CardTitle>
//               <Button asChild variant="ghost" size="sm">
//                 <Link href="/exams" className="text-[#1897C6] hover:text-[#1897C6]/80">View All</Link>
//               </Button>
//             </div>
//           </CardHeader>
//           <CardContent>
//             {loadingExams ? (
//               <div className="flex items-center justify-center py-8 gap-2">
//                 <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
//                 <span className="text-sm text-muted-foreground">Loading...</span>
//               </div>
//             ) : upcomingExams.length === 0 ? (
//               <div className="text-center py-8 text-[#9B9A94]">
//                 <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
//                 <p className="text-sm">No upcoming exams scheduled</p>
//               </div>
//             ) : (
//               <div className="space-y-3">
//                 {upcomingExams.map((exam) => {
//                   const examName = typeof exam.exam_id === 'object' ? exam.exam_id.exam_name : 'Exam'
//                   const subjectName = typeof exam.subject_id === 'object' ? exam.subject_id.subject_name : 'Subject'
//                   return (
//                     <div key={exam._id} className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 p-4 rounded-xl bg-card hover:shadow-lg transition-all border-2 border-[#1897C6]/20 hover:border-[#1897C6]/50">
//                       <div className="flex h-12 w-12 items-center justify-center rounded-xl flex-shrink-0 bg-gradient-to-br from-[#1897C6]/20 to-[#67BAC3]/20">
//                         <FileText className="h-6 w-6 text-[#1897C6]" />
//                       </div>
//                       <div className="flex-1 min-w-0">
//                         <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-1">
//                           <h4 className="font-semibold text-sm leading-tight text-[#535359]">{examName}</h4>
//                           <Badge className="bg-[#1897C6]/10 text-[#1897C6] border-[#1897C6]/30 text-xs flex-shrink-0 w-fit">
//                             {exam.total_marks} Marks
//                           </Badge>
//                         </div>
//                         <div className="flex items-center gap-2 flex-wrap mt-1">
//                           <Badge variant="secondary" className="text-xs bg-[#F1AF37]/10 text-[#D87331] border-[#F1AF37]/30">
//                             {subjectName}
//                           </Badge>
//                           <div className="flex items-center gap-1 text-xs text-[#9B9A94]">
//                             <Calendar className="h-3 w-3" />
//                             <span>{new Date(exam.exam_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
//                           </div>
//                           <div className="flex items-center gap-1 text-xs text-[#9B9A94]">
//                             <Clock className="h-3 w-3" />
//                             <span>{exam.start_time}</span>
//                           </div>
//                         </div>
//                       </div>
//                       <Button asChild size="sm" className="flex-shrink-0 w-full sm:w-auto bg-gradient-to-r from-[#1897C6] to-[#67BAC3] hover:from-[#0D7AA3] hover:to-[#1897C6] text-white font-bold shadow-md">
//                         <Link href={`/exams/${exam._id}/result`} className="flex items-center gap-1">
//                           View <ArrowRight className="h-3 w-3" />
//                         </Link>
//                       </Button>
//                     </div>
//                   )
//                 })}
//               </div>
//             )}
//           </CardContent>
//         </Card>

//         {/* Assignments */}
//         <Card className="border-2 lg:col-span-2">
//           <CardHeader>
//             <div className="flex items-center justify-between">
//               <CardTitle className="text-lg font-bold">Assignments</CardTitle>
//               <Button asChild variant="ghost" size="sm">
//                 <Link href="/homework">View All</Link>
//               </Button>
//             </div>
//           </CardHeader>
//           <CardContent>
//             {loadingHomework ? (
//               <div className="flex items-center justify-center py-8 gap-2">
//                 <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
//                 <span className="text-sm text-muted-foreground">Loading...</span>
//               </div>
//             ) : dashboardHw.length === 0 ? (
//               <div className="text-center py-8 text-muted-foreground">
//                 <CheckCircle2 className="h-10 w-10 mx-auto mb-2 text-green-500 opacity-60" />
//                 <p className="text-sm font-medium text-green-700">All caught up!</p>
//                 <p className="text-xs text-muted-foreground mt-1">No pending assignments</p>
//               </div>
//             ) : (
//               <div className="space-y-3">
//                 {dashboardHw.map((hw) => (
//                   <div key={hw._id} className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-xl bg-card hover:shadow-md transition-all border-2 border-border/50 hover:border-primary/30">
//                     <div className={`flex h-12 w-12 items-center justify-center rounded-xl flex-shrink-0 ${
//                       hw.computedStatus === 'overdue' ? 'bg-destructive/10' : 'bg-accent/10'
//                     }`}>
//                       {hw.computedStatus === 'overdue'
//                         ? <AlertCircle className="h-6 w-6 text-destructive" />
//                         : <BookOpen className="h-6 w-6 text-accent" />
//                       }
//                     </div>
//                     <div className="flex-1 min-w-0">
//                       <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-1">
//                         <h4 className="font-semibold text-sm leading-tight">{hw.title}</h4>
//                         {hw.computedStatus === 'overdue' && (
//                           <Badge variant="destructive" className="text-xs flex-shrink-0 w-fit">Overdue</Badge>
//                         )}
//                       </div>
//                       <div className="flex items-center gap-2 flex-wrap mt-1">
//                         <Badge variant="secondary" className="text-xs">{hw.subject_id.subject_name}</Badge>
//                         <div className="flex items-center gap-1 text-xs text-muted-foreground">
//                           <Clock className="h-3 w-3" />
//                           <span>Due {new Date(hw.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
//                         </div>
//                         <Badge variant="outline" className="text-xs capitalize">{hw.priority}</Badge>
//                       </div>
//                     </div>
//                     <Button asChild size="sm" variant="outline" className="flex-shrink-0 w-full sm:w-auto bg-transparent">
//                       <Link href={`/homework/${hw._id}`} className="flex items-center gap-1">
//                         Submit <ArrowRight className="h-3 w-3" />
//                       </Link>
//                     </Button>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </CardContent>
//         </Card>

//         {/* Attendance Summary */}
//         <Card className="border-2 lg:col-span-1 bg-gradient-to-br from-card to-secondary/5">
//           <CardHeader>
//             <div className="flex items-center justify-between">
//               <CardTitle className="text-lg font-bold flex items-center gap-2">
//                 <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/20">
//                   <Calendar className="h-4 w-4 text-secondary" />
//                 </div>
//                 Attendance
//               </CardTitle>
//               <Button asChild variant="ghost" size="sm">
//                 <Link href="/attendance">View All</Link>
//               </Button>
//             </div>
//           </CardHeader>
//           <CardContent>
//             {loadingAttendance ? (
//               <div className="flex items-center justify-center py-8 gap-2">
//                 <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
//                 <span className="text-sm text-muted-foreground">Loading...</span>
//               </div>
//             ) : (
//               <div className="space-y-4">
//                 <div className="text-center py-4">
//                   <div className={`text-5xl font-bold mb-1 ${attendancePct >= 75 ? 'text-green-600' : 'text-red-500'}`}>
//                     {attendancePct}%
//                   </div>
//                   <p className="text-xs text-muted-foreground">{totalClasses} total days recorded</p>
//                   <Progress value={attendancePct} className="mt-3 h-2" />
//                 </div>
//                 <div className="grid grid-cols-3 gap-2">
//                   <div className="text-center p-3 rounded-lg bg-green-50 border border-green-100">
//                     <CheckCircle2 className="h-4 w-4 text-green-600 mx-auto mb-1" />
//                     <div className="text-lg font-bold text-green-700">{presentCount}</div>
//                     <div className="text-xs text-green-600">Present</div>
//                   </div>
//                   <div className="text-center p-3 rounded-lg bg-red-50 border border-red-100">
//                     <XCircle className="h-4 w-4 text-red-500 mx-auto mb-1" />
//                     <div className="text-lg font-bold text-red-600">{absentCount}</div>
//                     <div className="text-xs text-red-500">Absent</div>
//                   </div>
//                   <div className="text-center p-3 rounded-lg bg-blue-50 border border-blue-100">
//                     <Clock className="h-4 w-4 text-blue-500 mx-auto mb-1" />
//                     <div className="text-lg font-bold text-blue-600">{leaveCount}</div>
//                     <div className="text-xs text-blue-500">Leave</div>
//                   </div>
//                 </div>
//                 {attendancePct < 75 && (
//                   <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
//                     <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
//                     <p className="text-xs text-red-700 font-medium">
//                       Attendance below 75%. Please attend more classes.
//                     </p>
//                   </div>
//                 )}
//               </div>
//             )}
//           </CardContent>
//         </Card>

//       </div>
//     </div>
//   )
// }

