'use client'

import { use, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  assessmentsApi,
  Assessment,
  AssessmentAttempt,
  AssessmentAnswer,
  AssessmentQuestion,
} from '@/lib/api/assessments'
import { useAuth } from '@/lib/auth-context'
import {
  Trophy, CheckCircle, XCircle, Clock, Award, TrendingUp,
  ArrowLeft, AlertTriangle, Loader2, MinusCircle, BookOpen,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── helpers ────────────────────────────────────────────────────────────────

function getQuestionFromAnswer(ans: AssessmentAnswer): AssessmentQuestion | null {
  if (typeof ans.question_id === 'string') return null
  return ans.question_id as unknown as AssessmentQuestion
}

function formatSeconds(sec: number | null): string {
  if (sec === null) return '—'
  const m = Math.floor(sec / 60)
  const s = sec % 60
  if (m > 0) return `${m} min ${s}s`
  return `${s}s`
}

// ─── component ──────────────────────────────────────────────────────────────

export default function ExamResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const searchParams = useSearchParams()
  const attemptId = searchParams.get('attempt_id')
  const { user } = useAuth()

  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [attempt, setAttempt] = useState<AssessmentAttempt | null>(null)
  const [answers, setAnswers] = useState<AssessmentAnswer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    loadResult()
  }, [user, id, attemptId])

  const loadResult = async () => {
    setLoading(true)
    setError(null)
    try {
      // Assessment details
      const aRes = await assessmentsApi.getAssessmentById(id)
      if (!aRes.success || !aRes.data) {
        setError('Assessment not found.')
        return
      }
      setAssessment(aRes.data)

      // Resolve attempt ID
      let resolvedAttemptId = attemptId
      if (!resolvedAttemptId && user) {
        const attRes = await assessmentsApi.getAttemptsByStudent(user.studentId, { assessment_id: id })
        if (attRes.success && attRes.data) {
          const done = attRes.data
            .filter(a => a.status === 'submitted' || a.status === 'auto_submitted')
            .sort((a, b) => b.attempt_number - a.attempt_number)[0]
          resolvedAttemptId = done?._id ?? null
        }
      }

      if (!resolvedAttemptId) {
        setError("You haven't attempted this assessment yet.")
        return
      }

      // Attempt + answers
      const [attRes, ansRes] = await Promise.all([
        assessmentsApi.getAttemptById(resolvedAttemptId),
        assessmentsApi.getAnswersByAttempt(resolvedAttemptId),
      ])

      if (!attRes.success || !attRes.data) {
        setError('Attempt not found.')
        return
      }
      setAttempt(attRes.data)
      setAnswers(ansRes.data ?? [])
    } catch {
      setError('Failed to load results. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ─── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground font-medium">Loading results…</p>
        </div>
      </div>
    )
  }

  // ─── Error ────────────────────────────────────────────────────────────────
  if (error || !assessment || !attempt) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-2">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">
              {error ? 'Error' : 'Result Not Available'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {error ?? "You haven't attempted this assessment yet."}
            </p>
            <Button asChild><Link href="/exams">Back to Assessments</Link></Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Derived values ───────────────────────────────────────────────────────
  const isPending = attempt.is_evaluated === false
  const passed = attempt.is_pass
  const marksObtained = attempt.marks_obtained ?? 0
  const totalMarks = attempt.total_marks ?? 0
  const percentage = attempt.percentage ?? 0

  const correctCount = answers.filter(a => a.is_correct === true).length
  const incorrectCount = answers.filter(a => a.is_correct === false).length
  const skippedCount = answers.filter(a => a.is_skipped === true).length
  const pendingEvalCount = answers.filter(a => a.is_correct === null && !a.is_skipped).length

  const showAnswerKey = typeof assessment.show_answer_key === 'boolean'
    ? assessment.show_answer_key
    : true

  const getAssessmentTitle = (): string => {
    if (typeof attempt.assessment_id === 'object' && attempt.assessment_id) {
      return attempt.assessment_id.title
    }
    return assessment.title
  }

  return (
    <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <Button asChild variant="ghost" size="sm" className="mb-4 text-[#9B9A94] hover:text-[#535359]">
            <Link href="/exams" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" /> Back to Assessments
            </Link>
          </Button>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold mb-2">Assessment Results</h1>
              <p className="text-muted-foreground flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                {getAssessmentTitle()}
              </p>
            </div>
            <Badge variant="outline" className="text-sm px-3 py-1.5">
              Attempt #{attempt.attempt_number}
            </Badge>
          </div>
        </div>

        {/* Pending evaluation banner */}
        {isPending && (
          <div className="mb-6 p-4 bg-amber-50 border-2 border-amber-200 rounded-xl flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-800">Evaluation Pending</p>
              <p className="text-sm text-amber-700 mt-0.5">
                Your short answer responses are being reviewed by the teacher. Final marks will be updated shortly.
              </p>
            </div>
          </div>
        )}

        {/* Score hero */}
        <Card className={cn(
          'border-4 mb-8',
          isPending
            ? 'border-amber-200 bg-amber-50/30'
            : passed
            ? 'border-green-200 bg-green-50/30'
            : passed === false
            ? 'border-red-200 bg-red-50/30'
            : 'border-border'
        )}>
          <CardContent className="p-8 sm:p-12 text-center">
            <div className={cn(
              'inline-flex items-center justify-center w-20 h-20 rounded-full bg-background border-4 mb-6',
              isPending ? 'border-amber-400' : passed ? 'border-green-500' : 'border-red-400'
            )}>
              {isPending
                ? <Clock className="h-10 w-10 text-amber-600" />
                : passed
                ? <Trophy className="h-10 w-10 text-green-600" />
                : <Award className="h-10 w-10 text-red-600" />}
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
              {isPending ? 'Submitted!' : passed ? 'Well Done!' : 'Keep Practising!'}
            </h2>
            <p className="text-muted-foreground mb-8">
              {isPending
                ? 'Your answers have been submitted. Waiting for teacher evaluation.'
                : passed
                ? 'You have successfully passed this assessment.'
                : 'Review the answers below and try to improve next time.'}
            </p>

            <div className="inline-block">
              <div className="flex items-baseline gap-2 mb-3">
                <span className={cn(
                  'text-6xl sm:text-7xl font-bold',
                  isPending ? 'text-amber-600' : passed ? 'text-green-600' : 'text-red-600'
                )}>
                  {marksObtained}
                </span>
                <span className="text-3xl text-muted-foreground">/ {totalMarks}</span>
              </div>
              {!isPending && (
                <Badge variant="outline" className={cn(
                  'text-xl px-4 py-1 font-bold',
                  passed
                    ? 'bg-green-100 text-green-700 border-green-300'
                    : 'bg-red-100 text-red-700 border-red-300'
                )}>
                  {percentage}%
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MetricCard
            icon={<TrendingUp className="h-5 w-5 text-primary" />}
            iconBg="bg-primary/10"
            label="Percentage"
            value={isPending ? '—' : `${percentage}%`}
          />
          <MetricCard
            icon={<Clock className="h-5 w-5 text-blue-600" />}
            iconBg="bg-blue-500/10"
            label="Time Taken"
            value={formatSeconds(attempt.time_taken_seconds)}
          />
          <MetricCard
            icon={<CheckCircle className="h-5 w-5 text-green-600" />}
            iconBg="bg-green-500/10"
            label="Correct"
            value={String(correctCount)}
            valueClass="text-green-600"
          />
          <MetricCard
            icon={<XCircle className="h-5 w-5 text-red-600" />}
            iconBg="bg-red-500/10"
            label="Incorrect"
            value={String(incorrectCount)}
            valueClass="text-red-600"
          />
        </div>

        {skippedCount > 0 || pendingEvalCount > 0 ? (
          <div className="flex gap-4 mb-8 flex-wrap">
            {skippedCount > 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-4 py-2 rounded-lg border">
                <MinusCircle className="h-4 w-4" />
                <span>{skippedCount} skipped</span>
              </div>
            )}
            {pendingEvalCount > 0 && (
              <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 px-4 py-2 rounded-lg border border-amber-200">
                <Clock className="h-4 w-4" />
                <span>{pendingEvalCount} pending teacher evaluation</span>
              </div>
            )}
          </div>
        ) : null}

        {/* Answer review */}
        {showAnswerKey && answers.length > 0 && (
          <Card className="border-2">
            <CardHeader className="border-b">
              <CardTitle className="text-2xl">Answer Review</CardTitle>
              <p className="text-muted-foreground">Review your answers and see the correct solutions</p>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {answers.map((ans, index) => {
                  const question = getQuestionFromAnswer(ans)
                  if (!question) return null

                  const isCorrect = ans.is_correct
                  const isPendingQ = isCorrect === null && !ans.is_skipped

                  return (
                    <div key={ans._id} className="p-6">
                      <div className="flex items-start gap-4">
                        {/* Number */}
                        <div className={cn(
                          'h-10 w-10 rounded-lg flex items-center justify-center font-bold flex-shrink-0 text-sm',
                          isCorrect === true ? 'bg-green-100 text-green-700' :
                          isCorrect === false ? 'bg-red-100 text-red-700' :
                          'bg-amber-100 text-amber-700'
                        )}>
                          {index + 1}
                        </div>

                        <div className="flex-1 min-w-0">
                          {/* Badges */}
                          <div className="flex items-center gap-2 mb-3 flex-wrap">
                            <Badge variant={question.question_type === 'mcq' ? 'default' : 'secondary'}>
                              {question.question_type === 'mcq' ? 'MCQ' : 'Short Answer'}
                            </Badge>
                            {ans.is_skipped ? (
                              <Badge className="bg-gray-100 text-gray-600 border-gray-200 gap-1">
                                <MinusCircle className="h-3 w-3" /> Skipped
                              </Badge>
                            ) : isCorrect === true ? (
                              <Badge className="bg-green-100 text-green-700 border-green-300 gap-1">
                                <CheckCircle className="h-3 w-3" /> Correct (+{ans.marks_awarded ?? question.marks} marks)
                              </Badge>
                            ) : isCorrect === false ? (
                              <Badge className="bg-red-100 text-red-700 border-red-300 gap-1">
                                <XCircle className="h-3 w-3" /> Incorrect (0 marks)
                              </Badge>
                            ) : (
                              <Badge className="bg-amber-100 text-amber-700 border-amber-300 gap-1">
                                <Clock className="h-3 w-3" /> Awaiting evaluation
                              </Badge>
                            )}
                            {isPendingQ && ans.teacher_marks !== null && (
                              <Badge className="bg-blue-100 text-blue-700 border-blue-300">
                                Teacher marks: {ans.teacher_marks}/{question.marks}
                              </Badge>
                            )}
                          </div>

                          {/* Question text */}
                          <p className="font-medium text-base mb-4">{question.question_text}</p>

                          {/* MCQ review */}
                          {question.question_type === 'mcq' && question.options && (
                            <div className="space-y-2">
                              {question.options.map(opt => {
                                const studentSelected = ans.selected_options?.includes(opt.option_id) ?? false
                                const isCorrectOpt = question.correct_options?.includes(opt.option_id) ?? false
                                return (
                                  <div
                                    key={opt.option_id}
                                    className={cn(
                                      'p-3 rounded-lg border-2',
                                      isCorrectOpt && 'border-green-500 bg-green-50',
                                      studentSelected && !isCorrectOpt && 'border-red-500 bg-red-50',
                                      !isCorrectOpt && !studentSelected && 'border-border bg-muted/30'
                                    )}
                                  >
                                    <div className="flex items-center gap-3">
                                      <div className={cn(
                                        'h-5 w-5 rounded-full border-2 flex items-center justify-center flex-shrink-0',
                                        isCorrectOpt && 'border-green-600 bg-green-600',
                                        studentSelected && !isCorrectOpt && 'border-red-600 bg-red-600',
                                        !isCorrectOpt && !studentSelected && 'border-border'
                                      )}>
                                        {isCorrectOpt && <CheckCircle className="h-3 w-3 text-white" />}
                                        {studentSelected && !isCorrectOpt && <XCircle className="h-3 w-3 text-white" />}
                                      </div>
                                      <span className={cn('flex-1 text-sm', (isCorrectOpt || studentSelected) && 'font-semibold')}>
                                        {opt.option_id}. {opt.option_text}
                                      </span>
                                      <div className="flex gap-1 flex-shrink-0">
                                        {studentSelected && (
                                          <Badge variant="outline" className="text-xs">Your Answer</Badge>
                                        )}
                                        {isCorrectOpt && (
                                          <Badge className="bg-green-100 text-green-700 text-xs">Correct</Badge>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          )}

                          {/* Short Answer review */}
                          {question.question_type === 'short_answer' && (
                            <div className="space-y-3">
                              <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                                <p className="text-xs font-semibold text-blue-900 mb-1">Your Answer</p>
                                <p className="text-blue-800 text-sm">
                                  {ans.answer_text?.trim() ? ans.answer_text : 'Not answered'}
                                </p>
                              </div>
                              {question.correct_answer_text && (
                                <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
                                  <p className="text-xs font-semibold text-green-900 mb-1">Expected Answer</p>
                                  <p className="text-green-800 text-sm">{question.correct_answer_text}</p>
                                </div>
                              )}
                              {ans.teacher_feedback && (
                                <div className="p-4 bg-amber-50 border-2 border-amber-200 rounded-lg">
                                  <p className="text-xs font-semibold text-amber-900 mb-1">Teacher Feedback</p>
                                  <p className="text-amber-800 text-sm">{ans.teacher_feedback}</p>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Explanation */}
                          {question.explanation && (
                            <div className="mt-3 p-3 bg-muted/50 rounded-lg border text-sm">
                              <span className="font-semibold text-muted-foreground">Explanation: </span>
                              <span>{question.explanation}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* If answer key is hidden */}
        {!showAnswerKey && (
          <Card className="border-2 border-dashed">
            <CardContent className="py-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <p className="text-muted-foreground">Answer key is not available for this assessment.</p>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <Button asChild variant="outline" className="flex-1 bg-transparent">
            <Link href="/exams">View All Assessments</Link>
          </Button>
          <Button asChild className="flex-1">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── Sub-component ───────────────────────────────────────────────────────────

function MetricCard({
  icon, iconBg, label, value, valueClass,
}: {
  icon: React.ReactNode
  iconBg: string
  label: string
  value: string
  valueClass?: string
}) {
  return (
    <Card className="border-2">
      <CardContent className="p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', iconBg)}>
            {icon}
          </div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
        </div>
        <p className={cn('text-3xl font-bold', valueClass)}>{value}</p>
      </CardContent>
    </Card>
  )
}
















































































// 'use client'

// import { use, useEffect, useState } from 'react'
// import Link from 'next/link'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import { mockExams } from '@/lib/mock-data'
// import { Trophy, CheckCircle, XCircle, Clock, Award, TrendingUp, ArrowLeft, Download, AlertTriangle } from 'lucide-react'
// import { cn } from '@/lib/utils'

// type AttemptAnswer = { questionId: number; answer: string | number }
// type StudentAttempt = {
//   answers: AttemptAnswer[]
//   score: number
//   percentage: number
//   timeTaken: number
//   submittedAt: string
// }

// export default function ExamResultPage({ params }: { params: Promise<{ id: string }> }) {
//   const { id } = use(params)
//   const exam = mockExams.find(e => e.id === id)

//   const [attempt, setAttempt] = useState<StudentAttempt | null>(null)
//   const [loaded, setLoaded] = useState(false)

//   useEffect(() => {
//     // First try sessionStorage (freshly submitted exam)
//     const stored = sessionStorage.getItem(`exam_result_${id}`)
//     if (stored) {
//       try {
//         setAttempt(JSON.parse(stored) as StudentAttempt)
//         setLoaded(true)
//         return
//       } catch {
//         // fall through
//       }
//     }
//     // Fall back to mock data (pre-existing completed exam)
//     if (exam?.studentAttempt) {
//       setAttempt(exam.studentAttempt as StudentAttempt)
//     }
//     setLoaded(true)
//   }, [id, exam])

//   if (!loaded) return null

//   if (!exam) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center p-4">
//         <Card className="max-w-md w-full border-2">
//           <CardContent className="p-8 text-center">
//             <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
//             <h2 className="text-2xl font-bold mb-2">Exam Not Found</h2>
//             <p className="text-muted-foreground mb-6">This exam does not exist or has been removed.</p>
//             <Button asChild>
//               <Link href="/exams">Back to Exams</Link>
//             </Button>
//           </CardContent>
//         </Card>
//       </div>
//     )
//   }

//   if (!attempt) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center p-4">
//         <Card className="max-w-md w-full border-2">
//           <CardContent className="p-8 text-center">
//             <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
//             <h2 className="text-2xl font-bold mb-2">Result Not Available</h2>
//             <p className="text-muted-foreground mb-6">{"You haven't attempted this exam yet."}</p>
//             <Button asChild>
//               <Link href="/exams">Back to Exams</Link>
//             </Button>
//           </CardContent>
//         </Card>
//       </div>
//     )
//   }

//   const passed = attempt.percentage >= (exam.passingMarks / exam.totalMarks * 100)

//   const correctCount = exam.questions.filter((q) => {
//     const given = attempt.answers.find(a => a.questionId === q.id)
//     if (!given) return false
//     return String(given.answer) === String(q.correctAnswer) || given.answer == q.correctAnswer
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
//             <div
//               className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-background border-4 mb-6"
//               style={{ borderColor: passed ? 'rgb(34 197 94)' : 'rgb(249 115 22)' }}
//             >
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
//                   {attempt.score}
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
//                 {attempt.percentage}%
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
//               <p className="text-3xl font-bold">{attempt.percentage}%</p>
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
//               <p className="text-3xl font-bold">{attempt.timeTaken} min</p>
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
//                 const studentAnswer = attempt.answers.find(a => a.questionId === question.id)
//                 const isCorrect = studentAnswer !== undefined &&
//                   (String(studentAnswer.answer) === String(question.correctAnswer) ||
//                     studentAnswer.answer == question.correctAnswer)

//                 return (
//                   <div key={question.id} className="p-6">
//                     <div className="flex items-start gap-4 mb-4">
//                       <div className={cn(
//                         "h-10 w-10 rounded-lg flex items-center justify-center font-bold flex-shrink-0",
//                         isCorrect ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
//                       )}>
//                         {index + 1}
//                       </div>
//                       <div className="flex-1">
//                         <div className="flex items-center gap-2 mb-2 flex-wrap">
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
//                               const isStudentAnswer = studentAnswer?.answer == i
//                               const isCorrectAnswer = question.correctAnswer == i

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
//                               <p className="text-blue-800">
//                                 {studentAnswer && studentAnswer.answer !== ''
//                                   ? String(studentAnswer.answer)
//                                   : 'Not answered'}
//                               </p>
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
