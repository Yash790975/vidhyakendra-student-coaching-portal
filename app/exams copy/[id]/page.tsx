'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation' 
import Link from 'next/link' 
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'   
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { mockExams } from '@/lib/mock-data'
import { Clock, ArrowLeft, AlertTriangle, Send, CheckCircle2, Circle, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function ExamPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const exam = mockExams.find(e => e.id === params.id)

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<{ [key: number]: string | number }>({})
  const [timeLeft, setTimeLeft] = useState(exam?.duration ? exam.duration * 60 : 0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit()
      return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  if (!exam) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-2">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Exam Not Found</h2>
            <p className="text-muted-foreground mb-6">This exam does not exist or has been removed.</p>
            <Button asChild>
              <Link href="/exams">Back to Exams</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (exam.status === 'completed') {
    router.push(`/exams/${exam.id}/result`)
    return null
  }

  const currentQuestion = exam.questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / exam.questions.length) * 100
  const answeredCount = Object.keys(answers).length
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const isLowTime = timeLeft < 300

  const handleAnswer = (answer: string | number) => {
    setAnswers({ ...answers, [currentQuestion.id]: answer })
  }

  const handleSubmit = () => {
    setIsSubmitting(true)
    
    let score = 0
    exam.questions.forEach(q => {
      if (q.type === 'mcq' && answers[q.id] === q.correctAnswer) {
        score += q.marks
      } else if (q.type === 'short') {
        const studentAnswer = String(answers[q.id] || '').toLowerCase().trim()
        const correctAnswer = String(q.correctAnswer).toLowerCase().trim()
        if (studentAnswer.includes(correctAnswer) || correctAnswer.includes(studentAnswer)) {
          score += q.marks
        }
      }
    })

    setTimeout(() => {
      router.push(`/exams/${exam.id}/result`)
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        {/* Back Button */}
        <div className="mb-4">
          <Button asChild variant="ghost" size="sm" className="text-[#9B9A94] hover:text-[#535359]">
            <Link href="/exams" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Exams
            </Link>
          </Button>
        </div>

        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#535359]">{exam.title}</h1>
              <p className="text-sm sm:text-base text-[#9B9A94] mt-1">{exam.subject} • {exam.class}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-xs text-muted-foreground mb-1">Time Remaining</p>
                <div className={cn(
                  "text-2xl font-bold tabular-nums flex items-center gap-2",
                  isLowTime && "text-destructive animate-pulse"
                )}>
                  <Clock className="h-5 w-5" />
                  {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </div>
              </div>
              <Link href="/exams">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Exit
                </Button>
              </Link>
            </div>
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Question {currentQuestionIndex + 1} of {exam.questions.length}</span>
              <Badge variant="secondary" className="font-semibold">
                {answeredCount}/{exam.questions.length} Answered
              </Badge>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Question Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Question Card */}
            <Card className="border-2">
              <CardHeader className="border-b bg-gradient-to-r from-[#1897C6]/5 to-[#67BAC3]/5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#1897C6] to-[#67BAC3] text-white flex items-center justify-center font-bold text-lg shadow-md flex-shrink-0">
                      {currentQuestionIndex + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Badge 
                          variant="outline"
                          className={cn(
                            "font-semibold border-2 px-3 py-1",
                            currentQuestion.type === 'mcq' 
                              ? 'bg-[#1897C6]/10 text-[#1897C6] border-[#1897C6]/30' 
                              : 'bg-[#F1AF37]/10 text-[#D87331] border-[#F1AF37]/30'
                          )}
                        >
                          {currentQuestion.type === 'mcq' ? 'MCQ' : 'Short Answer'}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium text-[#535359]">
                        Question Type: <span className="text-[#9B9A94]">{currentQuestion.type === 'mcq' ? 'Multiple Choice' : 'Descriptive'}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:flex-shrink-0">
                    <div className="px-4 py-2 rounded-lg bg-card border-2 border-[#1897C6]/20">
                      <p className="text-xs font-medium text-[#9B9A94] mb-0.5">Marks</p>
                      <p className="text-xl font-bold text-[#1897C6]">{currentQuestion.marks}</p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-6 sm:p-8">
                {/* Question Text */}
                <p className="text-lg font-medium mb-6 leading-relaxed">{currentQuestion.question}</p>

                {/* MCQ Options */}
                {currentQuestion.type === 'mcq' && currentQuestion.options && (
                  <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => {
                      const isSelected = answers[currentQuestion.id] === index
                      return (
                        <button
                          key={index}
                          onClick={() => handleAnswer(index)}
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
                              isSelected 
                                ? 'border-primary bg-primary' 
                                : 'border-muted-foreground'
                            )}>
                              {isSelected ? (
                                <CheckCircle2 className="h-4 w-4 text-primary-foreground" />
                              ) : (
                                <Circle className="h-4 w-4" />
                              )}
                            </div>
                            <div className="flex-1">
                              <span className={cn(
                                'font-medium',
                                isSelected && 'text-primary'
                              )}>
                                {String.fromCharCode(65 + index)}.
                              </span>
                              <span className={cn(
                                'ml-2',
                                isSelected ? 'font-semibold' : 'font-normal'
                              )}>
                                {option}
                              </span>
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}

                {/* Short Answer */}
                {currentQuestion.type === 'short' && (
                  <div>
                    <Textarea
                      value={String(answers[currentQuestion.id] || '')}
                      onChange={(e) => handleAnswer(e.target.value)}
                      placeholder="Type your answer here..."
                      className="min-h-[200px] border-2 resize-none"
                    />
                    <p className="text-sm text-muted-foreground mt-2">
                      Provide a clear and concise answer to the question above.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Navigation Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                disabled={currentQuestionIndex === 0}
                variant="outline"
                className="flex-1 bg-transparent"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              
              {currentQuestionIndex < exam.questions.length - 1 ? (
                <Button
                  onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
                  className="flex-1"
                >
                  Next
                  <CheckCircle2 className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {isSubmitting ? 'Submitting...' : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit Exam
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>

          {/* Sidebar - Question Navigator */}
          <div className="lg:col-span-1">
            <Card className="border-2 sticky top-24">
              <CardHeader className="border-b">
                <CardTitle className="text-base font-bold text-[#535359]">Question Navigator</CardTitle>
                <p className="text-xs text-[#9B9A94] mt-1">Select to jump to any question</p>
              </CardHeader>
              <CardContent className="p-4">
                {/* Stats Summary */}
                <div className="grid grid-cols-3 gap-2 mb-4 pb-4 border-b">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-[#1897C6]">{exam.questions.length}</p>
                    <p className="text-xs text-[#9B9A94]">Total</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">{answeredCount}</p>
                    <p className="text-xs text-[#9B9A94]">Answered</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-[#9B9A94]">{exam.questions.length - answeredCount}</p>
                    <p className="text-xs text-[#9B9A94]">Pending</p>
                  </div>
                </div>

                {/* Scrollable Question Grid */}
                <div className="max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-[#DDD2C1] scrollbar-track-transparent">
                  <div className="grid grid-cols-5 gap-2">
                    {exam.questions.map((q, idx) => {
                      const isAnswered = answers.hasOwnProperty(q.id)
                      const isCurrent = idx === currentQuestionIndex
                      return (
                        <button
                          key={q.id}
                          onClick={() => setCurrentQuestionIndex(idx)}
                          className={cn(
                            'aspect-square rounded-lg font-semibold transition-all text-sm relative',
                            isCurrent && 'ring-2 ring-[#1897C6] ring-offset-2',
                            isCurrent
                              ? 'bg-gradient-to-br from-[#1897C6] to-[#67BAC3] text-white shadow-md'
                              : isAnswered
                              ? 'bg-green-50 text-green-700 border-2 border-green-200 hover:bg-green-100'
                              : 'bg-[#FEFEFE] text-[#9B9A94] border-2 border-[#DDD2C1] hover:border-[#1897C6]/50 hover:bg-[#1897C6]/5'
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
                <div className="mt-4 pt-4 border-t space-y-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-[#1897C6] to-[#67BAC3] flex-shrink-0" />
                    <span className="text-[#535359] font-medium">Current Question</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-green-50 border-2 border-green-200 flex-shrink-0" />
                    <span className="text-[#535359] font-medium">Answered</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-[#FEFEFE] border-2 border-[#DDD2C1] flex-shrink-0" />
                    <span className="text-[#535359] font-medium">Not Answered</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
