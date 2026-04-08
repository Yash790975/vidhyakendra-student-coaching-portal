'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Clock, Calendar, FileText, BookOpen, BarChart3, ChevronLeft, ChevronRight, Filter, ArrowLeft, Loader2, RefreshCcw, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/auth-context'
import { examsApi, ExamSchedule, StudentExamResult } from '@/lib/api/exams'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface ScheduleWithResult extends ExamSchedule {
  result?: StudentExamResult
  computedStatus: 'upcoming' | 'completed'
}

export default function ExamsPage() {
  const { user } = useAuth()
  const [schedules, setSchedules] = useState<ScheduleWithResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  const fetchExamSchedules = async () => {
    if (!user || !user.classId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      console.log('Fetching exam schedules for class:', user.classId)

      // Fetch schedules for student's class
      const filters: any = {
        class_id: user.classId,
      }
      if (user.sectionId) {
        filters.section_id = user.sectionId
      }

      const schedulesResponse = await examsApi.getAllSchedules(filters)
      console.log('Schedules response:', schedulesResponse)

      const schedulesData = schedulesResponse.data || schedulesResponse.result
      
      if (!schedulesResponse.success || !schedulesData) {
        setError(schedulesResponse.message || 'Failed to load exam schedules')
        setLoading(false)
        return
      }

      // Fetch student's results
      const resultsResponse = await examsApi.getResultsByStudent(user.studentId)
      console.log('Results response:', resultsResponse)

      const resultsData = resultsResponse.data || resultsResponse.result || []

      // Combine schedules with results
      const schedulesWithResults = schedulesData.map((schedule: any) => {
        const result = resultsData.find((r: any) =>
          typeof r.exam_schedule_id === 'object'
            ? r.exam_schedule_id._id === schedule._id
            : r.exam_schedule_id === schedule._id
        )

        // Compute status based on exam_date and result
        let computedStatus: 'upcoming' | 'completed' = 'upcoming'
        const examDate = new Date(schedule.exam_date)
        const now = new Date()

        if (result || examDate < now) {
          computedStatus = 'completed'
        }

        return {
          ...schedule,
          result,
          computedStatus,
        }
      })

      setSchedules(schedulesWithResults)
    } catch (err: any) {
      console.error('Error fetching exam schedules:', err)
      setError(err.message || 'An error occurred while loading exams')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExamSchedules()
  }, [user])

  const filteredExams = schedules.filter(exam => 
    filter === 'all' ? true : exam.computedStatus === filter
  )

  const upcomingCount = schedules.filter(e => e.computedStatus === 'upcoming').length
  const completedCount = schedules.filter(e => e.computedStatus === 'completed').length
  
  const avgScore = completedCount > 0 && schedules.filter(e => e.result).length > 0
    ? Math.round(schedules.filter(e => e.result && e.result.percentage).reduce((acc, e) => acc + (e.result?.percentage || 0), 0) / schedules.filter(e => e.result && e.result.percentage).length)
    : 0

  const totalPages = Math.ceil(filteredExams.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedExams = filteredExams.slice(startIndex, startIndex + itemsPerPage)

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading exams...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">Examinations</h1>
            <p className="text-muted-foreground">View and manage your academic assessments</p>
          </div>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{error}</span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={fetchExamSchedules}
                className="ml-4"
              >
                <RefreshCcw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="mx-auto max-w-7xl">
        {/* Back Button */}
        <div className="mb-4">
          {/*<Button asChild variant="ghost" size="sm" className="text-[#9B9A94] hover:text-[#535359]">*/}
          <Button asChild variant="ghost" size="sm" className="text-[#9B9A94] hover:text-[#ffffff]">
            <Link href="/dashboard" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </div>

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">Examinations</h1>
            <p className="text-muted-foreground">View and manage your academic assessments</p>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={fetchExamSchedules}
            disabled={loading}
          >
            <RefreshCcw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-2">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Total Exams</p>
                  <p className="text-3xl font-bold text-foreground">{schedules.length}</p>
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
                  <p className="text-sm font-medium text-muted-foreground mb-1">Upcoming</p>
                  <p className="text-3xl font-bold text-foreground">{upcomingCount}</p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Average Score</p>
                  <p className="text-3xl font-bold text-foreground">{avgScore}%</p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3 mb-6">
          <Filter className="h-5 w-5 text-muted-foreground" />
          <div className="flex gap-2">
            <Button
              onClick={() => {
                setFilter('all')
                setCurrentPage(1)
              }}
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
              className={cn(
                'font-medium',
                filter !== 'all' && 'bg-transparent'
              )}
            >
              All
            </Button>
            <Button
              onClick={() => {
                setFilter('upcoming')
                setCurrentPage(1)
              }}
              variant={filter === 'upcoming' ? 'default' : 'outline'}
              size="sm"
              className={cn(
                'font-medium',
                filter !== 'upcoming' && 'bg-transparent'
              )}
            >
              Upcoming
            </Button>
            <Button
              onClick={() => {
                setFilter('completed')
                setCurrentPage(1)
              }}
              variant={filter === 'completed' ? 'default' : 'outline'}
              size="sm"
              className={cn(
                'font-medium',
                filter !== 'completed' && 'bg-transparent'
              )}
            >
              Completed
            </Button>
          </div>
        </div>

        {/* Exams Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {paginatedExams.map((schedule) => {
            const examName = typeof schedule.exam_id === 'object' ? schedule.exam_id.exam_name : 'Exam'
            const subjectName = typeof schedule.subject_id === 'object' ? schedule.subject_id.subject_name : 'Subject'
            const className = typeof schedule.class_id === 'object' ? schedule.class_id.class_name : 'Class'
            
            return (
              <Card key={schedule._id} className="border-2 hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <CardTitle className="text-lg font-bold leading-tight flex-1">{examName}</CardTitle>
                    {schedule.computedStatus === 'upcoming' && (
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-semibold">
                        Upcoming
                      </Badge>
                    )}
                    {schedule.computedStatus === 'completed' && (
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-semibold">
                        Completed
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BookOpen className="h-4 w-4" />
                    <span className="font-medium">{subjectName}</span>
                    <span>•</span>
                    <span>{className}</span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Exam Details */}
                  <div className="grid grid-cols-2 gap-4 py-4 border-y">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Duration</p>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-primary" />
                        <span className="text-sm font-semibold">{schedule.duration_minutes} min</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Total Marks</p>
                      <div className="flex items-center gap-1.5">
                        <BarChart3 className="h-4 w-4 text-primary" />
                        <span className="text-sm font-semibold">{schedule.total_marks}</span>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-muted-foreground mb-1">Exam Date</p>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">
                          {new Date(schedule.exam_date).toLocaleDateString('en-IN', { 
                            day: 'numeric', 
                            month: 'long',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Score Display for Completed */}
                  {schedule.result && !schedule.result.is_absent && (
                    <div className="bg-muted/50 rounded-lg p-4 border">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Your Score</p>
                          <p className="text-2xl font-bold text-foreground">
                            {schedule.result.total_marks_obtained}/{schedule.result.total_marks}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge className={cn(
                            "font-bold text-lg px-3 py-1",
                            schedule.result.percentage! >= 70 
                              ? "bg-green-100 text-green-700 border-green-300"
                              : "bg-orange-100 text-orange-700 border-orange-300"
                          )}>
                            {schedule.result.percentage}%
                          </Badge>
                        </div>
                      </div>
                    </div>
                  )}

                  {schedule.result?.is_absent && (
                    <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                      <p className="text-sm text-red-700 font-medium">Marked as Absent</p>
                    </div>
                  )}

                  {/* Start Time */}
                  {schedule.computedStatus === 'upcoming' && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Time: {schedule.start_time} - {schedule.end_time}</span>
                    </div>
                  )}

                  {/* Action Button */}
                  <Button
                    asChild
                    className={cn(
                      "w-full font-semibold",
                      schedule.computedStatus === 'completed' 
                        ? "bg-muted-foreground hover:bg-muted-foreground/90"
                        : "bg-primary hover:bg-primary/90"
                    )}
                  >
                    <Link href={`/exams/${schedule._id}/result`} className="flex items-center justify-center gap-2">
                      {schedule.computedStatus === 'completed' ? 'View Results' : 'View Details'}
                      <FileText className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Empty State */}
        {paginatedExams.length === 0 && (
          <Card className="border-2 border-dashed">
            <CardContent className="py-16 text-center">
              <FileText className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Exams Found</h3>
              <p className="text-muted-foreground">
                {filter === 'all' ? 'No exams have been scheduled yet.' : `No ${filter} exams available.`}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-6 border-t">
            <p className="text-sm text-muted-foreground">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredExams.length)} of {filteredExams.length} exams
            </p>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                variant="outline"
                size="sm"
                className="bg-transparent"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              
              <div className="flex gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    variant={currentPage === page ? 'default' : 'outline'}
                    size="sm"
                    className={cn(
                      'w-10 h-10',
                      currentPage !== page && 'bg-transparent'
                    )}
                  >
                    {page}
                  </Button>
                ))}
              </div>

              <Button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                variant="outline"
                size="sm"
                className="bg-transparent"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}











































































// 'use client'

// import { useState } from 'react'
// import Link from 'next/link'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import { mockExams } from '@/lib/mock-data'
// import { Clock, Calendar, FileText, CheckCircle2, BookOpen, BarChart3, ChevronLeft, ChevronRight, Filter, ArrowLeft } from 'lucide-react'
// import { cn } from '@/lib/utils'

// export default function ExamsPage() {
//   const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all')
//   const [currentPage, setCurrentPage] = useState(1)
//   const itemsPerPage = 6

//   const filteredExams = mockExams.filter(exam => 
//     filter === 'all' ? true : exam.status === filter
//   )

//   const totalPages = Math.ceil(filteredExams.length / itemsPerPage)
//   const startIndex = (currentPage - 1) * itemsPerPage
//   const paginatedExams = filteredExams.slice(startIndex, startIndex + itemsPerPage)

//   const upcomingCount = mockExams.filter(e => e.status === 'upcoming').length
//   const completedCount = mockExams.filter(e => e.status === 'completed').length
//   const avgScore = completedCount > 0 
//     ? Math.round(mockExams.filter(e => e.studentAttempt).reduce((acc, e) => acc + (e.studentAttempt?.percentage || 0), 0) / completedCount)
//     : 0

//   const getExamTypeInfo = (questions: any[]) => {
//     const mcqCount = questions.filter(q => q.type === 'mcq').length
//     const shortCount = questions.filter(q => q.type === 'short').length
//     return { mcqCount, shortCount }
//   }

//   return (
//     <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
//       <div className="mx-auto max-w-7xl">
//         {/* Back Button */}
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
//           <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">Examinations</h1>
//           <p className="text-muted-foreground">View and manage your academic assessments</p>
//         </div>

//         {/* Stats Overview */}
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
//           <Card className="border-2">
//             <CardContent className="p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-muted-foreground mb-1">Total Exams</p>
//                   <p className="text-3xl font-bold text-foreground">{mockExams.length}</p>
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
//                   <p className="text-sm font-medium text-muted-foreground mb-1">Pending</p>
//                   <p className="text-3xl font-bold text-foreground">{upcomingCount}</p>
//                 </div>
//                 <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
//                   <Clock className="h-6 w-6 text-blue-600" />
//                 </div>
//               </div>
//             </CardContent>
//           </Card>

//           <Card className="border-2">
//             <CardContent className="p-6">
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-sm font-medium text-muted-foreground mb-1">Average Score</p>
//                   <p className="text-3xl font-bold text-foreground">{avgScore}%</p>
//                 </div>
//                 <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
//                   <BarChart3 className="h-6 w-6 text-green-600" />
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Filter Controls */}
//         <div className="flex items-center gap-3 mb-6">
//           <Filter className="h-5 w-5 text-muted-foreground" />
//           <div className="flex gap-2">
//             <Button
//               onClick={() => {
//                 setFilter('all')
//                 setCurrentPage(1)
//               }}
//               variant={filter === 'all' ? 'default' : 'outline'}
//               size="sm"
//               className={cn(
//                 'font-medium',
//                 filter !== 'all' && 'bg-transparent'
//               )}
//             >
//               All
//             </Button>
//             <Button
//               onClick={() => {
//                 setFilter('upcoming')
//                 setCurrentPage(1)
//               }}
//               variant={filter === 'upcoming' ? 'default' : 'outline'}
//               size="sm"
//               className={cn(
//                 'font-medium',
//                 filter !== 'upcoming' && 'bg-transparent'
//               )}
//             >
//               Upcoming
//             </Button>
//             <Button
//               onClick={() => {
//                 setFilter('completed')
//                 setCurrentPage(1)
//               }}
//               variant={filter === 'completed' ? 'default' : 'outline'}
//               size="sm"
//               className={cn(
//                 'font-medium',
//                 filter !== 'completed' && 'bg-transparent'
//               )}
//             >
//               Completed
//             </Button>
//           </div>
//         </div>

