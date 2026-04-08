'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Award, TrendingUp, Calendar, BookOpen } from 'lucide-react'
import { mockGrades } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

export default function GradesPage() {
  const subjects = Array.from(new Set(mockGrades.map(g => g.subject)))

  const getSubjectGrades = (subject: string) => {
    return mockGrades.filter(g => g.subject === subject)
  }

  const calculateSubjectAverage = (subject: string) => {
    const subjectGrades = getSubjectGrades(subject)
    if (subjectGrades.length === 0) return 0
    
    const totalWeight = subjectGrades.reduce((acc, g) => acc + g.weight, 0)
    const weightedSum = subjectGrades.reduce((acc, g) => {
      const percentage = (g.grade / g.maxGrade) * 100
      return acc + (percentage * g.weight)
    }, 0)
    
    return Math.round(weightedSum / totalWeight)
  }

  const getOverallAverage = () => {
    if (mockGrades.length === 0) return 0
    const average = mockGrades.reduce((acc, grade) => {
      return acc + (grade.grade / grade.maxGrade) * 100
    }, 0) / mockGrades.length
    return Math.round(average)
  }

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600'
    if (percentage >= 80) return 'text-primary'
    if (percentage >= 70) return 'text-accent'
    return 'text-destructive'
  }

  const overallAverage = getOverallAverage()

  return (
    <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold">Grades</h1>
        <p className="text-muted-foreground">Track your academic performance</p>
      </div>

      {/* Overall Performance */}
      <Card className="border-2 bg-primary/5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Award className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl">Overall Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-8">
            <div>
              <div className={cn('text-5xl font-bold', getGradeColor(overallAverage))}>
                {overallAverage}%
              </div>
              <p className="text-sm text-muted-foreground mt-2">Average Grade</p>
            </div>
            <div className="flex-1">
              <Progress value={overallAverage} className="h-3" />
              <div className="flex items-center gap-2 mt-3">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-600 font-medium">Performing well</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subject Breakdown */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Grades by Subject</h2>
        {subjects.map((subject) => {
          const subjectGrades = getSubjectGrades(subject)
          const average = calculateSubjectAverage(subject)

          return (
            <Card key={subject} className="border-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <CardTitle className="text-xl">{subject}</CardTitle>
                  </div>
                  <div className="text-right">
                    <div className={cn('text-3xl font-bold', getGradeColor(average))}>
                      {average}%
                    </div>
                    <p className="text-xs text-muted-foreground">Average</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Progress value={average} className="mb-6 h-2" />
                
                <div className="space-y-3">
                  {subjectGrades.map((grade) => {
                    const percentage = Math.round((grade.grade / grade.maxGrade) * 100)
                    return (
                      <div
                        key={grade.id}
                        className="flex items-center justify-between p-4 rounded-lg border border-border bg-card hover:shadow-sm transition-shadow"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{grade.assignment}</h4>
                            <Badge variant="outline" className="text-xs">
                              {grade.weight}% weight
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {new Date(grade.date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={cn('text-2xl font-bold', getGradeColor(percentage))}>
                            {percentage}%
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {grade.grade}/{grade.maxGrade}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Grade Scale */}
      <Card className="border-2 bg-muted/50">
        <CardHeader>
          <CardTitle className="text-lg">Grading Scale</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center text-green-800 font-bold">
                A
              </div>
              <div className="text-sm">
                <div className="font-medium">90-100%</div>
                <div className="text-muted-foreground">Excellent</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-800 font-bold">
                B
              </div>
              <div className="text-sm">
                <div className="font-medium">80-89%</div>
                <div className="text-muted-foreground">Good</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center text-orange-800 font-bold">
                C
              </div>
              <div className="text-sm">
                <div className="font-medium">70-79%</div>
                <div className="text-muted-foreground">Average</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-red-100 flex items-center justify-center text-red-800 font-bold">
                D
              </div>
              <div className="text-sm">
                <div className="font-medium">Below 70%</div>
                <div className="text-muted-foreground">Needs Improvement</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
