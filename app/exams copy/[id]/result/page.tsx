'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Trophy, Clock, Award, FileText, ArrowLeft, Download, AlertTriangle, Loader2, RefreshCcw, Calendar, BookOpen, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/auth-context'
import { examsApi, ExamSchedule, StudentExamResult } from '@/lib/api/exams'

export default function ExamResultPage() {
  const params = useParams()
  const { user } = useAuth()
  
  const [schedule, setSchedule] = useState<ExamSchedule | null>(null)
  const [result, setResult] = useState<StudentExamResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchExamDetails = async () => {
    if (!params.id || typeof params.id !== 'string' || !user) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      console.log('Fetching exam schedule:', params.id)

      // Fetch schedule details
      const scheduleResponse = await examsApi.getScheduleById(params.id)
      console.log('Schedule response:', scheduleResponse)

      const scheduleData = scheduleResponse.data || scheduleResponse.result

      if (!scheduleResponse.success || !scheduleData) {
        setError('Exam not found')
        setLoading(false)
        return
      }

      setSchedule(scheduleData)

      // Fetch student's result for this schedule
      const resultsResponse = await examsApi.getAllResults({
        exam_schedule_id: params.id,
        student_id: user.studentId,
      })

      console.log('Result response:', resultsResponse)

      const resultsData = resultsResponse.data || resultsResponse.result

      if (resultsResponse.success && resultsData && resultsData.length > 0) {
        setResult(resultsData[0])
      }
    } catch (err: any) {
      console.error('Error fetching exam details:', err)
      setError(err.message || 'Failed to load exam details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchExamDetails()
  }, [params.id, user])

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading exam details...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error || !schedule) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-2">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Exam Not Found</h2>
            <p className="text-muted-foreground mb-6">{error || "This exam does not exist or has been removed."}</p>
            <div className="flex gap-2">
              <Button asChild className="flex-1">
                <Link href="/exams">Back to Exams</Link>
              </Button>
              <Button variant="outline" onClick={fetchExamDetails}>
                <RefreshCcw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const examName = typeof schedule.exam_id === 'object' ? schedule.exam_id.exam_name : 'Exam'
  const subjectName = typeof schedule.subject_id === 'object' ? schedule.subject_id.subject_name : 'Subject'
  const className = typeof schedule.class_id === 'object' ? schedule.class_id.class_name : 'Class'
  const invigilatorName = schedule.invigilator_id && typeof schedule.invigilator_id === 'object' ? schedule.invigilator_id.full_name : null

  // If no result yet (upcoming exam or not attempted)
  if (!result) {
    return (
      <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="mx-auto max-w-6xl">
          {/* Header */}
          <div className="mb-8">
            <Link href="/exams">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Exams
              </Button>
            </Link>

            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Exam Details</h1>
            <p className="text-muted-foreground">{examName}</p>
          </div>

          {/* Exam Info Card */}
          <Card className="border-2 mb-6">
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl mb-2">{examName}</CardTitle>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4" />
                      <span>{subjectName}</span>
                    </div>
                    <span>•</span>
                    <span>{className}</span>
                  </div>
                </div>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  Upcoming
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Exam Date</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="font-medium">
                    {new Date(schedule.exam_date).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Time</p>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  <span className="font-medium">{schedule.start_time} - {schedule.end_time}</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Duration</p>
                <span className="font-medium">{schedule.duration_minutes} minutes</span>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Marks</p>
                <span className="font-medium">{schedule.total_marks}</span>
              </div>
              {schedule.room_number && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Room</p>
                  <span className="font-medium">{schedule.room_number}</span>
                </div>
              )}
              {invigilatorName && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Invigilator</p>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    <span className="font-medium">{invigilatorName}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Not Attempted Card */}
          <Card className="border-2 border-dashed border-muted">
            <CardContent className="py-16 text-center">
              <FileText className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Result Not Available</h3>
              <p className="text-muted-foreground mb-6">
                You haven't attempted this exam yet or results are pending.
              </p>
              <Button asChild>
                <Link href="/exams">Back to Exams</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // If student was absent
  if (result.is_absent) {
    return (
      <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <Link href="/exams">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Exams
              </Button>
            </Link>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Exam Result</h1>
            <p className="text-muted-foreground">{examName}</p>
          </div>

          <Card className="border-4 border-red-200 bg-red-50/50">
            <CardContent className="p-8 sm:p-12 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-background border-4 border-red-500 mb-6">
                <AlertTriangle className="h-10 w-10 text-red-600" />
              </div>
              
              <h2 className="text-2xl sm:text-3xl font-bold mb-2 text-red-900">Marked as Absent</h2>
              <p className="text-red-700 mb-6">You were marked absent for this examination.</p>

              {result.remarks && (
                <div className="bg-white border border-red-200 rounded-lg p-4 mb-6 max-w-md mx-auto">
                  <p className="text-sm font-semibold text-red-900 mb-1">Remarks:</p>
                  <p className="text-sm text-red-700">{result.remarks}</p>
                </div>
              )}

              <Button asChild>
                <Link href="/exams">Back to Exams</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Has result - show full result page
  const passed = result.is_pass !== false && (result.percentage || 0) >= ((schedule.pass_marks / schedule.total_marks) * 100)

  return (
    <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <Link href="/exams">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Exams
            </Button>
          </Link>

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold mb-2">Exam Results</h1>
              <p className="text-muted-foreground">{examName}</p>
            </div>
            <Button variant="outline" className="gap-2 bg-transparent">
              <Download className="h-4 w-4" />
              Download Report
            </Button>
          </div>
        </div>

        {/* Result Overview */}
        <Card className={cn(
          "border-4 mb-8",
          passed ? "border-green-200 bg-green-50/50" : "border-orange-200 bg-orange-50/50"
        )}>
          <CardContent className="p-8 sm:p-12 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-background border-4 mb-6" 
                 style={{ borderColor: passed ? 'rgb(34 197 94)' : 'rgb(249 115 22)' }}>
              {passed ? (
                <Trophy className="h-10 w-10 text-green-600" />
              ) : (
                <Award className="h-10 w-10 text-orange-600" />
              )}
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
              {passed ? 'Congratulations!' : 'Keep Trying!'}
            </h2>
            <p className="text-muted-foreground mb-8">
              {passed 
                ? 'You have successfully passed this examination.' 
                : 'Keep practicing to improve your score.'}
            </p>

            <div className="inline-block">
              <div className="flex items-baseline gap-2 mb-2">
                <span className={cn(
                  "text-6xl sm:text-7xl font-bold",
                  passed ? "text-green-600" : "text-orange-600"
                )}>
                  {result.total_marks_obtained || 0}
                </span>
                <span className="text-3xl text-muted-foreground">/ {result.total_marks}</span>
              </div>
              <Badge 
                variant="outline"
                className={cn(
                  "text-xl px-4 py-1 font-bold",
                  passed 
                    ? "bg-green-100 text-green-700 border-green-300" 
                    : "bg-orange-100 text-orange-700 border-orange-300"
                )}
              >
                {result.percentage}%
              </Badge>
              {result.grade && (
                <div className="mt-3">
                  <Badge variant="outline" className="text-lg px-4 py-2 font-bold">
                    Grade: {result.grade}
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {result.percentage !== undefined && (
            <Card className="border-2">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">Percentage</p>
                </div>
                <p className="text-3xl font-bold">{result.percentage}%</p>
              </CardContent>
            </Card>
          )}

          {result.theory_marks_obtained !== undefined && (
            <Card className="border-2">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">Theory Marks</p>
                </div>
                <p className="text-3xl font-bold">{result.theory_marks_obtained}/{schedule.theory_marks || schedule.total_marks}</p>
              </CardContent>
            </Card>
          )}

          {result.practical_marks_obtained !== undefined && (
            <Card className="border-2">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-green-600" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">Practical Marks</p>
                </div>
                <p className="text-3xl font-bold">{result.practical_marks_obtained}/{schedule.practical_marks || 0}</p>
              </CardContent>
            </Card>
          )}

          {result.rank !== undefined && (
            <Card className="border-2">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-10 w-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                    <Trophy className="h-5 w-5 text-yellow-600" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">Rank</p>
                </div>
                <p className="text-3xl font-bold">#{result.rank}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Additional Details */}
        <Card className="border-2">
          <CardHeader className="border-b">
            <CardTitle className="text-2xl">Exam Information</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">Subject</p>
                <p className="text-lg font-medium">{subjectName}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">Class</p>
                <p className="text-lg font-medium">{className}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">Exam Date</p>
                <p className="text-lg font-medium">
                  {new Date(schedule.exam_date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">Pass Marks</p>
                <p className="text-lg font-medium">{schedule.pass_marks}/{schedule.total_marks}</p>
              </div>
              {result.evaluated_by && typeof result.evaluated_by === 'object' && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-2">Evaluated By</p>
                  <p className="text-lg font-medium">{result.evaluated_by.full_name}</p>
                </div>
              )}
              {result.remarks && (
                <div className="sm:col-span-2">
                  <p className="text-sm font-semibold text-muted-foreground mb-2">Remarks</p>
                  <p className="text-base text-foreground bg-muted/50 p-4 rounded-lg">{result.remarks}</p>
                </div>
              )}
            </div> 
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <Button asChild variant="outline" className="flex-1 bg-transparent">
            <Link href="/exams">View All Exams</Link>
          </Button> 
          <Button asChild className="flex-1">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}












































































// 'use client'

// import Link from 'next/link'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import { mockExams } from '@/lib/mock-data'
// import { Trophy, CheckCircle, XCircle, Clock, Award, FileText, TrendingUp, ArrowLeft, Download, AlertTriangle } from 'lucide-react'
// import { cn } from '@/lib/utils'

// export default function ExamResultPage({ params }: { params: { id: string } }) {
//   const exam = mockExams.find(e => e.id === params.id)

//   if (!exam || !exam.studentAttempt) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center p-4">
//         <Card className="max-w-md w-full border-2">
//           <CardContent className="p-8 text-center">
//             <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
//             <h2 className="text-2xl font-bold mb-2">Result Not Available</h2>
//             <p className="text-muted-foreground mb-6">You haven't attempted this exam yet.</p>
//             <Button asChild>
//               <Link href="/exams">Back to Exams</Link>
//             </Button>
//           </CardContent>
//         </Card>
//       </div>
//     )
//   }

//   const { studentAttempt } = exam
//   const passed = studentAttempt.percentage! >= (exam.passingMarks / exam.totalMarks * 100)
//   const correctCount = studentAttempt.answers.filter((a, idx) => {
//     const question = exam.questions[idx]
//     return a.answer === question.correctAnswer
//   }).length
//   const incorrectCount = exam.questions.length - correctCount

//   return (
//     <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
//       <div className="mx-auto max-w-6xl">
//         {/* Header */}
//         <div className="mb-8">
//           <Link href="/exams">
//             <Button variant="ghost" size="sm" className="mb-4">
//               <ArrowLeft className="h-4 w-4 mr-2" />
//               Back to Exams
//             </Button>
//           </Link>

//           <div className="flex items-center justify-between gap-4 flex-wrap">
//             <div>
//               <h1 className="text-3xl sm:text-4xl font-bold mb-2">Exam Results</h1>
//               <p className="text-muted-foreground">{exam.title}</p>
//             </div>
//             <Button variant="outline" className="gap-2 bg-transparent">
//               <Download className="h-4 w-4" />
//               Download Report
//             </Button>
//           </div>
//         </div>

//         {/* Result Overview */}
//         <Card className={cn(
//           "border-4 mb-8",
//           passed ? "border-green-200 bg-green-50/50" : "border-orange-200 bg-orange-50/50"
//         )}>
//           <CardContent className="p-8 sm:p-12 text-center">
//             <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-background border-4 mb-6" 
//                  style={{ borderColor: passed ? 'rgb(34 197 94)' : 'rgb(249 115 22)' }}>
//               {passed ? (
//                 <Trophy className="h-10 w-10 text-green-600" />
//               ) : (
//                 <Award className="h-10 w-10 text-orange-600" />
//               )}
//             </div>
            
//             <h2 className="text-2xl sm:text-3xl font-bold mb-2">
//               {passed ? 'Well Done!' : 'Good Effort!'}
//             </h2>
//             <p className="text-muted-foreground mb-8">
//               {passed 
//                 ? 'You have successfully passed this examination.' 
//                 : 'Keep practicing to improve your score.'}
//             </p>

//             <div className="inline-block">
//               <div className="flex items-baseline gap-2 mb-2">
//                 <span className={cn(
//                   "text-6xl sm:text-7xl font-bold",
//                   passed ? "text-green-600" : "text-orange-600"
//                 )}>
//                   {studentAttempt.score}
//                 </span>
//                 <span className="text-3xl text-muted-foreground">/ {exam.totalMarks}</span>
//               </div>
//               <Badge 
//                 variant="outline"
//                 className={cn(
//                   "text-xl px-4 py-1 font-bold",
//                   passed 
//                     ? "bg-green-100 text-green-700 border-green-300" 
//                     : "bg-orange-100 text-orange-700 border-orange-300"
//                 )}
//               >
//                 {studentAttempt.percentage}%
//               </Badge>
//             </div>
//           </CardContent>
//         </Card>

//         {/* Performance Metrics */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
//           <Card className="border-2">
//             <CardContent className="p-6">
//               <div className="flex items-center gap-3 mb-3">
//                 <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
//                   <TrendingUp className="h-5 w-5 text-primary" />
//                 </div>
//                 <p className="text-sm font-medium text-muted-foreground">Score Percentage</p>
//               </div>
//               <p className="text-3xl font-bold">{studentAttempt.percentage}%</p>
//             </CardContent>
//           </Card>

//           <Card className="border-2">
//             <CardContent className="p-6">
//               <div className="flex items-center gap-3 mb-3">
//                 <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
//                   <Clock className="h-5 w-5 text-blue-600" />
//                 </div>
//                 <p className="text-sm font-medium text-muted-foreground">Time Taken</p>
//               </div>
//               <p className="text-3xl font-bold">{studentAttempt.timeTaken} min</p>
//             </CardContent>
//           </Card>

//           <Card className="border-2">
//             <CardContent className="p-6">
//               <div className="flex items-center gap-3 mb-3">
//                 <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
//                   <CheckCircle className="h-5 w-5 text-green-600" />
//                 </div>
//                 <p className="text-sm font-medium text-muted-foreground">Correct Answers</p>
//               </div>
//               <p className="text-3xl font-bold text-green-600">{correctCount}</p>
//             </CardContent>
//           </Card>

//           <Card className="border-2">
//             <CardContent className="p-6">
//               <div className="flex items-center gap-3 mb-3">
//                 <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center">
//                   <XCircle className="h-5 w-5 text-red-600" />
//                 </div>
//                 <p className="text-sm font-medium text-muted-foreground">Incorrect Answers</p>
//               </div>
//               <p className="text-3xl font-bold text-red-600">{incorrectCount}</p>
//             </CardContent>
//           </Card>
//         </div>

//         {/* Detailed Review */}
//         <Card className="border-2">
//           <CardHeader className="border-b">
//             <CardTitle className="text-2xl">Answer Review</CardTitle>
//             <p className="text-muted-foreground">Review your answers and see correct solutions</p>
//           </CardHeader>
//           <CardContent className="p-0">
//             <div className="divide-y">
//               {exam.questions.map((question, index) => {
//                 const studentAnswer = studentAttempt.answers.find(a => a.questionId === question.id)
//                 const isCorrect = studentAnswer?.answer === question.correctAnswer

//                 return (
//                   <div key={question.id} className="p-6">
//                     {/* Question Header */}
//                     <div className="flex items-start gap-4 mb-4">
//                       <div className={cn(
//                         "h-10 w-10 rounded-lg flex items-center justify-center font-bold flex-shrink-0",
//                         isCorrect ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
//                       )}>
//                         {index + 1}
//                       </div>
//                       <div className="flex-1">
//                         <div className="flex items-center gap-2 mb-2">
//                           <Badge variant={question.type === 'mcq' ? 'default' : 'secondary'} className="font-semibold">
//                             {question.type === 'mcq' ? 'MCQ' : 'Short Answer'}
//                           </Badge>
//                           {isCorrect ? (
//                             <Badge className="bg-green-100 text-green-700 border-green-300 gap-1">
//                               <CheckCircle className="h-3 w-3" />
//                               Correct (+{question.marks} marks)
//                             </Badge>
//                           ) : (
//                             <Badge className="bg-red-100 text-red-700 border-red-300 gap-1">
//                               <XCircle className="h-3 w-3" />
//                               Incorrect (0 marks)
//                             </Badge>
//                           )}
//                         </div>
//                         <p className="font-medium text-lg mb-4">{question.question}</p>

//                         {/* MCQ Options */}
//                         {question.type === 'mcq' && question.options && (
//                           <div className="space-y-2">
//                             {question.options.map((option, i) => {
//                               const isStudentAnswer = studentAnswer?.answer === i
//                               const isCorrectAnswer = question.correctAnswer === i

//                               return (
//                                 <div
//                                   key={i}
//                                   className={cn(
//                                     "p-3 rounded-lg border-2",
//                                     isCorrectAnswer && "border-green-500 bg-green-50",
//                                     isStudentAnswer && !isCorrectAnswer && "border-red-500 bg-red-50",
//                                     !isCorrectAnswer && !isStudentAnswer && "border-border bg-muted/30"
//                                   )}
//                                 >
//                                   <div className="flex items-center gap-3">
//                                     <div className={cn(
//                                       "h-6 w-6 rounded-full border-2 flex items-center justify-center flex-shrink-0",
//                                       isCorrectAnswer && "border-green-600 bg-green-600",
//                                       isStudentAnswer && !isCorrectAnswer && "border-red-600 bg-red-600",
//                                       !isCorrectAnswer && !isStudentAnswer && "border-border"
//                                     )}>
//                                       {isCorrectAnswer && <CheckCircle className="h-4 w-4 text-white" />}
//                                       {isStudentAnswer && !isCorrectAnswer && <XCircle className="h-4 w-4 text-white" />}
//                                     </div>
//                                     <span className={cn(
//                                       "flex-1",
//                                       (isCorrectAnswer || isStudentAnswer) && "font-semibold"
//                                     )}>
//                                       {String.fromCharCode(65 + i)}. {option}
//                                     </span>
//                                     {isStudentAnswer && (
//                                       <Badge variant="outline" className="text-xs">Your Answer</Badge>
//                                     )}
//                                     {isCorrectAnswer && (
//                                       <Badge className="bg-green-100 text-green-700 text-xs">Correct Answer</Badge>
//                                     )}
//                                   </div>
//                                 </div>
//                               )
//                             })}
//                           </div>
//                         )}

//                         {/* Short Answer */}
//                         {question.type === 'short' && (
//                           <div className="space-y-3">
//                             <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
//                               <p className="text-sm font-semibold text-blue-900 mb-2">Your Answer:</p>
//                               <p className="text-blue-800">{String(studentAnswer?.answer || 'Not answered')}</p>
//                             </div>
//                             <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
//                               <p className="text-sm font-semibold text-green-900 mb-2">Expected Answer:</p>
//                               <p className="text-green-800">{String(question.correctAnswer)}</p>
//                             </div>
//                           </div>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 )
//               })}
//             </div>
//           </CardContent>
//         </Card>

//         {/* Actions */}
//         <div className="mt-8 flex flex-col sm:flex-row gap-4">
//           <Button asChild variant="outline" className="flex-1 bg-transparent">
//             <Link href="/exams">View All Exams</Link>
//           </Button>
//           <Button asChild className="flex-1">
//             <Link href="/dashboard">Back to Dashboard</Link>
//           </Button>
//         </div>
//       </div>
//     </div>
//   )
// }