//         {/* Exams Grid */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
//           {paginatedExams.map((exam) => {
//             const { mcqCount, shortCount } = getExamTypeInfo(exam.questions)
            
//             return (
//               <Card key={exam.id} className="border-2 hover:shadow-lg transition-shadow">
//                 <CardHeader className="pb-4">
//                   <div className="flex items-start justify-between gap-4 mb-3">
//                     <CardTitle className="text-lg font-bold leading-tight flex-1">{exam.title}</CardTitle>
//                     {exam.status === 'upcoming' && (
//                       <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-semibold">
//                         Upcoming
//                       </Badge>
//                     )}
//                     {exam.status === 'completed' && (
//                       <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-semibold">
//                         Completed
//                       </Badge>
//                     )}
//                   </div>
//                   <div className="flex items-center gap-2 text-sm text-muted-foreground">
//                     <BookOpen className="h-4 w-4" />
//                     <span className="font-medium">{exam.subject}</span>
//                     <span>•</span>
//                     <span>Class {exam.class}</span>
//                   </div>
//                 </CardHeader>

//                 <CardContent className="space-y-4">
//                   {/* Exam Details */}
//                   <div className="grid grid-cols-2 gap-4 py-4 border-y">
//                     <div>
//                       <p className="text-xs text-muted-foreground mb-1">Duration</p>
//                       <div className="flex items-center gap-1.5">
//                         <Clock className="h-4 w-4 text-primary" />
//                         <span className="text-sm font-semibold">{exam.duration} min</span>
//                       </div>
//                     </div>
//                     <div>
//                       <p className="text-xs text-muted-foreground mb-1">Total Marks</p>
//                       <div className="flex items-center gap-1.5">
//                         <BarChart3 className="h-4 w-4 text-primary" />
//                         <span className="text-sm font-semibold">{exam.totalMarks}</span>
//                       </div>
//                     </div>
//                     <div className="col-span-2">
//                       <p className="text-xs text-muted-foreground mb-2">Question Types</p>
//                       <div className="flex gap-2">
//                         {mcqCount > 0 && (
//                           <Badge variant="secondary" className="text-xs font-medium">
//                             {mcqCount} MCQ
//                           </Badge>
//                         )}
//                         {shortCount > 0 && (
//                           <Badge variant="secondary" className="text-xs font-medium">
//                             {shortCount} Short Answer
//                           </Badge>
//                         )}
//                       </div>
//                     </div>
//                   </div>

//                   {/* Score Display for Completed */}
//                   {exam.studentAttempt && (
//                     <div className="bg-muted/50 rounded-lg p-4 border">
//                       <div className="flex items-center justify-between">
//                         <div>
//                           <p className="text-xs text-muted-foreground mb-1">Your Score</p>
//                           <p className="text-2xl font-bold text-foreground">
//                             {exam.studentAttempt.score}/{exam.totalMarks}
//                           </p>
//                         </div>
//                         <div className="text-right">
//                           <Badge className={cn(
//                             "font-bold text-lg px-3 py-1",
//                             exam.studentAttempt.percentage! >= 70 
//                               ? "bg-green-100 text-green-700 border-green-300"
//                               : "bg-orange-100 text-orange-700 border-orange-300"
//                           )}>
//                             {exam.studentAttempt.percentage}%
//                           </Badge>
//                         </div>
//                       </div>
//                     </div>
//                   )}

//                   {/* Start Time */}
//                   {exam.startTime && exam.status === 'upcoming' && (
//                     <div className="flex items-center gap-2 text-sm text-muted-foreground">
//                       <Calendar className="h-4 w-4" />
//                       <span>Scheduled: {exam.startTime}</span>
//                     </div>
//                   )}

//                   {/* Action Button */}
//                   <Button
//                     asChild
//                     className={cn(
//                       "w-full font-semibold",
//                       exam.status === 'upcoming' 
//                         ? "bg-primary hover:bg-primary/90"
//                         : "bg-muted-foreground hover:bg-muted-foreground/90"
//                     )}
//                   >
//                     {exam.status === 'upcoming' ? (
//                       <Link href={`/exams/${exam.id}`} className="flex items-center justify-center gap-2">
//                         Start Exam
//                         <CheckCircle2 className="h-4 w-4" />
//                       </Link>
//                     ) : (
//                       <Link href={`/exams/${exam.id}/result`} className="flex items-center justify-center gap-2">
//                         View Results
//                         <FileText className="h-4 w-4" />
//                       </Link>
//                     )}
//                   </Button>
//                 </CardContent>
//               </Card>
//             )
//           })}
//         </div>

//         {/* Empty State */}
//         {paginatedExams.length === 0 && (
//           <Card className="border-2 border-dashed">
//             <CardContent className="py-16 text-center">
//               <FileText className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
//               <h3 className="text-lg font-semibold mb-2">No Exams Found</h3>
//               <p className="text-muted-foreground">
//                 {filter === 'all' ? 'No exams have been scheduled yet.' : `No ${filter} exams available.`}
//               </p>
//             </CardContent>
//           </Card>
//         )}

//         {/* Pagination */}
//         {totalPages > 1 && (
//           <div className="flex items-center justify-between pt-6 border-t">
//             <p className="text-sm text-muted-foreground">
//               Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredExams.length)} of {filteredExams.length} exams
//             </p>
//             <div className="flex items-center gap-2">
//               <Button
//                 onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
//                 disabled={currentPage === 1}
//                 variant="outline"
//                 size="sm"
//                 className="bg-transparent"
//               >
//                 <ChevronLeft className="h-4 w-4 mr-1" />
//                 Previous
//               </Button>
              
//               <div className="flex gap-1">
//                 {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
//                   <Button
//                     key={page}
//                     onClick={() => setCurrentPage(page)}
//                     variant={currentPage === page ? 'default' : 'outline'}
//                     size="sm"
//                     className={cn(
//                       'w-10 h-10',
//                       currentPage !== page && 'bg-transparent'
//                     )}
//                   >
//                     {page}
//                   </Button>
//                 ))}
//               </div>

//               <Button
//                 onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
//                 disabled={currentPage === totalPages}
//                 variant="outline"
//                 size="sm"
//                 className="bg-transparent"
//               >
//                 Next
//                 <ChevronRight className="h-4 w-4 ml-1" />
//               </Button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }
 