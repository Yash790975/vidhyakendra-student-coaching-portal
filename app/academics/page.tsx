'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'     
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useParams, useRouter } from 'next/navigation'
import { 
  TrendingUp, Award, Calendar, ChevronDown, ChevronUp, FileText, 
  Trophy, Target, BarChart3, Download, Printer, CheckCircle2, Users, 
  GraduationCap, BookOpen, Loader2, RefreshCcw, AlertCircle,
  ArrowLeft
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/auth-context'
import { examsApi, ExamSchedule, StudentExamResult } from '@/lib/api/exams'

// Aggregated structures for display
interface SubjectResult {
  subject: string
  subjectCode: string
  theoryMarks: number
  theoryTotal: number
  practicalMarks?: number
  practicalTotal?: number
  totalMarks: number
  totalPossible: number
  grade: string
  percentage: number
}

interface AggregatedExam {
  examId: string
  examName: string
  examType: string
  term: string
  conductedDate: string
  subjects: SubjectResult[]
  totalMarks: number
  totalPossible: number
  percentage: number
  overallGrade: string
  averageRank?: number
  attendance: number
}

interface YearSummary {
  academicYear: string
  className: string
  exams: AggregatedExam[]
  overallPercentage: number
  overallGrade: string
  status: 'completed' | 'ongoing'
}

// Grade calculation helper
function calculateGrade(percentage: number): string {
  if (percentage >= 90) return 'A+'
  if (percentage >= 80) return 'A'
  if (percentage >= 70) return 'B+'
  if (percentage >= 60) return 'B'
  if (percentage >= 50) return 'C+'
  if (percentage >= 40) return 'C'
  return 'F'
}

export default function AcademicsPage() {
  const { user } = useAuth()
  const [yearSummaries, setYearSummaries] = useState<YearSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedYear, setSelectedYear] = useState<string | null>(null)
  const [expandedExams, setExpandedExams] = useState<string[]>([])
   const router = useRouter()

  const toggleExam = (examId: string) => {
    setExpandedExams(prev => 
      prev.includes(examId) ? prev.filter(e => e !== examId) : [...prev, examId]
    )
  }

  const fetchAcademicData = async () => {
    if (!user?.studentId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Fetch all results for this student
      const resultsRes = await examsApi.getResultsByStudent(user.studentId)
      const resultsData: StudentExamResult[] = resultsRes.data || resultsRes.result || []

      if (!resultsData || resultsData.length === 0) {
        setYearSummaries([])
        setLoading(false)
        return
      }

      // Group by academic year
      const yearMap = new Map<string, { schedules: Map<string, ExamSchedule>, results: StudentExamResult[] }>()

      for (const result of resultsData) {
        const schedule = typeof result.exam_schedule_id === 'object' ? result.exam_schedule_id : null
        if (!schedule) continue

        const examMaster = typeof schedule.exam_id === 'object' ? schedule.exam_id : null
        if (!examMaster) continue

        const academicYear = examMaster.academic_year || user.academicYear || 'Unknown'
        
        if (!yearMap.has(academicYear)) {
          yearMap.set(academicYear, { schedules: new Map(), results: [] })
        }

        const yearData = yearMap.get(academicYear)!
        yearData.results.push(result)
        if (!yearData.schedules.has(schedule._id)) {
          yearData.schedules.set(schedule._id, schedule)
        }
      }

      // Build aggregated structure
      const summaries: YearSummary[] = []

      for (const [academicYear, { schedules, results }] of yearMap.entries()) {
        // Group results by exam_id
        const examMap = new Map<string, { exam: any, scheduleResults: Array<{ schedule: ExamSchedule, result: StudentExamResult }> }>()

        for (const result of results) {
          const schedule = typeof result.exam_schedule_id === 'object' ? result.exam_schedule_id : null
          if (!schedule) continue

          const examMaster = typeof schedule.exam_id === 'object' ? schedule.exam_id : null
          if (!examMaster) continue

          const examId = examMaster._id
          if (!examMap.has(examId)) {
            examMap.set(examId, { exam: examMaster, scheduleResults: [] })
          }
          examMap.get(examId)!.scheduleResults.push({ schedule, result })
        }

        // Build aggregated exams
        const aggregatedExams: AggregatedExam[] = []

        for (const [examId, { exam, scheduleResults }] of examMap.entries()) {
          const subjects: SubjectResult[] = []
          let totalMarks = 0
          let totalPossible = 0
          let rankSum = 0
          let rankCount = 0

          for (const { schedule, result } of scheduleResults) {
            if (result.is_absent) continue

            const subjectObj = typeof schedule.subject_id === 'object' ? schedule.subject_id : null
            const subjectName = subjectObj?.subject_name || 'Unknown Subject'
            const subjectCode = subjectObj?.subject_code || ''

            const theoryMarks = result.theory_marks_obtained || 0
            const practicalMarks = result.practical_marks_obtained
            const theoryTotal = schedule.theory_marks || schedule.total_marks
            const practicalTotal = schedule.practical_marks || 0
            const marks = result.total_marks_obtained || 0
            const possible = result.total_marks || schedule.total_marks

            totalMarks += marks
            totalPossible += possible

            if (result.rank) {
              rankSum += result.rank
              rankCount++
            }

            const percentage = possible > 0 ? (marks / possible) * 100 : 0

            subjects.push({
              subject: subjectName,
              subjectCode,
              theoryMarks,
              theoryTotal,
              practicalMarks,
              practicalTotal: practicalTotal > 0 ? practicalTotal : undefined,
              totalMarks: marks,
              totalPossible: possible,
              grade: result.grade || calculateGrade(percentage),
              percentage,
            })
          }

          if (subjects.length === 0) continue

          const overallPercentage = totalPossible > 0 ? (totalMarks / totalPossible) * 100 : 0

          aggregatedExams.push({
            examId,
            examName: exam.exam_name || 'Exam',
            examType: exam.exam_type || 'exam',
            term: exam.term || 'Term',
            conductedDate: exam.start_date || new Date().toISOString(),
            subjects,
            totalMarks,
            totalPossible,
            percentage: overallPercentage,
            overallGrade: calculateGrade(overallPercentage),
            averageRank: rankCount > 0 ? Math.round(rankSum / rankCount) : undefined,
            attendance: 100, // placeholder
          })
        }

        // Sort exams by date
        aggregatedExams.sort((a, b) => new Date(a.conductedDate).getTime() - new Date(b.conductedDate).getTime())

        // Calculate year overall
        const yearTotalMarks = aggregatedExams.reduce((sum, e) => sum + e.totalMarks, 0)
        const yearTotalPossible = aggregatedExams.reduce((sum, e) => sum + e.totalPossible, 0)
        const yearPercentage = yearTotalPossible > 0 ? (yearTotalMarks / yearTotalPossible) * 100 : 0

        // Determine class name
        const firstSchedule = Array.from(schedules.values())[0]
        const classObj = firstSchedule && typeof firstSchedule.class_id === 'object' ? firstSchedule.class_id : null
        const className = classObj?.class_name || user.className || 'Class'

        // Status: ongoing if this is current year
        const status: 'completed' | 'ongoing' = academicYear === user.academicYear ? 'ongoing' : 'completed'

        summaries.push({
          academicYear,
          className,
          exams: aggregatedExams,
          overallPercentage: yearPercentage,
          overallGrade: calculateGrade(yearPercentage),
          status,
        })
      }

      // Sort by year desc
      summaries.sort((a, b) => b.academicYear.localeCompare(a.academicYear))

      setYearSummaries(summaries)
      if (summaries.length > 0 && !selectedYear) {
        setSelectedYear(summaries[0].academicYear)
      }
    } catch (err: any) {
      console.error('Academic data fetch error:', err)
      setError(err.message || 'Failed to load academic data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAcademicData() }, [user])

  const selectedYearData = yearSummaries.find(y => y.academicYear === selectedYear)

  const getGradeColor = (grade: string) => {
    if (grade === 'A+') return 'from-green-600 to-green-700'
    if (grade === 'A') return 'from-green-500 to-green-600'
    if (grade === 'B+' || grade === 'B') return 'from-blue-500 to-blue-600'
    if (grade === 'C+' || grade === 'C') return 'from-[#F1AF37] to-[#D88931]'
    return 'from-red-500 to-red-600'
  }

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600'
    if (percentage >= 75) return 'text-blue-600'
    if (percentage >= 60) return 'text-[#F1AF37]'
    return 'text-red-600'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading academic records...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Academic Performance</h1>
            <p className="text-muted-foreground">Complete academic records and examination results</p>
          </div>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={fetchAcademicData} className="ml-4">
                <RefreshCcw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    )
  }

  if (yearSummaries.length === 0) {
    return (
      <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8 py-6">
        
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <Button
            variant="ghost"
            className="mb-4 text-black hover:bg-amber-600 border-2 border-amber-500"
            onClick={() => router.back()}
            // onClick={() => router.push('/dashboard')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
            <h1 className="text-3xl sm:text-4xl font-bold mb-2">Academic Performance</h1>
            <p className="text-muted-foreground">Complete academic records and examination results</p>
            
          </div>
          <Card className="border-2 border-dashed">
            <CardContent className="py-16 text-center">
              <FileText className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Academic Records</h3>
              <p className="text-muted-foreground mb-6">No exam results found for your account.</p>
              <Button onClick={fetchAcademicData}>
                <RefreshCcw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const currentYear = yearSummaries.find(y => y.status === 'ongoing') || yearSummaries[0]

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            // className="mb-4 text-black hover:bg-amber-600 border-2 border-blue-500"
            className="mb-4 border-2 border-[#1897C6]/30 text-[#1897C6] hover:bg-[#1897C6] hover:text-white bg-transparent"
            onClick={() => router.back()}
            // onClick={() => router.push('/dashboard')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-[#535359] mb-2">Academic Performance</h1>
              <p className="text-base text-[#9B9A94]">
                Complete academic records and examination results
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchAcademicData}
                disabled={loading}
                className="bg-transparent"
              >
                <RefreshCcw className={cn('h-4 w-4 mr-2', loading && 'animate-spin')} />
                Refresh
              </Button>
              <Button variant="outline" size="sm" className="border-2 border-[#1897C6]/30 text-[#1897C6] hover:bg-[#1897C6] hover:text-white bg-transparent">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </div>

        {/* Overall Summary Card */}
        <Card className="border-2 mb-8 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-[#1897C6] to-[#67BAC3] p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-16 w-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <GraduationCap className="h-10 w-10 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Student Academic Summary</h2>
                <p className="text-white/80 text-sm mt-1">Overall Performance Record</p>
              </div>
            </div>
          </div>
          
          <CardContent className="p-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
              <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200">
                <div className="h-14 w-14 rounded-xl bg-green-600 mx-auto mb-3 flex items-center justify-center">
                  <Award className="h-8 w-8 text-white" />
                </div>
                <div className="text-4xl font-bold text-green-700 mb-2">{currentYear.overallGrade}</div>
                <p className="text-sm font-semibold text-[#535359]">Current Grade</p>
                <p className="text-xs text-[#9B9A94] mt-1">{currentYear.academicYear}</p>
              </div>

              <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-[#1897C6]/10 to-[#67BAC3]/10 border-2 border-[#1897C6]/30">
                <div className="h-14 w-14 rounded-xl bg-[#1897C6] mx-auto mb-3 flex items-center justify-center">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <div className="text-4xl font-bold text-[#1897C6] mb-2">{Math.round(currentYear.overallPercentage)}%</div>
                <p className="text-sm font-semibold text-[#535359]">Overall Percentage</p>
                <p className="text-xs text-[#9B9A94] mt-1">{currentYear.className}</p>
              </div>

              <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-[#F1AF37]/10 to-[#D88931]/10 border-2 border-[#F1AF37]/30">
                <div className="h-14 w-14 rounded-xl bg-[#F1AF37] mx-auto mb-3 flex items-center justify-center">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <div className="text-4xl font-bold text-[#D87331] mb-2">{currentYear.exams.length}</div>
                <p className="text-sm font-semibold text-[#535359]">Exams This Year</p>
                <p className="text-xs text-[#9B9A94] mt-1">{currentYear.academicYear}</p>
              </div>

              <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200">
                <div className="h-14 w-14 rounded-xl bg-purple-600 mx-auto mb-3 flex items-center justify-center">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
                <div className="text-4xl font-bold text-purple-700 mb-2">{yearSummaries.length}</div>
                <p className="text-sm font-semibold text-[#535359]">Academic Years</p>
                <p className="text-xs text-[#9B9A94] mt-1">Complete Record</p>
              </div>
            </div>

            {/* Performance Trend */}
            {yearSummaries.length > 1 && (
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#FEFEFE] to-[#DDD2C1]/10 border-2 border-[#DDD2C1]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-[#535359] flex items-center gap-2 text-lg">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    Academic Progress Trend
                  </h3>
                </div>
                <div className="flex items-end justify-between gap-2 sm:gap-4 overflow-x-auto pb-2">
                  {yearSummaries.slice().reverse().map((year, idx) => {
                    const isCurrent = year.status === 'ongoing'
                    return (
                      <div key={year.academicYear} className="flex flex-col items-center min-w-[90px]">
                        <div 
                          className={cn(
                            "relative w-full rounded-t-xl transition-all",
                            isCurrent ? "bg-gradient-to-t from-[#1897C6] to-[#67BAC3]" : "bg-gradient-to-t from-[#DDD2C1] to-[#9B9A94]"
                          )}
                          style={{ height: `${Math.max(Math.round(year.overallPercentage), 20)}px` }}
                        >
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 font-bold text-sm text-[#535359] whitespace-nowrap">
                            {Math.round(year.overallPercentage)}%
                          </div>
                        </div>
                        <div className="mt-3 text-center">
                          <p className="text-xs font-bold text-[#535359]">{year.className.replace('Grade ', '').replace('th', '')}</p>
                          <p className="text-[10px] text-[#9B9A94]">{year.academicYear}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Year Selector */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#535359] mb-4 flex items-center gap-2">
            <Calendar className="h-6 w-6 text-[#1897C6]" />
            Select Academic Year
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {yearSummaries.map((year) => (
              <button
                key={year.academicYear}
                onClick={() => setSelectedYear(year.academicYear)}
                className={cn(
                  'p-4 rounded-2xl border-2 text-left transition-all hover:shadow-md',
                  selectedYear === year.academicYear
                    ? 'bg-gradient-to-br from-[#1897C6] to-[#67BAC3] text-white border-[#1897C6] shadow-lg scale-105'
                    : 'bg-card text-[#535359] border-[#DDD2C1] hover:border-[#1897C6]'
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold">{year.academicYear}</span>
                  {year.status === 'ongoing' && (
                    <span className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full font-semibold",
                      selectedYear === year.academicYear ? "bg-white/20" : "bg-[#1897C6]/10 text-[#1897C6]"
                    )}>
                      Current
                    </span>
                  )}
                </div>
                <p className={cn(
                  "text-xs font-semibold mb-1",
                  selectedYear === year.academicYear ? "text-white/90" : "text-[#9B9A94]"
                )}>
                  {year.className}
                </p>
                <div className="flex items-center justify-between">
                  <span className={cn(
                    "text-lg font-bold",
                    selectedYear === year.academicYear ? "text-white" : "text-[#1897C6]"
                  )}>
                    {year.overallGrade}
                  </span>
                  <span className={cn(
                    "text-xs font-semibold",
                    selectedYear === year.academicYear ? "text-white/80" : "text-[#9B9A94]"
                  )}>
                    {Math.round(year.overallPercentage)}%
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Year Details */}
        {selectedYearData && (
          <div className="space-y-6">
            {/* Year Overview Card */}
            <Card className="border-2 shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-[#F1AF37]/20 to-[#D88931]/20 p-6 border-b-2 border-[#F1AF37]/30">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#F1AF37] to-[#D88931] flex items-center justify-center shadow-md">
                      <Calendar className="h-9 w-9 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-2xl font-bold text-[#535359]">
                          {selectedYearData.academicYear}
                        </h3>
                        {selectedYearData.status === 'ongoing' && (
                          <Badge className="bg-gradient-to-r from-[#1897C6] to-[#67BAC3] text-white border-0 font-semibold">
                            Current Year
                          </Badge>
                        )}
                      </div>
                      <p className="text-base font-semibold text-[#9B9A94]">{selectedYearData.className} • Overall Performance</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="text-center px-6 py-4 rounded-2xl bg-white border-2 border-[#1897C6]/30 shadow-sm">
                      <div className={cn(
                        "text-3xl font-bold bg-gradient-to-r bg-clip-text text-transparent mb-1",
                        getGradeColor(selectedYearData.overallGrade)
                      )}>
                        {selectedYearData.overallGrade}
                      </div>
                      <p className="text-sm font-bold text-[#1897C6]">{Math.round(selectedYearData.overallPercentage)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Examination Results */}
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-[#535359] flex items-center gap-2">
                <FileText className="h-7 w-7 text-[#1897C6]" />
                Examination Results
              </h3>

              {selectedYearData.exams.length === 0 ? (
                <Card className="border-2 border-dashed">
                  <CardContent className="py-12 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
                    <p className="text-muted-foreground">No exam results for this year</p>
                  </CardContent>
                </Card>
              ) : (
                selectedYearData.exams.map((exam) => {
                  const isExpanded = expandedExams.includes(exam.examId)
                  const colorClasses = {
                    bg: 'from-blue-50 to-blue-100',
                    border: 'border-blue-300',
                    text: 'text-blue-700',
                    icon: 'bg-blue-600'
                  }

                  return (
                    <Card key={exam.examId} className="border-2 shadow-md overflow-hidden">
                      <div className={cn('bg-gradient-to-r p-5 border-b-2', colorClasses.bg, colorClasses.border)}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-4 flex-1">
                            <div className={cn('h-16 w-16 rounded-2xl flex items-center justify-center shadow-md', colorClasses.icon)}>
                              <FileText className="h-9 w-9 text-white" />
                            </div>
                            <div className="flex-1">
                              <h4 className={cn('text-xl font-bold mb-1', colorClasses.text)}>{exam.examName}</h4>
                              <div className="flex flex-wrap items-center gap-3 text-sm">
                                <Badge className="bg-white border-2 border-[#DDD2C1] text-[#535359] font-semibold capitalize">
                                  {exam.examType.replace('_', ' ')}
                                </Badge>
                                <Badge className="bg-white border-2 border-[#DDD2C1] text-[#535359] font-semibold">
                                  {exam.term}
                                </Badge>
                                <span className="flex items-center gap-1 text-[#9B9A94] font-medium">
                                  <Calendar className="h-4 w-4" />
                                  {new Date(exam.conductedDate).toLocaleDateString('en-IN', { 
                                    day: 'numeric', 
                                    month: 'long', 
                                    year: 'numeric' 
                                  })}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-3 bg-white rounded-xl p-3 border-2 border-[#DDD2C1] shadow-sm">
                              <div className="text-center px-3">
                                <div className="text-3xl font-bold text-[#1897C6]">{Math.round(exam.percentage)}%</div>
                                <p className="text-xs text-[#9B9A94] font-semibold">Percentage</p>
                              </div>
                              <Separator orientation="vertical" className="h-12" />
                              <div className="text-center px-3">
                                <div className={cn(
                                  "text-2xl font-bold bg-gradient-to-r bg-clip-text text-transparent",
                                  getGradeColor(exam.overallGrade)
                                )}>
                                  {exam.overallGrade}
                                </div>
                                <p className="text-xs text-[#9B9A94] font-semibold">Grade</p>
                              </div>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => toggleExam(exam.examId)}
                              className="flex-shrink-0 rounded-xl hover:bg-white/50"
                            >
                              {isExpanded ? <ChevronUp className="h-6 w-6" /> : <ChevronDown className="h-6 w-6" />}
                            </Button>
                          </div>
                        </div>
                      </div>

                      {isExpanded && (
                        <CardContent className="p-6 bg-gradient-to-br from-white to-[#FEFEFE]">
                          {/* Quick Stats */}
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                            <div className="text-center p-5 rounded-xl bg-gradient-to-br from-[#1897C6]/5 to-[#67BAC3]/5 border-2 border-[#1897C6]/20">
                              <BookOpen className="h-8 w-8 text-[#1897C6] mx-auto mb-2" />
                              <div className="text-2xl font-bold text-[#1897C6]">{exam.totalMarks}</div>
                              <p className="text-xs text-[#9B9A94] mt-1 font-semibold">Total Obtained</p>
                              <p className="text-[10px] text-[#9B9A94]">out of {exam.totalPossible}</p>
                            </div>
                            <div className="text-center p-5 rounded-xl bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200">
                              <Target className="h-8 w-8 text-green-600 mx-auto mb-2" />
                              <div className="text-2xl font-bold text-green-600">{Math.round(exam.percentage)}%</div>
                              <p className="text-xs text-[#9B9A94] mt-1 font-semibold">Score</p>
                              <Badge className="mt-1 bg-green-600 text-white border-0 text-[10px] font-bold">{exam.overallGrade}</Badge>
                            </div>
                            <div className="text-center p-5 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 col-span-2 sm:col-span-1">
                              <CheckCircle2 className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                              <div className="text-2xl font-bold text-blue-600">{exam.subjects.length}</div>
                              <p className="text-xs text-[#9B9A94] mt-1 font-semibold">Subjects</p>
                              <Badge className="mt-1 bg-blue-600 text-white border-0 text-[10px] font-bold">Complete</Badge>
                            </div>
                          </div>

                          {/* Subject-wise Performance */}
                          <div className="space-y-3">
                            <h5 className="text-lg font-bold text-[#535359] flex items-center gap-2 mb-4">
                              <BarChart3 className="h-5 w-5 text-[#1897C6]" />
                              Subject-wise Performance Report
                            </h5>
                            
                            <div className="space-y-3">
                              {exam.subjects.map((subject, idx) => (
                                <div 
                                  key={idx} 
                                  className="p-5 rounded-2xl border-2 border-[#DDD2C1] bg-white hover:shadow-md transition-all"
                                >
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex-1">
                                      <div className="flex items-center gap-3 mb-3">
                                        <div className="h-10 w-10 rounded-lg bg-[#1897C6]/10 flex items-center justify-center font-bold text-[#1897C6]">
                                          {idx + 1}
                                        </div>
                                        <div>
                                          <h6 className="font-bold text-[#535359] text-base">{subject.subject}</h6>
                                          {subject.subjectCode && (
                                            <p className="text-xs text-[#9B9A94] font-medium">{subject.subjectCode}</p>
                                          )}
                                        </div>
                                      </div>
                                      
                                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                                        <div className="p-3 rounded-lg bg-[#FEFEFE] border border-[#DDD2C1]">
                                          <p className="text-xs text-[#9B9A94] font-semibold mb-1">Theory</p>
                                          <p className="text-lg font-bold text-[#535359]">
                                            {subject.theoryMarks}/{subject.theoryTotal}
                                          </p>
                                        </div>
                                        {subject.practicalMarks !== undefined && subject.practicalTotal !== undefined && (
                                          <div className="p-3 rounded-lg bg-[#FEFEFE] border border-[#DDD2C1]">
                                            <p className="text-xs text-[#9B9A94] font-semibold mb-1">Practical</p>
                                            <p className="text-lg font-bold text-[#535359]">
                                              {subject.practicalMarks}/{subject.practicalTotal}
                                            </p>
                                          </div>
                                        )}
                                        <div className="p-3 rounded-lg bg-[#1897C6]/5 border border-[#1897C6]/30">
                                          <p className="text-xs text-[#9B9A94] font-semibold mb-1">Total</p>
                                          <p className="text-lg font-bold text-[#1897C6]">
                                            {subject.totalMarks}/{subject.totalPossible}
                                          </p>
                                        </div>
                                        <div className="p-3 rounded-lg bg-green-50 border border-green-200">
                                          <p className="text-xs text-[#9B9A94] font-semibold mb-1">Grade</p>
                                          <p className={cn(
                                            "text-lg font-bold bg-gradient-to-r bg-clip-text text-transparent",
                                            getGradeColor(subject.grade)
                                          )}>
                                            {subject.grade}
                                          </p>
                                        </div>
                                      </div>

                                      <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="font-semibold text-[#535359]">Performance</span>
                                          <span className={cn(
                                            "font-bold",
                                            getPercentageColor(subject.percentage)
                                          )}>
                                            {subject.percentage.toFixed(1)}%
                                          </span>
                                        </div>
                                        <Progress 
                                          value={subject.percentage} 
                                          className="h-2.5 rounded-full"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}



















































































// 'use client'

// import { useState } from 'react'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge'
// import { Button } from '@/components/ui/button'
// import { Progress } from '@/components/ui/progress'
// import { Separator } from '@/components/ui/separator'
// import { mockAcademicResults } from '@/lib/mock-data'
// import { 
//   TrendingUp, 
//   Award, 
//   Calendar,    
//   ChevronDown, 
//   ChevronUp, 
//   FileText, 
//   Trophy, 
//   Target, 
//   BarChart3,
//   Download,
//   Printer,
//   CheckCircle2,
//   Users,
//   GraduationCap,
//   BookOpen
// } from 'lucide-react'
// import { cn } from '@/lib/utils'

// export default function AcademicsPage() {
//   const [selectedYear, setSelectedYear] = useState(mockAcademicResults[0].academicYear)
//   const [expandedExams, setExpandedExams] = useState<string[]>([])

//   const toggleExam = (examId: string) => {
//     setExpandedExams(prev => 
//       prev.includes(examId) ? prev.filter(e => e !== examId) : [...prev, examId]
//     )
//   }

//   const getGradeColor = (grade: string) => {
//     if (grade === 'A+') return 'from-green-600 to-green-700'
//     if (grade === 'A') return 'from-green-500 to-green-600'
//     if (grade === 'B+' || grade === 'B') return 'from-blue-500 to-blue-600'
//     if (grade === 'C+' || grade === 'C') return 'from-[#F1AF37] to-[#D88931]'
//     return 'from-red-500 to-red-600'
//   }

//   const getPercentageColor = (percentage: number) => {
//     if (percentage >= 90) return 'text-green-600'
//     if (percentage >= 75) return 'text-blue-600'
//     if (percentage >= 60) return 'text-[#F1AF37]'
//     return 'text-red-600'
//   }

//   const selectedYearData = mockAcademicResults.find(y => y.academicYear === selectedYear)

//   return (
//     <div className="min-h-screen bg-background">
//       <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
//         {/* Header */}
//         <div className="mb-8">
//           <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
//             <div>
//               <h1 className="text-3xl sm:text-4xl font-bold text-[#535359] mb-2">Academic Performance</h1>
//               <p className="text-base text-[#9B9A94]">
//                 Complete academic records and examination results
//               </p>
//             </div>
//             <div className="flex items-center gap-2">
//               <Button variant="outline" size="sm" className="border-2 border-[#1897C6]/30 text-[#1897C6] hover:bg-[#1897C6] hover:text-white bg-transparent">
//                 <Download className="h-4 w-4 mr-2" />
//                 Download Report
//               </Button>
//               <Button variant="outline" size="sm" className="border-2 border-[#9B9A94]/30 text-[#535359] hover:bg-[#535359] hover:text-white bg-transparent">
//                 <Printer className="h-4 w-4 mr-2" />
//                 Print
//               </Button>
//             </div>
//           </div>
//         </div>

//         {/* Overall Summary Card */}
//         <Card className="border-2 mb-8 shadow-lg overflow-hidden">
//           <div className="bg-gradient-to-r from-[#1897C6] to-[#67BAC3] p-6 text-white">
//             <div className="flex items-center gap-3 mb-4">
//               <div className="h-16 w-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
//                 <GraduationCap className="h-10 w-10 text-white" />
//               </div>
//               <div>
//                 <h2 className="text-2xl font-bold">Student Academic Summary</h2>
//                 <p className="text-white/80 text-sm mt-1">Overall Performance Record</p>
//               </div>
//             </div>
//           </div>
          
//           <CardContent className="p-6">
//             <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
//               <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200">
//                 <div className="h-14 w-14 rounded-xl bg-green-600 mx-auto mb-3 flex items-center justify-center">
//                   <Award className="h-8 w-8 text-white" />
//                 </div>
//                 <div className="text-4xl font-bold text-green-700 mb-2">{mockAcademicResults[0].overallGrade}</div>
//                 <p className="text-sm font-semibold text-[#535359]">Current Grade</p>
//                 <p className="text-xs text-[#9B9A94] mt-1">{mockAcademicResults[0].academicYear}</p>
//               </div>

//               <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-[#1897C6]/10 to-[#67BAC3]/10 border-2 border-[#1897C6]/30">
//                 <div className="h-14 w-14 rounded-xl bg-[#1897C6] mx-auto mb-3 flex items-center justify-center">
//                   <Target className="h-8 w-8 text-white" />
//                 </div>
//                 <div className="text-4xl font-bold text-[#1897C6] mb-2">{mockAcademicResults[0].overallPercentage}%</div>
//                 <p className="text-sm font-semibold text-[#535359]">Overall Percentage</p>
//                 <p className="text-xs text-[#9B9A94] mt-1">{mockAcademicResults[0].class}</p>
//               </div>

//               <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-[#F1AF37]/10 to-[#D88931]/10 border-2 border-[#F1AF37]/30">
//                 <div className="h-14 w-14 rounded-xl bg-[#F1AF37] mx-auto mb-3 flex items-center justify-center">
//                   <Trophy className="h-8 w-8 text-white" />
//                 </div>
//                 <div className="text-4xl font-bold text-[#D87331] mb-2">#{mockAcademicResults[0].overallRank}</div>
//                 <p className="text-sm font-semibold text-[#535359]">Class Rank</p>
//                 <p className="text-xs text-[#9B9A94] mt-1">Out of 120</p>
//               </div>

//               <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-200">
//                 <div className="h-14 w-14 rounded-xl bg-purple-600 mx-auto mb-3 flex items-center justify-center">
//                   <BarChart3 className="h-8 w-8 text-white" />
//                 </div>
//                 <div className="text-4xl font-bold text-purple-700 mb-2">{mockAcademicResults.length}</div>
//                 <p className="text-sm font-semibold text-[#535359]">Academic Years</p>
//                 <p className="text-xs text-[#9B9A94] mt-1">Complete Record</p>
//               </div>
//             </div>

//             {/* Performance Trend */}
//             <div className="p-5 rounded-2xl bg-gradient-to-br from-[#FEFEFE] to-[#DDD2C1]/10 border-2 border-[#DDD2C1]">
//               <div className="flex items-center justify-between mb-4">
//                 <h3 className="font-bold text-[#535359] flex items-center gap-2 text-lg">
//                   <TrendingUp className="h-5 w-5 text-green-600" />
//                   Academic Progress Trend
//                 </h3>
//                 <Badge className="bg-green-100 text-green-700 border-2 border-green-300 font-semibold">
//                   <TrendingUp className="h-3 w-3 mr-1" />
//                   Improving
//                 </Badge>
//               </div>
//               <div className="flex items-end justify-between gap-2 sm:gap-4 overflow-x-auto pb-2">
//                 {mockAcademicResults.slice().reverse().map((year, idx) => {
//                   const isCurrent = idx === mockAcademicResults.length - 1
//                   return (
//                     <div key={year.academicYear} className="flex flex-col items-center min-w-[90px]">
//                       <div 
//                         className={cn(
//                           "relative w-full rounded-t-xl transition-all",
//                           isCurrent ? "bg-gradient-to-t from-[#1897C6] to-[#67BAC3]" : "bg-gradient-to-t from-[#DDD2C1] to-[#9B9A94]"
//                         )}
//                         style={{ height: `${year.overallPercentage}px` }}
//                       >
//                         <div className="absolute -top-8 left-1/2 -translate-x-1/2 font-bold text-sm text-[#535359] whitespace-nowrap">
//                           {year.overallPercentage}%
//                         </div>
//                       </div>
//                       <div className="mt-3 text-center">
//                         <p className="text-xs font-bold text-[#535359]">{year.class.replace('Grade ', 'Gr.')}</p>
//                         <p className="text-[10px] text-[#9B9A94]">{year.academicYear.split('-')[0]}</p>
//                       </div>
//                     </div>
//                   )
//                 })}
//               </div>
//             </div>
//           </CardContent>
//         </Card>

//         {/* Year Selector */}
//         <div className="mb-6">
//           <h2 className="text-xl font-bold text-[#535359] mb-4 flex items-center gap-2">
//             <Calendar className="h-6 w-6 text-[#1897C6]" />
//             Select Academic Year
//           </h2>
//           <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
//             {mockAcademicResults.map((year) => (
//               <button
//                 key={year.academicYear}
//                 onClick={() => setSelectedYear(year.academicYear)}
//                 className={cn(
//                   'p-4 rounded-2xl border-2 text-left transition-all hover:shadow-md',
//                   selectedYear === year.academicYear
//                     ? 'bg-gradient-to-br from-[#1897C6] to-[#67BAC3] text-white border-[#1897C6] shadow-lg scale-105'
//                     : 'bg-card text-[#535359] border-[#DDD2C1] hover:border-[#1897C6]'
//                 )}
//               >
//                 <div className="flex items-center justify-between mb-2">
//                   <span className="text-sm font-bold">{year.academicYear}</span>
//                   {year.status === 'ongoing' && (
//                     <span className={cn(
//                       "text-[10px] px-2 py-0.5 rounded-full font-semibold",
//                       selectedYear === year.academicYear ? "bg-white/20" : "bg-[#1897C6]/10 text-[#1897C6]"
//                     )}>
//                       Current
//                     </span>
//                   )}
//                 </div>
//                 <p className={cn(
//                   "text-xs font-semibold mb-1",
//                   selectedYear === year.academicYear ? "text-white/90" : "text-[#9B9A94]"
//                 )}>
//                   {year.class}
//                 </p>
//                 <div className="flex items-center justify-between">
//                   <span className={cn(
//                     "text-lg font-bold",
//                     selectedYear === year.academicYear ? "text-white" : "text-[#1897C6]"
//                   )}>
//                     {year.overallGrade}
//                   </span>
//                   <span className={cn(
//                     "text-xs font-semibold",
//                     selectedYear === year.academicYear ? "text-white/80" : "text-[#9B9A94]"
//                   )}>
//                     {year.overallPercentage}%
//                   </span>
//                 </div>
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* Selected Year Details */}
//         {selectedYearData && (
//           <div className="space-y-6">
//             {/* Year Overview Card */}
//             <Card className="border-2 shadow-md overflow-hidden">
//               <div className="bg-gradient-to-r from-[#F1AF37]/20 to-[#D88931]/20 p-6 border-b-2 border-[#F1AF37]/30">
//                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                   <div className="flex items-center gap-4">
//                     <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#F1AF37] to-[#D88931] flex items-center justify-center shadow-md">
//                       <Calendar className="h-9 w-9 text-white" />
//                     </div>
//                     <div>
//                       <div className="flex items-center gap-2 mb-1">
//                         <h3 className="text-2xl font-bold text-[#535359]">
//                           {selectedYearData.academicYear}
//                         </h3>
//                         {selectedYearData.status === 'ongoing' && (
//                           <Badge className="bg-gradient-to-r from-[#1897C6] to-[#67BAC3] text-white border-0 font-semibold">
//                             Current Year
//                           </Badge>
//                         )}
//                       </div>
//                       <p className="text-base font-semibold text-[#9B9A94]">{selectedYearData.class} • Overall Performance</p>
//                     </div>
//                   </div>
                  
//                   <div className="flex items-center gap-3">
//                     <div className="text-center px-6 py-4 rounded-2xl bg-white border-2 border-[#1897C6]/30 shadow-sm">
//                       <div className={cn(
//                         "text-3xl font-bold bg-gradient-to-r bg-clip-text text-transparent mb-1",
//                         getGradeColor(selectedYearData.overallGrade)
//                       )}>
//                         {selectedYearData.overallGrade}
//                       </div>
//                       <p className="text-sm font-bold text-[#1897C6]">{selectedYearData.overallPercentage}%</p>
//                     </div>
//                     <div className="text-center px-6 py-4 rounded-2xl bg-white border-2 border-[#F1AF37]/30 shadow-sm">
//                       <div className="text-3xl font-bold text-[#D87331] mb-1">#{selectedYearData.overallRank}</div>
//                       <p className="text-xs font-semibold text-[#9B9A94]">Class Rank</p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </Card>

//             {/* Examination Results */}
//             <div className="space-y-4">
//               <h3 className="text-2xl font-bold text-[#535359] flex items-center gap-2">
//                 <FileText className="h-7 w-7 text-[#1897C6]" />
//                 Examination Results
//               </h3>

//               {[
//                 { exam: selectedYearData.quarterlyExam, color: 'blue', label: 'Quarterly' },
//                 { exam: selectedYearData.halfYearlyExam, color: 'purple', label: 'Half-Yearly' },
//                 { exam: selectedYearData.yearlyExam, color: 'green', label: 'Annual' }
//               ].map(({ exam, color, label }) => {
//                 if (!exam) return null
                
//                 const isExpanded = expandedExams.includes(exam.examId)
//                 const colorClasses = {
//                   blue: { bg: 'from-blue-50 to-blue-100', border: 'border-blue-300', text: 'text-blue-700', icon: 'bg-blue-600' },
//                   purple: { bg: 'from-purple-50 to-purple-100', border: 'border-purple-300', text: 'text-purple-700', icon: 'bg-purple-600' },
//                   green: { bg: 'from-green-50 to-green-100', border: 'border-green-300', text: 'text-green-700', icon: 'bg-green-600' }
//                 }[color]
                
//                 return (
//                   <Card key={exam.examId} className="border-2 shadow-md overflow-hidden">
//                     <div className={cn('bg-gradient-to-r p-5 border-b-2', colorClasses.bg, colorClasses.border)}>
//                       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                         <div className="flex items-center gap-4 flex-1">
//                           <div className={cn('h-16 w-16 rounded-2xl flex items-center justify-center shadow-md', colorClasses.icon)}>
//                             <FileText className="h-9 w-9 text-white" />
//                           </div>
//                           <div className="flex-1">
//                             <h4 className={cn('text-xl font-bold mb-1', colorClasses.text)}>{exam.examName}</h4>
//                             <div className="flex flex-wrap items-center gap-3 text-sm">
//                               <Badge className="bg-white border-2 border-[#DDD2C1] text-[#535359] font-semibold">
//                                 {exam.term}
//                               </Badge>
//                               <span className="flex items-center gap-1 text-[#9B9A94] font-medium">
//                                 <Calendar className="h-4 w-4" />
//                                 {new Date(exam.conductedDate).toLocaleDateString('en-IN', { 
//                                   day: 'numeric', 
//                                   month: 'long', 
//                                   year: 'numeric' 
//                                 })}
//                               </span>
//                             </div>
//                           </div>
//                         </div>
                        
//                         <div className="flex items-center gap-3">
//                           <div className="flex items-center gap-3 bg-white rounded-xl p-3 border-2 border-[#DDD2C1] shadow-sm">
//                             <div className="text-center px-3">
//                               <div className="text-3xl font-bold text-[#1897C6]">{exam.percentage}%</div>
//                               <p className="text-xs text-[#9B9A94] font-semibold">Percentage</p>
//                             </div>
//                             <Separator orientation="vertical" className="h-12" />
//                             <div className="text-center px-3">
//                               <div className={cn(
//                                 "text-2xl font-bold bg-gradient-to-r bg-clip-text text-transparent",
//                                 getGradeColor(exam.grade)
//                               )}>
//                                 {exam.grade}
//                               </div>
//                               <p className="text-xs text-[#9B9A94] font-semibold">Grade</p>
//                             </div>
//                             <Separator orientation="vertical" className="h-12" />
//                             <div className="text-center px-3">
//                               <div className="text-2xl font-bold text-[#D87331]">#{exam.rank}</div>
//                               <p className="text-xs text-[#9B9A94] font-semibold">Rank</p>
//                             </div>
//                           </div>
//                           <Button 
//                             variant="ghost" 
//                             size="icon"
//                             onClick={() => toggleExam(exam.examId)}
//                             className="flex-shrink-0 rounded-xl hover:bg-white/50"
//                           >
//                             {isExpanded ? <ChevronUp className="h-6 w-6" /> : <ChevronDown className="h-6 w-6" />}
//                           </Button>
//                         </div>
//                       </div>
//                     </div>

//                     {isExpanded && (
//                       <CardContent className="p-6 bg-gradient-to-br from-white to-[#FEFEFE]">
//                         {/* Quick Stats */}
//                         <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
//                           <div className="text-center p-5 rounded-xl bg-gradient-to-br from-[#1897C6]/5 to-[#67BAC3]/5 border-2 border-[#1897C6]/20">
//                             <BookOpen className="h-8 w-8 text-[#1897C6] mx-auto mb-2" />
//                             <div className="text-2xl font-bold text-[#1897C6]">{exam.totalMarks}</div>
//                             <p className="text-xs text-[#9B9A94] mt-1 font-semibold">Total Obtained</p>
//                             <p className="text-[10px] text-[#9B9A94]">out of {exam.totalPossible}</p>
//                           </div>
//                           <div className="text-center p-5 rounded-xl bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-200">
//                             <Target className="h-8 w-8 text-green-600 mx-auto mb-2" />
//                             <div className="text-2xl font-bold text-green-600">{exam.percentage}%</div>
//                             <p className="text-xs text-[#9B9A94] mt-1 font-semibold">Score</p>
//                             <Badge className="mt-1 bg-green-600 text-white border-0 text-[10px] font-bold">{exam.grade}</Badge>
//                           </div>
//                           <div className="text-center p-5 rounded-xl bg-gradient-to-br from-[#F1AF37]/10 to-[#D88931]/10 border-2 border-[#F1AF37]/30">
//                             <Trophy className="h-8 w-8 text-[#D87331] mx-auto mb-2" />
//                             <div className="text-2xl font-bold text-[#D87331]">#{exam.rank}</div>
//                             <p className="text-xs text-[#9B9A94] mt-1 font-semibold">Class Rank</p>
//                             <p className="text-[10px] text-[#9B9A94]">out of {exam.totalStudents}</p>
//                           </div>
//                           <div className="text-center p-5 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200">
//                             <CheckCircle2 className="h-8 w-8 text-blue-600 mx-auto mb-2" />
//                             <div className="text-2xl font-bold text-blue-600">{exam.attendance}%</div>
//                             <p className="text-xs text-[#9B9A94] mt-1 font-semibold">Attendance</p>
//                             <Badge className="mt-1 bg-blue-600 text-white border-0 text-[10px] font-bold">Regular</Badge>
//                           </div>
//                         </div>

//                         {/* Subject-wise Performance */}
//                         <div className="space-y-3">
//                           <h5 className="text-lg font-bold text-[#535359] flex items-center gap-2 mb-4">
//                             <BarChart3 className="h-5 w-5 text-[#1897C6]" />
//                             Subject-wise Performance Report
//                           </h5>
                          
//                           <div className="space-y-3">
//                             {exam.subjects.map((subject, idx) => (
//                               <div 
//                                 key={idx} 
//                                 className="p-5 rounded-2xl border-2 border-[#DDD2C1] bg-white hover:shadow-md transition-all"
//                               >
//                                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                                   <div className="flex-1">
//                                     <div className="flex items-center gap-3 mb-3">
//                                       <div className="h-10 w-10 rounded-lg bg-[#1897C6]/10 flex items-center justify-center font-bold text-[#1897C6]">
//                                         {idx + 1}
//                                       </div>
//                                       <div>
//                                         <h6 className="font-bold text-[#535359] text-base">{subject.subject}</h6>
//                                         <p className="text-xs text-[#9B9A94] font-medium">{subject.remarks}</p>
//                                       </div>
//                                     </div>
                                    
//                                     <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
//                                       <div className="p-3 rounded-lg bg-[#FEFEFE] border border-[#DDD2C1]">
//                                         <p className="text-xs text-[#9B9A94] font-semibold mb-1">Theory</p>
//                                         <p className="text-lg font-bold text-[#535359]">
//                                           {subject.theoryMarks}/{subject.theoryTotal}
//                                         </p>
//                                       </div>
//                                       {subject.practicalMarks !== undefined && (
//                                         <div className="p-3 rounded-lg bg-[#FEFEFE] border border-[#DDD2C1]">
//                                           <p className="text-xs text-[#9B9A94] font-semibold mb-1">Practical</p>
//                                           <p className="text-lg font-bold text-[#535359]">
//                                             {subject.practicalMarks}/{subject.practicalTotal}
//                                           </p>
//                                         </div>
//                                       )}
//                                       <div className="p-3 rounded-lg bg-[#1897C6]/5 border border-[#1897C6]/30">
//                                         <p className="text-xs text-[#9B9A94] font-semibold mb-1">Total</p>
//                                         <p className="text-lg font-bold text-[#1897C6]">
//                                           {subject.totalMarks}/{subject.totalPossible}
//                                         </p>
//                                       </div>
//                                       <div className="p-3 rounded-lg bg-green-50 border border-green-200">
//                                         <p className="text-xs text-[#9B9A94] font-semibold mb-1">Grade</p>
//                                         <p className={cn(
//                                           "text-lg font-bold bg-gradient-to-r bg-clip-text text-transparent",
//                                           getGradeColor(subject.grade)
//                                         )}>
//                                           {subject.grade}
//                                         </p>
//                                       </div>
//                                     </div>

//                                     <div className="space-y-1.5">
//                                       <div className="flex items-center justify-between text-xs">
//                                         <span className="font-semibold text-[#535359]">Performance</span>
//                                         <span className={cn(
//                                           "font-bold",
//                                           getPercentageColor((subject.totalMarks / subject.totalPossible) * 100)
//                                         )}>
//                                           {((subject.totalMarks / subject.totalPossible) * 100).toFixed(1)}%
//                                         </span>
//                                       </div>
//                                       <Progress 
//                                         value={(subject.totalMarks / subject.totalPossible) * 100} 
//                                         className="h-2.5 rounded-full"
//                                       />
//                                     </div>
//                                   </div>
//                                 </div>
//                               </div>
//                             ))}
//                           </div>
//                         </div>

//                         {/* Teacher's Remarks */}
//                         <div className="mt-6 p-5 rounded-2xl bg-gradient-to-br from-[#F1AF37]/5 to-[#D88931]/5 border-2 border-[#F1AF37]/30">
//                           <div className="flex items-start gap-3">
//                             <div className="h-10 w-10 rounded-lg bg-[#F1AF37]/20 flex items-center justify-center flex-shrink-0">
//                               <Users className="h-5 w-5 text-[#D87331]" />
//                             </div>
//                             <div className="flex-1">
//                               <h6 className="font-bold text-[#535359] mb-2">Class Teacher's Remarks</h6>
//                               <p className="text-sm text-[#9B9A94] leading-relaxed">{exam.remarks}</p>
//                             </div>
//                           </div>
//                         </div>
//                       </CardContent>
//                     )}
//                   </Card>
//                 )
//               })}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }
