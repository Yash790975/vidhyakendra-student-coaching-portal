'use client'

import { useState, useEffect, useRef, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  assessmentsApi,
  Assessment,
  AssessmentQuestion,
  AssessmentAttempt,
} from '@/lib/api/assessments'
import { useAuth } from '@/lib/auth-context'
import {
  Clock, ArrowLeft, AlertTriangle, Send,
  CheckCircle2, Circle, Loader2, BookOpen,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// ─── helpers ────────────────────────────────────────────────────────────────

function getSubjectName(s: Assessment['subject_id']): string {
  if (!s) return ''
  if (typeof s === 'string') return s
  return s.subject_name
}

function getClassName(c: Assessment['class_id']): string {
  if (!c) return ''
  if (typeof c === 'string') return c
  return c.class_name
}

// ─── component ──────────────────────────────────────────────────────────────

export default function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { user } = useAuth()

  // Data state
  const [assessment, setAssessment] = useState<Assessment | null>(null)
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([])
  const [attempt, setAttempt] = useState<AssessmentAttempt | null>(null)

  // UI state
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Exam state
  const [currentIdx, setCurrentIdx] = useState(0)
  // answers: questionId → selected_options[] | answer_text
  const [answers, setAnswers] = useState<Record<string, { selected_options?: string[]; answer_text?: string }>>({})
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const savingRef = useRef<Record<string, NodeJS.Timeout>>({})

  // ─── Load assessment + questions ─────────────────────────────────────────
  useEffect(() => {
    if (!user) return
    loadAssessment()
  }, [user, id])

  const loadAssessment = async () => {
    setLoading(true)
    setError(null)
    try {
      const [aRes, qRes] = await Promise.all([
        assessmentsApi.getAssessmentById(id),
        assessmentsApi.getQuestionsByAssessment(id),
      ])

      if (!aRes.success || !aRes.data) {
        setError('Assessment not found.')
        return
      }
      setAssessment(aRes.data)
      setQuestions(qRes.data ?? [])

      // Check for an existing in-progress attempt by this student
      if (user) {
        const attRes = await assessmentsApi.getAttemptsByStudent(user.studentId, {
          assessment_id: id,
        })
        if (attRes.success && attRes.data) {
          const inProgress = attRes.data.find(a => a.status === 'in_progress')
          const submitted = attRes.data.find(a => a.status === 'submitted' || a.status === 'auto_submitted')

          if (submitted) {
            // Already submitted → go to results
            router.replace(`/exams/${id}/result?attempt_id=${submitted._id}`)
            return
          }
          if (inProgress) {
            setAttempt(inProgress)
            // Restore existing answers
            const ansRes = await assessmentsApi.getAnswersByAttempt(inProgress._id)
            if (ansRes.success && ansRes.data) {
              const restored: typeof answers = {}
              ansRes.data.forEach(ans => {
                const qId = typeof ans.question_id === 'string' ? ans.question_id : ans.question_id._id
                restored[qId] = {
                  selected_options: ans.selected_options ?? undefined,
                  answer_text: ans.answer_text ?? undefined,
                }
              })
              setAnswers(restored)
            }
          }
        }
      }
    } catch {
      setError('Failed to load assessment. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ─── Start attempt ────────────────────────────────────────────────────────
  const handleStart = async () => {
    if (!user || !assessment) return
    setStarting(true)
    setError(null)
    try {
      const res = await assessmentsApi.startAttempt({
        institute_id: user.instituteId,
        assessment_id: assessment._id,
        student_id: user.studentId,
        class_id: user.classId || null,
        section_id: user.sectionId || null,
        batch_id: user.batchId || null,
      })
      if (!res.success || !res.data) {
        setError(res.error || 'Failed to start assessment.')
        return
      }
      setAttempt(res.data)
    } catch {
      setError('Failed to start assessment.')
    } finally {
      setStarting(false)
    }
  }

  // ─── Timer ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!attempt || !assessment || submitted) return

    if (assessment.duration_minutes) {
      // attempt.started_at is Indian-formatted: "15/03/2026, 11:45:30 AM"
      // new Date() cannot parse DD/MM/YYYY directly — reorder to YYYY-MM-DD first
      const parseIndianDateTime = (str: string): number => {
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

      const startedAt = parseIndianDateTime(attempt.started_at)
      const durationMs = assessment.duration_minutes * 60 * 1000
      const elapsed = Date.now() - startedAt
      const remaining = Math.max(0, Math.floor((durationMs - elapsed) / 1000))
      setTimeLeft(remaining)
    }
  }, [attempt, assessment])

  useEffect(() => {
    if (timeLeft === null || submitted) return
    if (timeLeft <= 0) {
      handleSubmit(true)
      return
    }
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(timerRef.current!)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, submitted])

  // ─── Save answer (debounced) ──────────────────────────────────────────────
  const saveAnswer = (questionId: string, data: { selected_options?: string[]; answer_text?: string; is_skipped?: boolean }) => {
    if (!attempt || !assessment || !user) return

    // Immediate local state update
    setAnswers(prev => ({ ...prev, [questionId]: data }))

    // Debounce API call (300 ms)
    if (savingRef.current[questionId]) clearTimeout(savingRef.current[questionId])
    savingRef.current[questionId] = setTimeout(() => {
      assessmentsApi.saveAnswer({
        institute_id: user.instituteId,
        attempt_id: attempt._id,
        assessment_id: assessment._id,
        question_id: questionId,
        student_id: user.studentId,
        selected_options: data.selected_options ?? null,
        answer_text: data.answer_text ?? null,
        is_skipped: data.is_skipped ?? null,
      })
    }, 300)
  }

  // ─── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = async (autoSubmit = false) => {
    if (!attempt || submitting || submitted) return
    if (timerRef.current) clearInterval(timerRef.current)
    setSubmitting(true)
    setSubmitted(true)
    try {
      const res = await assessmentsApi.submitAttempt(attempt._id)
      if (res.success && res.data) {
        setTimeout(() => {
          router.push(`/exams/${id}/result?attempt_id=${attempt._id}`)
        }, 600)
      } else {
        setError(res.error || 'Failed to submit.')
        setSubmitted(false)
      }
    } catch {
      setError('Submission failed. Please try again.')
      setSubmitted(false)
    } finally {
      setSubmitting(false)
    }
  }

  // ─── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground font-medium">Loading assessment…</p>
        </div>
      </div>
    )
  }

  if (error && !assessment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-2">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Error</h2>
            <p className="text-muted-foreground mb-6">{error}</p>
            <Button asChild><Link href="/exams">Back to Assessments</Link></Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!assessment) return null

  // ─── Pre-start screen (no active attempt yet) ─────────────────────────────
  if (!attempt) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-lg w-full border-2">
          <CardHeader className="border-b pb-4">
            <div className="mb-2">
              <Button asChild variant="ghost" size="sm" className="text-[#9B9A94] hover:text-[#535359] -ml-2">
                <Link href="/exams" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" /> Back
                </Link>
              </Button>
            </div>
            <CardTitle className="text-2xl font-bold">{assessment.title}</CardTitle>
            {assessment.description && (
              <p className="text-muted-foreground text-sm mt-1">{assessment.description}</p>
            )}
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {/* Info grid */}
            <div className="grid grid-cols-2 gap-4">
              <InfoItem label="Subject" value={getSubjectName(assessment.subject_id)} />
              <InfoItem label="Class" value={getClassName(assessment.class_id)} />
              <InfoItem label="Total Marks" value={String(assessment.total_marks ?? '—')} />
              <InfoItem label="Pass Marks" value={String(assessment.pass_marks ?? '—')} />
              <InfoItem
                label="Duration"
                value={assessment.duration_minutes ? `${assessment.duration_minutes} minutes` : 'No time limit'}
              />
              <InfoItem label="Questions" value={String(questions.length)} />
              {assessment.max_attempts && (
                <InfoItem label="Max Attempts" value={String(assessment.max_attempts)} />
              )}
              <InfoItem
                label="Type"
                value={assessment.assessment_type === 'mcq' ? 'MCQ Only'
                  : assessment.assessment_type === 'short_answer' ? 'Short Answer Only'
                  : 'Mixed (MCQ + Short Answer)'}
              />
            </div>

            {/* Instructions */}
            {assessment.show_result_immediately !== null && (
              <div className="bg-muted/50 rounded-lg p-4 border text-sm space-y-1">
                <p className="font-semibold mb-2">Instructions</p>
                {assessment.show_result_immediately && <p>• Results will be shown immediately after submission.</p>}
                {assessment.show_answer_key && <p>• Answer key will be revealed after submission.</p>}
                {assessment.duration_minutes && <p>• The exam will auto-submit when time runs out.</p>}
                <p>• Do not refresh the page during the exam.</p>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 text-destructive bg-destructive/10 p-3 rounded-lg text-sm">
                <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button
              onClick={handleStart}
              disabled={starting}
              className="w-full font-semibold text-base h-12"
            >
              {starting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Starting…</> : 'Start Assessment'}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ─── Active exam UI ───────────────────────────────────────────────────────
  const currentQ = questions[currentIdx]
  const progress = ((currentIdx + 1) / questions.length) * 100
  const answeredCount = Object.keys(answers).filter(qId => {
    const a = answers[qId]
    return (a.selected_options && a.selected_options.length > 0) || (a.answer_text && a.answer_text.trim().length > 0)
  }).length
  const minutes = timeLeft !== null ? Math.floor(timeLeft / 60) : null
  const seconds = timeLeft !== null ? timeLeft % 60 : null
  const isLowTime = timeLeft !== null && timeLeft < 300

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="sticky top-0 z-50 bg-background border-b shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-[#535359] truncate">{assessment.title}</h1>
              <div className="flex items-center gap-2 text-sm text-[#9B9A94]">
                <BookOpen className="h-3.5 w-3.5" />
                <span>{getSubjectName(assessment.subject_id)}</span>
              </div>
            </div>

            <div className="flex items-center gap-4 flex-shrink-0">
              {/* Timer */}
              {timeLeft !== null && (
                <div className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 font-mono font-bold text-lg',
                  isLowTime ? 'border-destructive bg-destructive/10 text-destructive animate-pulse' : 'border-border'
                )}>
                  <Clock className="h-4 w-4" />
                  {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </div>
              )}
              <Badge variant="secondary" className="font-semibold hidden sm:flex">
                {answeredCount}/{questions.length} Answered
              </Badge>
            </div>
          </div>

          {/* Progress */}
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Question {currentIdx + 1} of {questions.length}</span>
              <span>{Math.round(progress)}% done</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-6">

          {/* Question */}
          <div className="lg:col-span-2 space-y-6">
            {currentQ && (
              <Card className="border-2">
                <CardHeader className="border-b bg-gradient-to-r from-primary/5 to-blue-500/5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-blue-500 text-white flex items-center justify-center font-bold flex-shrink-0">
                        {currentIdx + 1}
                      </div>
                      <div>
                        <Badge variant="outline" className={cn(
                          'font-semibold',
                          currentQ.question_type === 'mcq'
                            ? 'bg-primary/10 text-primary border-primary/30'
                            : 'bg-amber-500/10 text-amber-700 border-amber-500/30'
                        )}>
                          {currentQ.question_type === 'mcq' ? 'MCQ' : 'Short Answer'}
                        </Badge>
                      </div>
                    </div>
                    <div className="px-4 py-2 rounded-lg border-2 border-primary/20 text-center">
                      <p className="text-xs text-muted-foreground">Marks</p>
                      <p className="text-xl font-bold text-primary">{currentQ.marks}</p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6 sm:p-8">
                  <p className="text-lg font-medium mb-6 leading-relaxed">{currentQ.question_text}</p>

                  {/* MCQ */}
                  {currentQ.question_type === 'mcq' && currentQ.options && (
                    <div className="space-y-3">
                      {currentQ.options.map(option => {
                        const isSelected = answers[currentQ._id]?.selected_options?.includes(option.option_id) ?? false
                        return (
                          <button
                            key={option.option_id}
                            onClick={() => saveAnswer(currentQ._id, { selected_options: [option.option_id] })}
                            className={cn(
                              'w-full text-left p-4 rounded-lg border-2 transition-all',
                              isSelected
                                ? 'border-primary bg-primary/5 shadow-sm'
                                : 'border-border hover:border-primary/50 hover:bg-muted/50'
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <div className={cn(
                                'h-6 w-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5',
                                isSelected ? 'border-primary bg-primary' : 'border-muted-foreground'
                              )}>
                                {isSelected
                                  ? <CheckCircle2 className="h-4 w-4 text-primary-foreground" />
                                  : <Circle className="h-4 w-4" />}
                              </div>
                              <span className={cn('flex-1', isSelected && 'font-semibold text-primary')}>
                                <span className="font-medium">{option.option_id}.</span>
                                {' '}{option.option_text}
                              </span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {/* Short Answer */}
                  {currentQ.question_type === 'short_answer' && (
                    <div>
                      {currentQ.hint && (
                        <p className="text-sm text-muted-foreground mb-3 italic">💡 Hint: {currentQ.hint}</p>
                      )}
                      <Textarea
                        value={answers[currentQ._id]?.answer_text ?? ''}
                        onChange={e => saveAnswer(currentQ._id, { answer_text: e.target.value })}
                        placeholder="Type your answer here…"
                        className="min-h-[200px] border-2 resize-none"
                      />
                      <p className="text-sm text-muted-foreground mt-2">
                        Provide a clear and concise answer.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Navigation */}
            <div className="flex gap-3">
              <Button
                onClick={() => setCurrentIdx(i => Math.max(0, i - 1))}
                disabled={currentIdx === 0}
                variant="outline" className="flex-1 bg-transparent"
              >
                <ArrowLeft className="h-4 w-4 mr-2" /> Previous
              </Button>

              {currentIdx < questions.length - 1 ? (
                <Button onClick={() => setCurrentIdx(i => i + 1)} className="flex-1">
                  Next <CheckCircle2 className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={() => handleSubmit(false)}
                  disabled={submitting || submitted}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {submitting
                    ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting…</>
                    : <><Send className="h-4 w-4 mr-2" /> Submit</>}
                </Button>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 text-destructive bg-destructive/10 p-3 rounded-lg text-sm">
                <AlertTriangle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Navigator sidebar */}
          <div className="lg:col-span-1">
            <Card className="border-2 sticky top-28">
              <CardHeader className="border-b py-4">
                <CardTitle className="text-base font-bold text-[#535359]">Question Navigator</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-3 gap-2 mb-4 pb-4 border-b text-center">
                  <div>
                    <p className="text-2xl font-bold text-primary">{questions.length}</p>
                    <p className="text-xs text-muted-foreground">Total</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">{answeredCount}</p>
                    <p className="text-xs text-muted-foreground">Answered</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-muted-foreground">{questions.length - answeredCount}</p>
                    <p className="text-xs text-muted-foreground">Pending</p>
                  </div>
                </div>

                <div className="max-h-[360px] overflow-y-auto pr-1">
                  <div className="grid grid-cols-5 gap-2">
                    {questions.map((q, idx) => {
                      const a = answers[q._id]
                      const isAnswered = (a?.selected_options && a.selected_options.length > 0)
                        || (a?.answer_text && a.answer_text.trim().length > 0)
                      const isCurrent = idx === currentIdx
                      return (
                        <button
                          key={q._id}
                          onClick={() => setCurrentIdx(idx)}
                          className={cn(
                            'aspect-square rounded-lg font-semibold text-sm relative transition-all',
                            isCurrent && 'ring-2 ring-primary ring-offset-2',
                            isCurrent
                              ? 'bg-gradient-to-br from-primary to-blue-500 text-white shadow-md'
                              : isAnswered
                              ? 'bg-green-50 text-green-700 border-2 border-green-200 hover:bg-green-100'
                              : 'bg-card text-muted-foreground border-2 hover:border-primary/50'
                          )}
                        >
                          {idx + 1}
                          {isAnswered && !isCurrent && (
                            <CheckCircle2 className="h-3 w-3 absolute -top-1 -right-1 text-green-600 bg-white rounded-full" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Legend */}
                <div className="mt-4 pt-4 border-t space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-primary to-blue-500 flex-shrink-0" />
                    <span>Current</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg bg-green-50 border-2 border-green-200 flex-shrink-0" />
                    <span>Answered</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg border-2 flex-shrink-0" />
                    <span>Not Answered</span>
                  </div>
                </div>

                {/* Submit from sidebar */}
                <Button
                  onClick={() => handleSubmit(false)}
                  disabled={submitting || submitted}
                  className="w-full mt-4 bg-green-600 hover:bg-green-700 font-semibold"
                >
                  {submitting
                    ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting…</>
                    : <><Send className="h-4 w-4 mr-2" /> Submit Assessment</>}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-foreground">{value}</p>
    </div>
  )
}











































































// 'use client'

// import { useState, useEffect, useRef, use } from 'react'
// import { useRouter } from 'next/navigation'
// import Link from 'next/link'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Textarea } from '@/components/ui/textarea'
// import { Badge } from '@/components/ui/badge'
// import { Progress } from '@/components/ui/progress'
// import {
//   assessmentsApi,
//   Assessment,
//   AssessmentQuestion,
//   AssessmentAttempt,
// } from '@/lib/api/assessments'
// import { useAuth } from '@/lib/auth-context'
// import {
//   Clock, ArrowLeft, AlertTriangle, Send,
//   CheckCircle2, Circle, Loader2, BookOpen,
// } from 'lucide-react'
// import { cn } from '@/lib/utils'

// // ─── helpers ────────────────────────────────────────────────────────────────

// function getSubjectName(s: Assessment['subject_id']): string {
//   if (!s) return ''
//   if (typeof s === 'string') return s
//   return s.subject_name
// }

// function getClassName(c: Assessment['class_id']): string {
//   if (!c) return ''
//   if (typeof c === 'string') return c
//   return c.class_name
// }

// // ─── component ──────────────────────────────────────────────────────────────

// export default function ExamPage({ params }: { params: Promise<{ id: string }> }) {
//   const { id } = use(params)
//   const router = useRouter()
//   const { user } = useAuth()

//   // Data state
//   const [assessment, setAssessment] = useState<Assessment | null>(null)
//   const [questions, setQuestions] = useState<AssessmentQuestion[]>([])
//   const [attempt, setAttempt] = useState<AssessmentAttempt | null>(null)

//   // UI state
//   const [loading, setLoading] = useState(true)
//   const [starting, setStarting] = useState(false)
//   const [submitting, setSubmitting] = useState(false)
//   const [error, setError] = useState<string | null>(null)

//   // Exam state
//   const [currentIdx, setCurrentIdx] = useState(0)
//   // answers: questionId → selected_options[] | answer_text
//   const [answers, setAnswers] = useState<Record<string, { selected_options?: string[]; answer_text?: string }>>({})
//   const [timeLeft, setTimeLeft] = useState<number | null>(null)
//   const [submitted, setSubmitted] = useState(false)

//   const timerRef = useRef<NodeJS.Timeout | null>(null)
//   const savingRef = useRef<Record<string, NodeJS.Timeout>>({})

//   // ─── Load assessment + questions ─────────────────────────────────────────
//   useEffect(() => {
//     if (!user) return
//     loadAssessment()
//   }, [user, id])

//   const loadAssessment = async () => {
//     setLoading(true)
//     setError(null)
//     try {
//       const [aRes, qRes] = await Promise.all([
//         assessmentsApi.getAssessmentById(id),
//         assessmentsApi.getQuestionsByAssessment(id),
//       ])

//       if (!aRes.success || !aRes.data) {
//         setError('Assessment not found.')
//         return
//       }
//       setAssessment(aRes.data)
//       setQuestions(qRes.data ?? [])

//       // Check for an existing in-progress attempt by this student
//       if (user) {
//         const attRes = await assessmentsApi.getAttemptsByStudent(user.studentId, {
//           assessment_id: id,
//         })
//         if (attRes.success && attRes.data) {
//           const inProgress = attRes.data.find(a => a.status === 'in_progress')
//           const submitted = attRes.data.find(a => a.status === 'submitted' || a.status === 'auto_submitted')

//           if (submitted) {
//             // Already submitted → go to results
//             router.replace(`/exams/${id}/result?attempt_id=${submitted._id}`)
//             return
//           }
//           if (inProgress) {
//             setAttempt(inProgress)
//             // Restore existing answers
//             const ansRes = await assessmentsApi.getAnswersByAttempt(inProgress._id)
//             if (ansRes.success && ansRes.data) {
//               const restored: typeof answers = {}
//               ansRes.data.forEach(ans => {
//                 const qId = typeof ans.question_id === 'string' ? ans.question_id : ans.question_id._id
//                 restored[qId] = {
//                   selected_options: ans.selected_options ?? undefined,
//                   answer_text: ans.answer_text ?? undefined,
//                 }
//               })
//               setAnswers(restored)
//             }
//           }
//         }
//       }
//     } catch {
//       setError('Failed to load assessment. Please try again.')
//     } finally {
//       setLoading(false)
//     }
//   }

//   // ─── Start attempt ────────────────────────────────────────────────────────
//   const handleStart = async () => {
//     if (!user || !assessment) return
//     setStarting(true)
//     setError(null)
//     try {
//       const res = await assessmentsApi.startAttempt({
//         institute_id: user.instituteId,
//         assessment_id: assessment._id,
//         student_id: user.studentId,
//         class_id: user.classId || null,
//         section_id: user.sectionId || null,
//         batch_id: user.batchId || null,
//       })
//       if (!res.success || !res.data) {
//         setError(res.error || 'Failed to start assessment.')
//         return
//       }
//       setAttempt(res.data)
//     } catch {
//       setError('Failed to start assessment.')
//     } finally {
//       setStarting(false)
//     }
//   }

//   // ─── Timer ────────────────────────────────────────────────────────────────
//   useEffect(() => {
//     if (!attempt || !assessment || submitted) return

//     if (assessment.duration_minutes) {
//       // Calculate remaining time from started_at
//       const startedAt = new Date(attempt.started_at).getTime()
//       const durationMs = assessment.duration_minutes * 60 * 1000
//       const elapsed = Date.now() - startedAt
//       const remaining = Math.max(0, Math.floor((durationMs - elapsed) / 1000))
//       setTimeLeft(remaining)
//     }
//   }, [attempt, assessment])

//   useEffect(() => {
//     if (timeLeft === null || submitted) return
//     if (timeLeft <= 0) {
//       handleSubmit(true)
//       return
//     }
//     timerRef.current = setInterval(() => {
//       setTimeLeft(prev => {
//         if (prev === null || prev <= 1) {
//           clearInterval(timerRef.current!)
//           return 0
//         }
//         return prev - 1
//       })
//     }, 1000)
//     return () => { if (timerRef.current) clearInterval(timerRef.current) }
//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [timeLeft, submitted])

//   // ─── Save answer (debounced) ──────────────────────────────────────────────
//   const saveAnswer = (questionId: string, data: { selected_options?: string[]; answer_text?: string; is_skipped?: boolean }) => {
//     if (!attempt || !assessment || !user) return

//     // Immediate local state update
//     setAnswers(prev => ({ ...prev, [questionId]: data }))

//     // Debounce API call (300 ms)
//     if (savingRef.current[questionId]) clearTimeout(savingRef.current[questionId])
//     savingRef.current[questionId] = setTimeout(() => {
//       assessmentsApi.saveAnswer({
//         institute_id: user.instituteId,
//         attempt_id: attempt._id,
//         assessment_id: assessment._id,
//         question_id: questionId,
//         student_id: user.studentId,
//         selected_options: data.selected_options ?? null,
//         answer_text: data.answer_text ?? null,
//         is_skipped: data.is_skipped ?? null,
//       })
//     }, 300)
//   }

//   // ─── Submit ───────────────────────────────────────────────────────────────
//   const handleSubmit = async (autoSubmit = false) => {
//     if (!attempt || submitting || submitted) return
//     if (timerRef.current) clearInterval(timerRef.current)
//     setSubmitting(true)
//     setSubmitted(true)
//     try {
//       const res = await assessmentsApi.submitAttempt(attempt._id)
//       if (res.success && res.data) {
//         setTimeout(() => {
//           router.push(`/exams/${id}/result?attempt_id=${attempt._id}`)
//         }, 600)
//       } else {
//         setError(res.error || 'Failed to submit.')
//         setSubmitted(false)
//       }
//     } catch {
//       setError('Submission failed. Please try again.')
//       setSubmitted(false)
//     } finally {
//       setSubmitting(false)
//     }
//   }

//   // ─── Loading ──────────────────────────────────────────────────────────────
//   if (loading) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center">
//         <div className="text-center space-y-4">
//           <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
//           <p className="text-muted-foreground font-medium">Loading assessment…</p>
//         </div>
//       </div>
//     )
//   }

//   if (error && !assessment) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center p-4">
//         <Card className="max-w-md w-full border-2">
//           <CardContent className="p-8 text-center">
//             <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
//             <h2 className="text-2xl font-bold mb-2">Error</h2>
//             <p className="text-muted-foreground mb-6">{error}</p>
//             <Button asChild><Link href="/exams">Back to Assessments</Link></Button>
//           </CardContent>
//         </Card>
//       </div>
//     )
//   }

//   if (!assessment) return null

//   // ─── Pre-start screen (no active attempt yet) ─────────────────────────────
//   if (!attempt) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center p-4">
//         <Card className="max-w-lg w-full border-2">
//           <CardHeader className="border-b pb-4">
//             <div className="mb-2">
//               <Button asChild variant="ghost" size="sm" className="text-[#9B9A94] hover:text-[#535359] -ml-2">
//                 <Link href="/exams" className="flex items-center gap-2">
//                   <ArrowLeft className="h-4 w-4" /> Back
//                 </Link>
//               </Button>
//             </div>
//             <CardTitle className="text-2xl font-bold">{assessment.title}</CardTitle>
//             {assessment.description && (
//               <p className="text-muted-foreground text-sm mt-1">{assessment.description}</p>
//             )}
//           </CardHeader>
//           <CardContent className="pt-6 space-y-6">
//             {/* Info grid */}
//             <div className="grid grid-cols-2 gap-4">
//               <InfoItem label="Subject" value={getSubjectName(assessment.subject_id)} />
//               <InfoItem label="Class" value={getClassName(assessment.class_id)} />
//               <InfoItem label="Total Marks" value={String(assessment.total_marks ?? '—')} />
//               <InfoItem label="Pass Marks" value={String(assessment.pass_marks ?? '—')} />
//               <InfoItem
//                 label="Duration"
//                 value={assessment.duration_minutes ? `${assessment.duration_minutes} minutes` : 'No time limit'}
//               />
//               <InfoItem label="Questions" value={String(questions.length)} />
//               {assessment.max_attempts && (
//                 <InfoItem label="Max Attempts" value={String(assessment.max_attempts)} />
//               )}
//               <InfoItem
//                 label="Type"
//                 value={assessment.assessment_type === 'mcq' ? 'MCQ Only'
//                   : assessment.assessment_type === 'short_answer' ? 'Short Answer Only'
//                   : 'Mixed (MCQ + Short Answer)'}
//               />
//             </div>

//             {/* Instructions */}
//             {assessment.show_result_immediately !== null && (
//               <div className="bg-muted/50 rounded-lg p-4 border text-sm space-y-1">
//                 <p className="font-semibold mb-2">Instructions</p>
//                 {assessment.show_result_immediately && <p>• Results will be shown immediately after submission.</p>}
//                 {assessment.show_answer_key && <p>• Answer key will be revealed after submission.</p>}
//                 {assessment.duration_minutes && <p>• The exam will auto-submit when time runs out.</p>}
//                 <p>• Do not refresh the page during the exam.</p>
//               </div>
//             )}

//             {error && (
//               <div className="flex items-center gap-2 text-destructive bg-destructive/10 p-3 rounded-lg text-sm">
//                 <AlertTriangle className="h-4 w-4 flex-shrink-0" />
//                 <span>{error}</span>
//               </div>
//             )}

//             <Button
//               onClick={handleStart}
//               disabled={starting}
//               className="w-full font-semibold text-base h-12"
//             >
//               {starting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Starting…</> : 'Start Assessment'}
//             </Button>
//           </CardContent>
//         </Card>
//       </div>
//     )
//   }

//   // ─── Active exam UI ───────────────────────────────────────────────────────
//   const currentQ = questions[currentIdx]
//   const progress = ((currentIdx + 1) / questions.length) * 100
//   const answeredCount = Object.keys(answers).filter(qId => {
//     const a = answers[qId]
//     return (a.selected_options && a.selected_options.length > 0) || (a.answer_text && a.answer_text.trim().length > 0)
//   }).length
//   const minutes = timeLeft !== null ? Math.floor(timeLeft / 60) : null
//   const seconds = timeLeft !== null ? timeLeft % 60 : null
//   const isLowTime = timeLeft !== null && timeLeft < 300

//   return (
//     <div className="min-h-screen bg-background">
//       {/* Top bar */}
//       <div className="sticky top-0 z-50 bg-background border-b shadow-sm">
//         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3">
//           <div className="flex items-center justify-between gap-4">
//             <div className="min-w-0">
//               <h1 className="text-lg font-bold text-[#535359] truncate">{assessment.title}</h1>
//               <div className="flex items-center gap-2 text-sm text-[#9B9A94]">
//                 <BookOpen className="h-3.5 w-3.5" />
//                 <span>{getSubjectName(assessment.subject_id)}</span>
//               </div>
//             </div>

//             <div className="flex items-center gap-4 flex-shrink-0">
//               {/* Timer */}
//               {timeLeft !== null && (
//                 <div className={cn(
//                   'flex items-center gap-2 px-3 py-1.5 rounded-lg border-2 font-mono font-bold text-lg',
//                   isLowTime ? 'border-destructive bg-destructive/10 text-destructive animate-pulse' : 'border-border'
//                 )}>
//                   <Clock className="h-4 w-4" />
//                   {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
//                 </div>
//               )}
//               <Badge variant="secondary" className="font-semibold hidden sm:flex">
//                 {answeredCount}/{questions.length} Answered
//               </Badge>
//             </div>
//           </div>

//           {/* Progress */}
//           <div className="mt-3 space-y-1">
//             <div className="flex justify-between text-xs text-muted-foreground">
//               <span>Question {currentIdx + 1} of {questions.length}</span>
//               <span>{Math.round(progress)}% done</span>
//             </div>
//             <Progress value={progress} className="h-1.5" />
//           </div>
//         </div>
//       </div>

//       {/* Main */}
//       <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
//         <div className="grid lg:grid-cols-3 gap-6">

//           {/* Question */}
//           <div className="lg:col-span-2 space-y-6">
//             {currentQ && (
//               <Card className="border-2">
//                 <CardHeader className="border-b bg-gradient-to-r from-primary/5 to-blue-500/5">
//                   <div className="flex items-center justify-between gap-4">
//                     <div className="flex items-center gap-3">
//                       <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-blue-500 text-white flex items-center justify-center font-bold flex-shrink-0">
//                         {currentIdx + 1}
//                       </div>
//                       <div>
//                         <Badge variant="outline" className={cn(
//                           'font-semibold',
//                           currentQ.question_type === 'mcq'
//                             ? 'bg-primary/10 text-primary border-primary/30'
//                             : 'bg-amber-500/10 text-amber-700 border-amber-500/30'
//                         )}>
//                           {currentQ.question_type === 'mcq' ? 'MCQ' : 'Short Answer'}
//                         </Badge>
//                       </div>
//                     </div>
//                     <div className="px-4 py-2 rounded-lg border-2 border-primary/20 text-center">
//                       <p className="text-xs text-muted-foreground">Marks</p>
//                       <p className="text-xl font-bold text-primary">{currentQ.marks}</p>
//                     </div>
//                   </div>
//                 </CardHeader>

//                 <CardContent className="p-6 sm:p-8">
//                   <p className="text-lg font-medium mb-6 leading-relaxed">{currentQ.question_text}</p>

//                   {/* MCQ */}
//                   {currentQ.question_type === 'mcq' && currentQ.options && (
//                     <div className="space-y-3">
//                       {currentQ.options.map(option => {
//                         const isSelected = answers[currentQ._id]?.selected_options?.includes(option.option_id) ?? false
//                         return (
//                           <button
//                             key={option.option_id}
//                             onClick={() => saveAnswer(currentQ._id, { selected_options: [option.option_id] })}
//                             className={cn(
//                               'w-full text-left p-4 rounded-lg border-2 transition-all',
//                               isSelected
//                                 ? 'border-primary bg-primary/5 shadow-sm'
//                                 : 'border-border hover:border-primary/50 hover:bg-muted/50'
//                             )}
//                           >
//                             <div className="flex items-start gap-3">
//                               <div className={cn(
//                                 'h-6 w-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5',
//                                 isSelected ? 'border-primary bg-primary' : 'border-muted-foreground'
//                               )}>
//                                 {isSelected
//                                   ? <CheckCircle2 className="h-4 w-4 text-primary-foreground" />
//                                   : <Circle className="h-4 w-4" />}
//                               </div>
//                               <span className={cn('flex-1', isSelected && 'font-semibold text-primary')}>
//                                 <span className="font-medium">{option.option_id}.</span>
//                                 {' '}{option.option_text}
//                               </span>
//                             </div>
//                           </button>
//                         )
//                       })}
//                     </div>
//                   )}

//                   {/* Short Answer */}
//                   {currentQ.question_type === 'short_answer' && (
//                     <div>
//                       {currentQ.hint && (
//                         <p className="text-sm text-muted-foreground mb-3 italic">💡 Hint: {currentQ.hint}</p>
//                       )}
//                       <Textarea
//                         value={answers[currentQ._id]?.answer_text ?? ''}
//                         onChange={e => saveAnswer(currentQ._id, { answer_text: e.target.value })}
//                         placeholder="Type your answer here…"
//                         className="min-h-[200px] border-2 resize-none"
//                       />
//                       <p className="text-sm text-muted-foreground mt-2">
//                         Provide a clear and concise answer.
//                       </p>
//                     </div>
//                   )}
//                 </CardContent>
//               </Card>
//             )}

//             {/* Navigation */}
//             <div className="flex gap-3">
//               <Button
//                 onClick={() => setCurrentIdx(i => Math.max(0, i - 1))}
//                 disabled={currentIdx === 0}
//                 variant="outline" className="flex-1 bg-transparent"
//               >
//                 <ArrowLeft className="h-4 w-4 mr-2" /> Previous
//               </Button>

//               {currentIdx < questions.length - 1 ? (
//                 <Button onClick={() => setCurrentIdx(i => i + 1)} className="flex-1">
//                   Next <CheckCircle2 className="h-4 w-4 ml-2" />
//                 </Button>
//               ) : (
//                 <Button
//                   onClick={() => handleSubmit(false)}
//                   disabled={submitting || submitted}
//                   className="flex-1 bg-green-600 hover:bg-green-700"
//                 >
//                   {submitting
//                     ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting…</>
//                     : <><Send className="h-4 w-4 mr-2" /> Submit</>}
//                 </Button>
//               )}
//             </div>

//             {error && (
//               <div className="flex items-center gap-2 text-destructive bg-destructive/10 p-3 rounded-lg text-sm">
//                 <AlertTriangle className="h-4 w-4" />
//                 <span>{error}</span>
//               </div>
//             )}
//           </div>

//           {/* Navigator sidebar */}
//           <div className="lg:col-span-1">
//             <Card className="border-2 sticky top-28">
//               <CardHeader className="border-b py-4">
//                 <CardTitle className="text-base font-bold text-[#535359]">Question Navigator</CardTitle>
//               </CardHeader>
//               <CardContent className="p-4">
//                 <div className="grid grid-cols-3 gap-2 mb-4 pb-4 border-b text-center">
//                   <div>
//                     <p className="text-2xl font-bold text-primary">{questions.length}</p>
//                     <p className="text-xs text-muted-foreground">Total</p>
//                   </div>
//                   <div>
//                     <p className="text-2xl font-bold text-green-600">{answeredCount}</p>
//                     <p className="text-xs text-muted-foreground">Answered</p>
//                   </div>
//                   <div>
//                     <p className="text-2xl font-bold text-muted-foreground">{questions.length - answeredCount}</p>
//                     <p className="text-xs text-muted-foreground">Pending</p>
//                   </div>
//                 </div>

//                 <div className="max-h-[360px] overflow-y-auto pr-1">
//                   <div className="grid grid-cols-5 gap-2">
//                     {questions.map((q, idx) => {
//                       const a = answers[q._id]
//                       const isAnswered = (a?.selected_options && a.selected_options.length > 0)
//                         || (a?.answer_text && a.answer_text.trim().length > 0)
//                       const isCurrent = idx === currentIdx
//                       return (
//                         <button
//                           key={q._id}
//                           onClick={() => setCurrentIdx(idx)}
//                           className={cn(
//                             'aspect-square rounded-lg font-semibold text-sm relative transition-all',
//                             isCurrent && 'ring-2 ring-primary ring-offset-2',
//                             isCurrent
//                               ? 'bg-gradient-to-br from-primary to-blue-500 text-white shadow-md'
//                               : isAnswered
//                               ? 'bg-green-50 text-green-700 border-2 border-green-200 hover:bg-green-100'
//                               : 'bg-card text-muted-foreground border-2 hover:border-primary/50'
//                           )}
//                         >
//                           {idx + 1}
//                           {isAnswered && !isCurrent && (
//                             <CheckCircle2 className="h-3 w-3 absolute -top-1 -right-1 text-green-600 bg-white rounded-full" />
//                           )}
//                         </button>
//                       )
//                     })}
//                   </div>
//                 </div>

//                 {/* Legend */}
//                 <div className="mt-4 pt-4 border-t space-y-2 text-xs">
//                   <div className="flex items-center gap-2">
//                     <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-primary to-blue-500 flex-shrink-0" />
//                     <span>Current</span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <div className="h-6 w-6 rounded-lg bg-green-50 border-2 border-green-200 flex-shrink-0" />
//                     <span>Answered</span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <div className="h-6 w-6 rounded-lg border-2 flex-shrink-0" />
//                     <span>Not Answered</span>
//                   </div>
//                 </div>

//                 {/* Submit from sidebar */}
//                 <Button
//                   onClick={() => handleSubmit(false)}
//                   disabled={submitting || submitted}
//                   className="w-full mt-4 bg-green-600 hover:bg-green-700 font-semibold"
//                 >
//                   {submitting
//                     ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting…</>
//                     : <><Send className="h-4 w-4 mr-2" /> Submit Assessment</>}
//                 </Button>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// function InfoItem({ label, value }: { label: string; value: string }) {
//   return (
//     <div>
//       <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
//       <p className="text-sm font-semibold text-foreground">{value}</p>
//     </div>
//   )
// }






















































































// 'use client'

// import { useState, useEffect, use } from 'react'
// import { useRouter } from 'next/navigation'   
// import Link from 'next/link'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Textarea } from '@/components/ui/textarea'
// import { Badge } from '@/components/ui/badge'   
// import { Progress } from '@/components/ui/progress'
// import { mockExams } from '@/lib/mock-data'
// import { Clock, ArrowLeft, AlertTriangle, Send, CheckCircle2, Circle } from 'lucide-react'
// import { cn } from '@/lib/utils'

// export default function ExamPage({ params }: { params: Promise<{ id: string }> }) {
//   const { id } = use(params)
//   const router = useRouter()
//   const exam = mockExams.find(e => e.id === id)

//   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
//   const [answers, setAnswers] = useState<{ [key: number]: string | number }>({})
//   const [timeLeft, setTimeLeft] = useState(exam?.duration ? exam.duration * 60 : 0)
//   const [isSubmitting, setIsSubmitting] = useState(false)
//   const [submitted, setSubmitted] = useState(false)

//   const handleSubmit = () => {
//     if (isSubmitting || submitted) return
//     setIsSubmitting(true)
//     setSubmitted(true)

//     if (exam) {
//       const startTime = Date.now()
//       let score = 0
//       exam.questions.forEach((q) => {
//         const given = answers[q.id]
//         if (given !== undefined && given !== '' && given == q.correctAnswer) {
//           score += q.marks
//         }
//       })
//       const percentage = Math.round((score / exam.totalMarks) * 100 * 10) / 10
//       const timeTaken = exam.duration - Math.round(timeLeft / 60)
//       const attempt = {
//         answers: exam.questions.map((q) => ({ questionId: q.id, answer: answers[q.id] ?? '' })),
//         score,
//         percentage,
//         timeTaken: Math.max(1, timeTaken),
//         submittedAt: new Date().toISOString(),
//       }
//       sessionStorage.setItem(`exam_result_${id}`, JSON.stringify(attempt))
//     }

//     setTimeout(() => {
//       router.push(`/exams/${id}/result`)
//     }, 800)
//   }

//   useEffect(() => {
//     if (!exam || exam.status === 'completed') return
//     if (timeLeft <= 0) {
//       handleSubmit()
//       return
//     }
//     const timer = setInterval(() => {
//       setTimeLeft((prev) => {
//         if (prev <= 1) {
//           clearInterval(timer)
//           return 0
//         }
//         return prev - 1
//       })
//     }, 1000)
//     return () => clearInterval(timer)
//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [exam, id])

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

//   if (exam.status === 'completed') {
//     router.push(`/exams/${exam.id}/result`)
//     return null
//   }

//   const currentQuestion = exam.questions[currentQuestionIndex]
//   const progress = ((currentQuestionIndex + 1) / exam.questions.length) * 100
//   const answeredCount = Object.keys(answers).length
//   const minutes = Math.floor(timeLeft / 60)
//   const seconds = timeLeft % 60
//   const isLowTime = timeLeft < 300

//   const handleAnswer = (answer: string | number) => {
//     setAnswers((prev) => ({ ...prev, [currentQuestion.id]: answer }))
//   }

//   return (
//     <div className="min-h-screen bg-background">
//       <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
//         {/* Back Button */}
//         <div className="mb-4">
//           <Button asChild variant="ghost" size="sm" className="text-[#9B9A94] hover:text-[#535359]">
//             <Link href="/exams" className="flex items-center gap-2">
//               <ArrowLeft className="h-4 w-4" />
//               Back to Exams
//             </Link>
//           </Button>
//         </div>

//         {/* Header */}
//         <div className="mb-6">
//           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
//             <div>
//               <h1 className="text-2xl sm:text-3xl font-bold text-[#535359]">{exam.title}</h1>
//               <p className="text-sm sm:text-base text-[#9B9A94] mt-1">{exam.subject} • {exam.class}</p>
//             </div>
//             <div className="flex items-center gap-4">
//               <div className="text-right">
//                 <p className="text-xs text-muted-foreground mb-1">Time Remaining</p>
//                 <div className={cn(
//                   "text-2xl font-bold tabular-nums flex items-center gap-2",
//                   isLowTime && "text-destructive animate-pulse"
//                 )}>
//                   <Clock className="h-5 w-5" />
//                   {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
//                 </div>
//               </div>
//               <Link href="/exams">
//                 <Button variant="ghost" size="sm">
//                   <ArrowLeft className="h-4 w-4 mr-2" />
//                   Exit
//                 </Button>
//               </Link>
//             </div>
//           </div>

//           {/* Progress */}
//           <div className="space-y-2">
//             <div className="flex items-center justify-between text-sm">
//               <span className="font-medium">Question {currentQuestionIndex + 1} of {exam.questions.length}</span>
//               <Badge variant="secondary" className="font-semibold">
//                 {answeredCount}/{exam.questions.length} Answered
//               </Badge>
//             </div>
//             <Progress value={progress} className="h-2" />
//           </div>
//         </div>
//       </div>

//       {/* Main Content */}
//       <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
//         <div className="grid lg:grid-cols-3 gap-6">
//           {/* Question Area */}
//           <div className="lg:col-span-2 space-y-6">
//             {/* Question Card */}
//             <Card className="border-2">
//               <CardHeader className="border-b bg-gradient-to-r from-[#1897C6]/5 to-[#67BAC3]/5">
//                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
//                   <div className="flex items-center gap-3">
//                     <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#1897C6] to-[#67BAC3] text-white flex items-center justify-center font-bold text-lg shadow-md flex-shrink-0">
//                       {currentQuestionIndex + 1}
//                     </div>
//                     <div className="min-w-0">
//                       <div className="flex items-center gap-2 mb-1.5">
//                         <Badge
//                           variant="outline"
//                           className={cn(
//                             "font-semibold border-2 px-3 py-1",
//                             currentQuestion.type === 'mcq'
//                               ? 'bg-[#1897C6]/10 text-[#1897C6] border-[#1897C6]/30'
//                               : 'bg-[#F1AF37]/10 text-[#D87331] border-[#F1AF37]/30'
//                           )}
//                         >
//                           {currentQuestion.type === 'mcq' ? 'MCQ' : 'Short Answer'}
//                         </Badge>
//                       </div>
//                       <p className="text-sm font-medium text-[#535359]">
//                         Question Type:{' '}
//                         <span className="text-[#9B9A94]">
//                           {currentQuestion.type === 'mcq' ? 'Multiple Choice' : 'Descriptive'}
//                         </span>
//                       </p>
//                     </div>
//                   </div>
//                   <div className="flex items-center gap-2 sm:flex-shrink-0">
//                     <div className="px-4 py-2 rounded-lg bg-card border-2 border-[#1897C6]/20">
//                       <p className="text-xs font-medium text-[#9B9A94] mb-0.5">Marks</p>
//                       <p className="text-xl font-bold text-[#1897C6]">{currentQuestion.marks}</p>
//                     </div>
//                   </div>
//                 </div>
//               </CardHeader>

//               <CardContent className="p-6 sm:p-8">
//                 {/* Question Text */}
//                 <p className="text-lg font-medium mb-6 leading-relaxed">{currentQuestion.question}</p>

//                 {/* MCQ Options */}
//                 {currentQuestion.type === 'mcq' && currentQuestion.options && (
//                   <div className="space-y-3">
//                     {currentQuestion.options.map((option, index) => {
//                       const isSelected = answers[currentQuestion.id] === index
//                       return (
//                         <button
//                           key={index}
//                           onClick={() => handleAnswer(index)}
//                           className={cn(
//                             'w-full text-left p-4 rounded-lg border-2 transition-all',
//                             isSelected
//                               ? 'border-primary bg-primary/5 shadow-sm'
//                               : 'border-border hover:border-primary/50 hover:bg-muted/50'
//                           )}
//                         >
//                           <div className="flex items-start gap-3">
//                             <div className={cn(
//                               'h-6 w-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5',
//                               isSelected ? 'border-primary bg-primary' : 'border-muted-foreground'
//                             )}>
//                               {isSelected ? (
//                                 <CheckCircle2 className="h-4 w-4 text-primary-foreground" />
//                               ) : (
//                                 <Circle className="h-4 w-4" />
//                               )}
//                             </div>
//                             <div className="flex-1">
//                               <span className={cn('font-medium', isSelected && 'text-primary')}>
//                                 {String.fromCharCode(65 + index)}.
//                               </span>
//                               <span className={cn('ml-2', isSelected ? 'font-semibold' : 'font-normal')}>
//                                 {option}
//                               </span>
//                             </div>
//                           </div>
//                         </button>
//                       )
//                     })}
//                   </div>
//                 )}

//                 {/* Short Answer */}
//                 {currentQuestion.type === 'short' && (
//                   <div>
//                     <Textarea
//                       value={String(answers[currentQuestion.id] || '')}
//                       onChange={(e) => handleAnswer(e.target.value)}
//                       placeholder="Type your answer here..."
//                       className="min-h-[200px] border-2 resize-none"
//                     />
//                     <p className="text-sm text-muted-foreground mt-2">
//                       Provide a clear and concise answer to the question above.
//                     </p>
//                   </div>
//                 )}
//               </CardContent>
//             </Card>

//             {/* Navigation Buttons */}
//             <div className="flex gap-3">
//               <Button
//                 onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
//                 disabled={currentQuestionIndex === 0}
//                 variant="outline"
//                 className="flex-1 bg-transparent"
//               >
//                 <ArrowLeft className="h-4 w-4 mr-2" />
//                 Previous
//               </Button>

//               {currentQuestionIndex < exam.questions.length - 1 ? (
//                 <Button
//                   onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
//                   className="flex-1"
//                 >
//                   Next
//                   <CheckCircle2 className="h-4 w-4 ml-2" />
//                 </Button>
//               ) : (
//                 <Button
//                   onClick={handleSubmit}
//                   disabled={isSubmitting}
//                   className="flex-1 bg-green-600 hover:bg-green-700"
//                 >
//                   {isSubmitting ? 'Submitting...' : (
//                     <>
//                       <Send className="h-4 w-4 mr-2" />
//                       Submit Exam
//                     </>
//                   )}
//                 </Button>
//               )}
//             </div>
//           </div>

//           {/* Sidebar - Question Navigator */}
//           <div className="lg:col-span-1">
//             <Card className="border-2 sticky top-24">
//               <CardHeader className="border-b">
//                 <CardTitle className="text-base font-bold text-[#535359]">Question Navigator</CardTitle>
//                 <p className="text-xs text-[#9B9A94] mt-1">Select to jump to any question</p>
//               </CardHeader>
//               <CardContent className="p-4">
//                 {/* Stats Summary */}
//                 <div className="grid grid-cols-3 gap-2 mb-4 pb-4 border-b">
//                   <div className="text-center">
//                     <p className="text-2xl font-bold text-[#1897C6]">{exam.questions.length}</p>
//                     <p className="text-xs text-[#9B9A94]">Total</p>
//                   </div>
//                   <div className="text-center">
//                     <p className="text-2xl font-bold text-green-600">{answeredCount}</p>
//                     <p className="text-xs text-[#9B9A94]">Answered</p>
//                   </div>
//                   <div className="text-center">
//                     <p className="text-2xl font-bold text-[#9B9A94]">{exam.questions.length - answeredCount}</p>
//                     <p className="text-xs text-[#9B9A94]">Pending</p>
//                   </div>
//                 </div>

//                 {/* Question Grid */}
//                 <div className="max-h-[400px] overflow-y-auto pr-1">
//                   <div className="grid grid-cols-5 gap-2">
//                     {exam.questions.map((q, idx) => {
//                       const isAnswered = Object.prototype.hasOwnProperty.call(answers, q.id)
//                       const isCurrent = idx === currentQuestionIndex
//                       return (
//                         <button
//                           key={q.id}
//                           onClick={() => setCurrentQuestionIndex(idx)}
//                           className={cn(
//                             'aspect-square rounded-lg font-semibold transition-all text-sm relative',
//                             isCurrent && 'ring-2 ring-[#1897C6] ring-offset-2',
//                             isCurrent
//                               ? 'bg-gradient-to-br from-[#1897C6] to-[#67BAC3] text-white shadow-md'
//                               : isAnswered
//                               ? 'bg-green-50 text-green-700 border-2 border-green-200 hover:bg-green-100'
//                               : 'bg-card text-[#9B9A94] border-2 border-[#DDD2C1] hover:border-[#1897C6]/50 hover:bg-[#1897C6]/5'
//                           )}
//                         >
//                           {idx + 1}
//                           {isAnswered && !isCurrent && (
//                             <CheckCircle2 className="h-3 w-3 absolute -top-1 -right-1 text-green-600 bg-white rounded-full" />
//                           )}
//                         </button>
//                       )
//                     })}
//                   </div>
//                 </div>

//                 {/* Legend */}
//                 <div className="mt-4 pt-4 border-t space-y-2.5 text-xs">
//                   <div className="flex items-center gap-2">
//                     <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-[#1897C6] to-[#67BAC3] flex-shrink-0" />
//                     <span className="text-[#535359] font-medium">Current Question</span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <div className="h-7 w-7 rounded-lg bg-green-50 border-2 border-green-200 flex-shrink-0" />
//                     <span className="text-[#535359] font-medium">Answered</span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <div className="h-7 w-7 rounded-lg bg-card border-2 border-[#DDD2C1] flex-shrink-0" />
//                     <span className="text-[#535359] font-medium">Not Answered</span>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }
