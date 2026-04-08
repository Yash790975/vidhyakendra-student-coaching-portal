'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { assessmentsApi, Assessment, AssessmentAttempt } from '@/lib/api/assessments'
import { useAuth } from '@/lib/auth-context'
import {
  Clock, Calendar, FileText, CheckCircle2, BookOpen,
  BarChart3, ChevronLeft, ChevronRight, Filter, ArrowLeft,
  Loader2, AlertTriangle, Lock, PlayCircle
} from 'lucide-react'
import { cn } from '@/lib/utils' 

// ─── helpers ────────────────────────────────────────────────────────────────

function getSubjectName(subject: Assessment['subject_id']): string {
  if (!subject) return 'Unknown Subject'
  if (typeof subject === 'string') return subject
  return subject.subject_name
}

function getAssessmentType(type: Assessment['assessment_type']): string {
  const map = { mcq: 'MCQ', short_answer: 'Short Answer', mixed: 'Mixed' }
  return map[type] ?? type
}

function isAvailableNow(assessment: Assessment): boolean {
  const now = new Date()
  const from = assessment.available_from ? new Date(assessment.available_from) : null
  const until = assessment.available_until ? new Date(assessment.available_until) : null
  if (from && now < from) return false
  if (until && now > until) return false
  return true
}

function getStatus(assessment: Assessment, attempt?: AssessmentAttempt): 'upcoming' | 'available' | 'completed' | 'closed' {
  if (assessment.status === 'closed') return 'closed'
  if (attempt && (attempt.status === 'submitted' || attempt.status === 'auto_submitted')) return 'completed'
  if (assessment.status === 'published' && isAvailableNow(assessment)) return 'available'
  return 'upcoming'
}

// ─── component ──────────────────────────────────────────────────────────────

export default function AssessmentsPage() {
  const { user } = useAuth()
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [attemptsMap, setAttemptsMap] = useState<Record<string, AssessmentAttempt>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'available' | 'completed'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  useEffect(() => {
    if (!user) return
    fetchData()
  }, [user])

  const fetchData = async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    if (!user.batchId) {
        setError('Batch information is missing. Please log in again.')
        setLoading(false)
        return
      }
    try {
      // Fetch published assessments for this class & section
      // const res = await assessmentsApi.getAllAssessments({
      //   class_id: user.classId,
      //   section_id: user.sectionId || undefined,
      //   status: 'published',
      // })
      const res = await assessmentsApi.getAllAssessments({
        batch_id: user.batchId,
        status: 'published',
      })
      if (!res.success || !res.data) {
        setError(res.error || 'Failed to load assessments')
        return
      }
      setAssessments(res.data)

      // Fetch this student's attempts so we know which are done
      const attRes = await assessmentsApi.getAttemptsByStudent(user.studentId, { status: 'submitted' })
      if (attRes.success && attRes.data) {
        const map: Record<string, AssessmentAttempt> = {}
        attRes.data.forEach(att => {
          const aId = typeof att.assessment_id === 'string' ? att.assessment_id : att.assessment_id._id
          // keep the most recent attempt per assessment
          if (!map[aId] || att.attempt_number > (map[aId]?.attempt_number ?? 0)) {
            map[aId] = att
          }
        })
        setAttemptsMap(map)
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Derived stats
  const availableCount = assessments.filter(a => getStatus(a, attemptsMap[a._id]) === 'available').length
  const completedCount = assessments.filter(a => getStatus(a, attemptsMap[a._id]) === 'completed').length
  const avgScore = completedCount > 0
    ? Math.round(
        Object.values(attemptsMap)
          .filter(att => att.percentage !== null)
          .reduce((sum, att) => sum + (att.percentage ?? 0), 0) /
        completedCount
      )
    : 0

  // Filtered list
  const filtered = assessments.filter(a => {
    const s = getStatus(a, attemptsMap[a._id])
    if (filter === 'all') return true
    if (filter === 'available') return s === 'available' || s === 'upcoming'
    if (filter === 'completed') return s === 'completed'
    return true
  })

  const totalPages = Math.ceil(filtered.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginated = filtered.slice(startIndex, startIndex + itemsPerPage)

  // ─── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground font-medium">Loading assessments…</p>
        </div>
      </div>
    )
  }

  // ─── Error ────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-2">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Failed to Load</h2>
            <p className="text-muted-foreground mb-6">{error}</p>
            <Button onClick={fetchData}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="mx-auto max-w-7xl">

        {/* Back */}
        <div className="mb-4">
          <Button asChild variant="ghost" size="sm" className="text-[#9B9A94] hover:text-[#535359]">
            <Link href="/dashboard" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </div>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">Assessments</h1>
          <p className="text-muted-foreground">
            {/* {user?.className} — {user?.sectionName} &nbsp;|&nbsp; {user?.academicYear} */}
            {user?.batchName} &nbsp;|&nbsp; {user?.academicYear}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-2">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Total Assessments</p>
                  <p className="text-3xl font-bold text-foreground">{assessments.length}</p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Available Now</p>
                  <p className="text-3xl font-bold text-foreground">{availableCount}</p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <PlayCircle className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Average Score</p>
                  <p className="text-3xl font-bold text-foreground">
                    {completedCount > 0 ? `${avgScore}%` : '—'}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 mb-6">
          <Filter className="h-5 w-5 text-muted-foreground" />
          <div className="flex gap-2">
            {(['all', 'available', 'completed'] as const).map(f => (
              <Button
                key={f}
                onClick={() => { setFilter(f); setCurrentPage(1) }}
                variant={filter === f ? 'default' : 'outline'}
                size="sm"
                className={cn('font-medium capitalize', filter !== f && 'bg-transparent')}
              >
                {f === 'available' ? 'Pending' : f.charAt(0).toUpperCase() + f.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {paginated.map(assessment => {
            const attempt = attemptsMap[assessment._id]
            const status = getStatus(assessment, attempt)
            const subject = getSubjectName(assessment.subject_id)
            // const className = typeof assessment.class_id === 'object' && assessment.class_id
            //   ? assessment.class_id.class_name : ''
            const batchName = typeof assessment.batch_id === 'object' && assessment.batch_id
            ? assessment.batch_id.batch_name : ''

            return (
              <Card key={assessment._id} className="border-2 hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <CardTitle className="text-lg font-bold leading-tight flex-1">
                      {assessment.title}
                    </CardTitle>
                    <StatusBadge status={status} />
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
                    <BookOpen className="h-4 w-4" />
                    <span className="font-medium">{subject}</span>
                    {/* {className && <><span>•</span><span>{className}</span></>} */}
                    {batchName && <><span>•</span><span>{batchName}</span></>}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Details grid */}
                  <div className="grid grid-cols-2 gap-4 py-4 border-y">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Duration</p>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-primary" />
                        <span className="text-sm font-semibold">
                          {assessment.duration_minutes ? `${assessment.duration_minutes} min` : 'No limit'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Total Marks</p>
                      <div className="flex items-center gap-1.5">
                        <BarChart3 className="h-4 w-4 text-primary" />
                        <span className="text-sm font-semibold">
                          {assessment.total_marks ?? '—'}
                        </span>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-muted-foreground mb-2">Question Type</p>
                      <Badge variant="secondary" className="text-xs font-medium">
                        {getAssessmentType(assessment.assessment_type)}
                      </Badge>
                    </div>
                  </div>

                  {/* Score if completed */}
                  {status === 'completed' && attempt && attempt.marks_obtained !== null && (
                    <div className="bg-muted/50 rounded-lg p-4 border">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Your Score</p>
                          <p className="text-2xl font-bold">
                            {attempt.marks_obtained}/{attempt.total_marks}
                          </p>
                        </div>
                        <div className="text-right">
                          {attempt.percentage !== null && (
                            <Badge className={cn(
                              'font-bold text-base px-3 py-1',
                              attempt.is_pass
                                ? 'bg-green-100 text-green-700 border-green-300'
                                : 'bg-red-100 text-red-700 border-red-300'
                            )}>
                              {attempt.percentage}%
                            </Badge>
                          )}
                          {attempt.is_evaluated === false && (
                            <p className="text-xs text-muted-foreground mt-1">Pending evaluation</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Availability window */}
                  {status === 'upcoming' && assessment.available_from && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Opens: {assessment.available_from}</span>
                    </div>
                  )}
                  {(status === 'available') && assessment.available_until && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Closes: {assessment.available_until}</span>
                    </div>
                  )}

                  {/* Max attempts note */}
                  {assessment.max_attempts && (
                    <p className="text-xs text-muted-foreground">
                      Max {assessment.max_attempts} attempt{assessment.max_attempts > 1 ? 's' : ''} allowed
                    </p>
                  )}

                  {/* Action button */}
                  <ActionButton status={status} assessmentId={assessment._id} attempt={attempt} />
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Empty state */}
        {paginated.length === 0 && (
          <Card className="border-2 border-dashed">
            <CardContent className="py-16 text-center">
              <FileText className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Assessments Found</h3>
              <p className="text-muted-foreground">
                {filter === 'all'
                  ? 'No assessments have been published for your class yet.'
                  : `No ${filter} assessments available.`}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-6 border-t">
            <p className="text-sm text-muted-foreground">
              Showing {startIndex + 1}–{Math.min(startIndex + itemsPerPage, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                variant="outline" size="sm" className="bg-transparent"
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Previous
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <Button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  variant={currentPage === page ? 'default' : 'outline'}
                  size="sm"
                  className={cn('w-10 h-10', currentPage !== page && 'bg-transparent')}
                >
                  {page}
                </Button>
              ))}
              <Button
                onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                variant="outline" size="sm" className="bg-transparent"
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: 'upcoming' | 'available' | 'completed' | 'closed' }) {
  const map = {
    upcoming: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    available: 'bg-blue-50 text-blue-700 border-blue-200',
    completed: 'bg-green-50 text-green-700 border-green-200',
    closed: 'bg-gray-50 text-gray-500 border-gray-200',
  }
  const labels = { upcoming: 'Upcoming', available: 'Available', completed: 'Completed', closed: 'Closed' }
  return (
    <Badge variant="outline" className={cn('font-semibold', map[status])}>
      {labels[status]}
    </Badge>
  )
}

function ActionButton({
  status,
  assessmentId,
  attempt,
}: {
  status: 'upcoming' | 'available' | 'completed' | 'closed'
  assessmentId: string
  attempt?: AssessmentAttempt
}) {
  if (status === 'completed' && attempt) {
    const attemptId = attempt._id
    return (
      <Button asChild className="w-full font-semibold bg-muted-foreground hover:bg-muted-foreground/90">
        <Link href={`/exams/${assessmentId}/result?attempt_id=${attemptId}`} className="flex items-center justify-center gap-2">
          View Results
          <FileText className="h-4 w-4" />
        </Link>
      </Button>
    )
  }
  if (status === 'available') {
    return (
      <Button asChild className="w-full font-semibold bg-primary hover:bg-primary/90">
        <Link href={`/exams/${assessmentId}`} className="flex items-center justify-center gap-2">
          Start Assessment
          <CheckCircle2 className="h-4 w-4" />
        </Link>
      </Button>
    )
  }
  // upcoming or closed
  return (
    <Button disabled className="w-full font-semibold gap-2">
      <Lock className="h-4 w-4" />
      {status === 'closed' ? 'Closed' : 'Not Available Yet'}
    </Button>
  )
}








































































// 'use client'

// import { useState, useEffect } from 'react'
// import Link from 'next/link'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import { assessmentsApi, Assessment, AssessmentAttempt } from '@/lib/api/assessments'
// import { useAuth } from '@/lib/auth-context'
// import {
//   Clock, Calendar, FileText, CheckCircle2, BookOpen,
//   BarChart3, ChevronLeft, ChevronRight, Filter, ArrowLeft,
//   Loader2, AlertTriangle, Lock, PlayCircle
// } from 'lucide-react'
// import { cn } from '@/lib/utils' 

// // ─── helpers ────────────────────────────────────────────────────────────────

// function getSubjectName(subject: Assessment['subject_id']): string {
//   if (!subject) return 'Unknown Subject'
//   if (typeof subject === 'string') return subject
//   return subject.subject_name
// }

// function getAssessmentType(type: Assessment['assessment_type']): string {
//   const map = { mcq: 'MCQ', short_answer: 'Short Answer', mixed: 'Mixed' }
//   return map[type] ?? type
// }

// function isAvailableNow(assessment: Assessment): boolean {
//   const now = new Date()
//   const from = assessment.available_from ? new Date(assessment.available_from) : null
//   const until = assessment.available_until ? new Date(assessment.available_until) : null
//   if (from && now < from) return false
//   if (until && now > until) return false
//   return true
// }

// function getStatus(assessment: Assessment, attempt?: AssessmentAttempt): 'upcoming' | 'available' | 'completed' | 'closed' {
//   if (assessment.status === 'closed') return 'closed'
//   if (attempt && (attempt.status === 'submitted' || attempt.status === 'auto_submitted')) return 'completed'
//   if (assessment.status === 'published' && isAvailableNow(assessment)) return 'available'
//   return 'upcoming'
// }

// // ─── component ──────────────────────────────────────────────────────────────

// export default function AssessmentsPage() {
//   const { user } = useAuth()
//   const [assessments, setAssessments] = useState<Assessment[]>([])
//   const [attemptsMap, setAttemptsMap] = useState<Record<string, AssessmentAttempt>>({})
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState<string | null>(null)
//   const [filter, setFilter] = useState<'all' | 'available' | 'completed'>('all')
//   const [currentPage, setCurrentPage] = useState(1)
//   const itemsPerPage = 6

//   useEffect(() => {
//     if (!user) return
//     fetchData()
//   }, [user])

//   const fetchData = async () => {
//     if (!user) return
//     setLoading(true)
//     setError(null)
//     try {
//       // Fetch published assessments for this class & section
//       const res = await assessmentsApi.getAllAssessments({
//         class_id: user.classId,
//         section_id: user.sectionId || undefined,
//         status: 'published',
//       })
//       if (!res.success || !res.data) {
//         setError(res.error || 'Failed to load assessments')
//         return
//       }
//       setAssessments(res.data)

//       // Fetch this student's attempts so we know which are done
//       const attRes = await assessmentsApi.getAttemptsByStudent(user.studentId, { status: 'submitted' })
//       if (attRes.success && attRes.data) {
//         const map: Record<string, AssessmentAttempt> = {}
//         attRes.data.forEach(att => {
//           const aId = typeof att.assessment_id === 'string' ? att.assessment_id : att.assessment_id._id
//           // keep the most recent attempt per assessment
//           if (!map[aId] || att.attempt_number > (map[aId]?.attempt_number ?? 0)) {
//             map[aId] = att
//           }
//         })
//         setAttemptsMap(map)
//       }
//     } catch {
//       setError('Something went wrong. Please try again.')
//     } finally {
//       setLoading(false)
//     }
//   }

//   // Derived stats
//   const availableCount = assessments.filter(a => getStatus(a, attemptsMap[a._id]) === 'available').length
//   const completedCount = assessments.filter(a => getStatus(a, attemptsMap[a._id]) === 'completed').length
//   const avgScore = completedCount > 0
//     ? Math.round(
//         Object.values(attemptsMap)
//           .filter(att => att.percentage !== null)
//           .reduce((sum, att) => sum + (att.percentage ?? 0), 0) /
//         completedCount
//       )
//     : 0

//   // Filtered list
//   const filtered = assessments.filter(a => {
//     const s = getStatus(a, attemptsMap[a._id])
//     if (filter === 'all') return true
//     if (filter === 'available') return s === 'available' || s === 'upcoming'
//     if (filter === 'completed') return s === 'completed'
//     return true
//   })

//   const totalPages = Math.ceil(filtered.length / itemsPerPage)
//   const startIndex = (currentPage - 1) * itemsPerPage
//   const paginated = filtered.slice(startIndex, startIndex + itemsPerPage)

//   // ─── Loading ──────────────────────────────────────────────────────────────
//   if (loading) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center">
//         <div className="text-center space-y-4">
//           <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
//           <p className="text-muted-foreground font-medium">Loading assessments…</p>
//         </div>
//       </div>
//     )
//   }

//   // ─── Error ────────────────────────────────────────────────────────────────
//   if (error) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center p-4">
//         <Card className="max-w-md w-full border-2">
//           <CardContent className="p-8 text-center">
//             <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
//             <h2 className="text-xl font-bold mb-2">Failed to Load</h2>
//             <p className="text-muted-foreground mb-6">{error}</p>
//             <Button onClick={fetchData}>Try Again</Button>
//           </CardContent>
//         </Card>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
//       <div className="mx-auto max-w-7xl">

//         {/* Back */}
//         <div className="mb-4">
//           <Button asChild variant="ghost" size="sm" className="text-[#9B9A94] hover:text-[#535359]">
//             <Link href="/dashboard" className="flex items-center gap-2">
//               <ArrowLeft className="h-4 w-4" />
//               Back to Dashboard
//             </Link>
//           </Button>
//         </div>

//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">Assessments</h1>
//           <p className="text-muted-foreground">
//             {user?.className} — {user?.sectionName} &nbsp;|&nbsp; {user?.academicYear}
//           </p>
//         </div>

//         {/* Stats */}
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
//           <Card className="border-2">
//             <CardContent className="p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-muted-foreground mb-1">Total Assessments</p>
//                   <p className="text-3xl font-bold text-foreground">{assessments.length}</p>
//                 </div>
//                 <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
//                   <FileText className="h-6 w-6 text-primary" />
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           <Card className="border-2">
//             <CardContent className="p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-muted-foreground mb-1">Available Now</p>
//                   <p className="text-3xl font-bold text-foreground">{availableCount}</p>
//                 </div>
//                 <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
//                   <PlayCircle className="h-6 w-6 text-blue-600" />
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           <Card className="border-2">
//             <CardContent className="p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-muted-foreground mb-1">Average Score</p>
//                   <p className="text-3xl font-bold text-foreground">
//                     {completedCount > 0 ? `${avgScore}%` : '—'}
//                   </p>
//                 </div>
//                 <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
//                   <BarChart3 className="h-6 w-6 text-green-600" />
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Filters */}
//         <div className="flex items-center gap-3 mb-6">
//           <Filter className="h-5 w-5 text-muted-foreground" />
//           <div className="flex gap-2">
//             {(['all', 'available', 'completed'] as const).map(f => (
//               <Button
//                 key={f}
//                 onClick={() => { setFilter(f); setCurrentPage(1) }}
//                 variant={filter === f ? 'default' : 'outline'}
//                 size="sm"
//                 className={cn('font-medium capitalize', filter !== f && 'bg-transparent')}
//               >
//                 {f === 'available' ? 'Pending' : f.charAt(0).toUpperCase() + f.slice(1)}
//               </Button>
//             ))}
//           </div>
//         </div>

//         {/* Cards */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
//           {paginated.map(assessment => {
//             const attempt = attemptsMap[assessment._id]
//             const status = getStatus(assessment, attempt)
//             const subject = getSubjectName(assessment.subject_id)
//             const className = typeof assessment.class_id === 'object' && assessment.class_id
//               ? assessment.class_id.class_name : ''

//             return (
//               <Card key={assessment._id} className="border-2 hover:shadow-lg transition-shadow">
//                 <CardHeader className="pb-4">
//                   <div className="flex items-start justify-between gap-4 mb-3">
//                     <CardTitle className="text-lg font-bold leading-tight flex-1">
//                       {assessment.title}
//                     </CardTitle>
//                     <StatusBadge status={status} />
//                   </div>
//                   <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
//                     <BookOpen className="h-4 w-4" />
//                     <span className="font-medium">{subject}</span>
//                     {className && <><span>•</span><span>{className}</span></>}
//                   </div>
//                 </CardHeader>

//                 <CardContent className="space-y-4">
//                   {/* Details grid */}
//                   <div className="grid grid-cols-2 gap-4 py-4 border-y">
//                     <div>
//                       <p className="text-xs text-muted-foreground mb-1">Duration</p>
//                       <div className="flex items-center gap-1.5">
//                         <Clock className="h-4 w-4 text-primary" />
//                         <span className="text-sm font-semibold">
//                           {assessment.duration_minutes ? `${assessment.duration_minutes} min` : 'No limit'}
//                         </span>
//                       </div>
//                     </div>
//                     <div>
//                       <p className="text-xs text-muted-foreground mb-1">Total Marks</p>
//                       <div className="flex items-center gap-1.5">
//                         <BarChart3 className="h-4 w-4 text-primary" />
//                         <span className="text-sm font-semibold">
//                           {assessment.total_marks ?? '—'}
//                         </span>
//                       </div>
//                     </div>
//                     <div className="col-span-2">
//                       <p className="text-xs text-muted-foreground mb-2">Question Type</p>
//                       <Badge variant="secondary" className="text-xs font-medium">
//                         {getAssessmentType(assessment.assessment_type)}
//                       </Badge>
//                     </div>
//                   </div>

//                   {/* Score if completed */}
//                   {status === 'completed' && attempt && attempt.marks_obtained !== null && (
//                     <div className="bg-muted/50 rounded-lg p-4 border">
//                       <div className="flex items-center justify-between">
//                         <div>
//                           <p className="text-xs text-muted-foreground mb-1">Your Score</p>
//                           <p className="text-2xl font-bold">
//                             {attempt.marks_obtained}/{attempt.total_marks}
//                           </p>
//                         </div>
//                         <div className="text-right">
//                           {attempt.percentage !== null && (
//                             <Badge className={cn(
//                               'font-bold text-base px-3 py-1',
//                               attempt.is_pass
//                                 ? 'bg-green-100 text-green-700 border-green-300'
//                                 : 'bg-red-100 text-red-700 border-red-300'
//                             )}>
//                               {attempt.percentage}%
//                             </Badge>
//                           )}
//                           {attempt.is_evaluated === false && (
//                             <p className="text-xs text-muted-foreground mt-1">Pending evaluation</p>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   )}

//                   {/* Availability window */}
//                   {status === 'upcoming' && assessment.available_from && (
//                     <div className="flex items-center gap-2 text-sm text-muted-foreground">
//                       <Calendar className="h-4 w-4" />
//                       <span>Opens: {assessment.available_from}</span>
//                     </div>
//                   )}
//                   {(status === 'available') && assessment.available_until && (
//                     <div className="flex items-center gap-2 text-sm text-muted-foreground">
//                       <Clock className="h-4 w-4" />
//                       <span>Closes: {assessment.available_until}</span>
//                     </div>
//                   )}

//                   {/* Max attempts note */}
//                   {assessment.max_attempts && (
//                     <p className="text-xs text-muted-foreground">
//                       Max {assessment.max_attempts} attempt{assessment.max_attempts > 1 ? 's' : ''} allowed
//                     </p>
//                   )}

//                   {/* Action button */}
//                   <ActionButton status={status} assessmentId={assessment._id} attempt={attempt} />
//                 </CardContent>
//               </Card>
//             )
//           })}
//         </div>

//         {/* Empty state */}
//         {paginated.length === 0 && (
//           <Card className="border-2 border-dashed">
//             <CardContent className="py-16 text-center">
//               <FileText className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
//               <h3 className="text-lg font-semibold mb-2">No Assessments Found</h3>
//               <p className="text-muted-foreground">
//                 {filter === 'all'
//                   ? 'No assessments have been published for your class yet.'
//                   : `No ${filter} assessments available.`}
//               </p>
//             </CardContent>
//           </Card>
//         )}

//         {/* Pagination */}
//         {totalPages > 1 && (
//           <div className="flex items-center justify-between pt-6 border-t">
//             <p className="text-sm text-muted-foreground">
//               Showing {startIndex + 1}–{Math.min(startIndex + itemsPerPage, filtered.length)} of {filtered.length}
//             </p>
//             <div className="flex items-center gap-2">
//               <Button
//                 onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
//                 disabled={currentPage === 1}
//                 variant="outline" size="sm" className="bg-transparent"
//               >
//                 <ChevronLeft className="h-4 w-4 mr-1" /> Previous
//               </Button>
//               {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
//                 <Button
//                   key={page}
//                   onClick={() => setCurrentPage(page)}
//                   variant={currentPage === page ? 'default' : 'outline'}
//                   size="sm"
//                   className={cn('w-10 h-10', currentPage !== page && 'bg-transparent')}
//                 >
//                   {page}
//                 </Button>
//               ))}
//               <Button
//                 onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
//                 disabled={currentPage === totalPages}
//                 variant="outline" size="sm" className="bg-transparent"
//               >
//                 Next <ChevronRight className="h-4 w-4 ml-1" />
//               </Button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }

// // ─── Sub-components ──────────────────────────────────────────────────────────

// function StatusBadge({ status }: { status: 'upcoming' | 'available' | 'completed' | 'closed' }) {
//   const map = {
//     upcoming: 'bg-yellow-50 text-yellow-700 border-yellow-200',
//     available: 'bg-blue-50 text-blue-700 border-blue-200',
//     completed: 'bg-green-50 text-green-700 border-green-200',
//     closed: 'bg-gray-50 text-gray-500 border-gray-200',
//   }
//   const labels = { upcoming: 'Upcoming', available: 'Available', completed: 'Completed', closed: 'Closed' }
//   return (
//     <Badge variant="outline" className={cn('font-semibold', map[status])}>
//       {labels[status]}
//     </Badge>
//   )
// }

// function ActionButton({
//   status,
//   assessmentId,
//   attempt,
// }: {
//   status: 'upcoming' | 'available' | 'completed' | 'closed'
//   assessmentId: string
//   attempt?: AssessmentAttempt
// }) {
//   if (status === 'completed' && attempt) {
//     const attemptId = attempt._id
//     return (
//       <Button asChild className="w-full font-semibold bg-muted-foreground hover:bg-muted-foreground/90">
//         <Link href={`/exams/${assessmentId}/result?attempt_id=${attemptId}`} className="flex items-center justify-center gap-2">
//           View Results
//           <FileText className="h-4 w-4" />
//         </Link>
//       </Button>
//     )
//   }
//   if (status === 'available') {
//     return (
//       <Button asChild className="w-full font-semibold bg-primary hover:bg-primary/90">
//         <Link href={`/exams/${assessmentId}`} className="flex items-center justify-center gap-2">
//           Start Assessment
//           <CheckCircle2 className="h-4 w-4" />
//         </Link>
//       </Button>
//     )
//   }
//   // upcoming or closed
//   return (
//     <Button disabled className="w-full font-semibold gap-2">
//       <Lock className="h-4 w-4" />
//       {status === 'closed' ? 'Closed' : 'Not Available Yet'}
//     </Button>
//   )
// }

