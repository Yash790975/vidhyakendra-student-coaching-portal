'use client'

import { Badge } from "@/components/ui/badge"

// EXAMPLE: How to integrate API calls in Exam taking page
// Shows exam questions fetching and answer submission

import { useState, useEffect } from 'react'
import { useExamDetail, useExamQuestions, useSubmitExam } from '@/lib/hooks/useExams'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCircle, Clock, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface ExamTakingProps {
  examId: string
}

export default function ExamWithAPI({ examId }: ExamTakingProps) {
  const router = useRouter()
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [timeLeft, setTimeLeft] = useState<number>(0)

  // Fetch exam details and questions
  const { data: exam, loading: examLoading, error: examError } = useExamDetail(examId)
  const { data: questions, loading: questionsLoading } = useExamQuestions(examId)

  // Submit exam mutation
  const { mutate: submitExam, loading: submitting } = useSubmitExam()

  // Initialize timer
  useEffect(() => {
    if (exam?.duration) {
      setTimeLeft(exam.duration * 60) // Convert minutes to seconds
    }
  }, [exam])

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSubmit() // Auto-submit when time runs out
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  const handleAnswerChange = (questionId: string, answer: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }))
  }

  const handleSubmit = async () => {
    const answersArray = Object.entries(answers).map(([questionId, answer]) => ({
      questionId,
      answer,
    }))

    const result = await submitExam({
      examId,
      answers: answersArray,
    })

    if (result.success) {
      toast.success('Exam submitted successfully!')
      router.push(`/exams/${examId}/results`)
    } else {
      toast.error(result.error || 'Failed to submit exam')
    }
  }

  if (examLoading || questionsLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (examError || !exam || !questions) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <h3 className="text-lg font-semibold">Error loading exam</h3>
        <p className="text-sm text-muted-foreground">{examError || 'Exam not found'}</p>
        <Button onClick={() => router.push('/exams')}>Back to Exams</Button>
      </div>
    )
  }

  const currentQuestionData = questions[currentQuestion]
  const progress = ((currentQuestion + 1) / questions.length) * 100
  const answeredCount = Object.keys(answers).length

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-6">
      {/* Exam Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{exam.title}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {exam.subject} • {questions.length} Questions
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Time Left</p>
                <p className="text-2xl font-bold text-primary flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  {formatTime(timeLeft)}
                </p>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Progress: {answeredCount} / {questions.length} answered</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} />
          </div>
        </CardContent>
      </Card>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">
              Question {currentQuestion + 1} of {questions.length}
            </CardTitle>
            <Badge variant={answers[currentQuestionData.id] ? 'default' : 'secondary'}>
              {answers[currentQuestionData.id] ? <CheckCircle2 className="h-3 w-3 mr-1" /> : null}
              {currentQuestionData.type === 'mcq' ? 'MCQ' : 'Short Answer'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-base font-medium mb-4">{currentQuestionData.question}</p>
            <p className="text-sm text-muted-foreground">
              Marks: {currentQuestionData.marks}
            </p>
          </div>

          {/* MCQ Options */}
          {currentQuestionData.type === 'mcq' && (
            <RadioGroup
              value={answers[currentQuestionData.id] || ''}
              onValueChange={(value) => handleAnswerChange(currentQuestionData.id, value)}
            >
              <div className="space-y-3">
                {currentQuestionData.options?.map((option: string, index: number) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted cursor-pointer"
                  >
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          )}

          {/* Short Answer */}
          {currentQuestionData.type === 'short' && (
            <Textarea
              placeholder="Type your answer here..."
              value={answers[currentQuestionData.id] || ''}
              onChange={(e) => handleAnswerChange(currentQuestionData.id, e.target.value)}
              rows={6}
            />
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
              disabled={currentQuestion === 0}
            >
              Previous
            </Button>

            {currentQuestion === questions.length - 1 ? (
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Exam'}
              </Button>
            ) : (
              <Button
                onClick={() => setCurrentQuestion((prev) => Math.min(questions.length - 1, prev + 1))}
              >
                Next
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Question Navigator */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Question Navigator</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-8 gap-2">
            {questions.map((q, index) => (
              <Button
                key={q.id}
                variant={currentQuestion === index ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCurrentQuestion(index)}
                className="relative"
              >
                {index + 1}
                {answers[q.id] && (
                  <CheckCircle2 className="h-3 w-3 absolute -top-1 -right-1 text-green-600" />
                )}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
