'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CheckCircle2, XCircle, Clock, AlertCircle, Calendar as CalendarIcon, TrendingUp, ChevronDown, ChevronUp, Loader2, RefreshCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/lib/auth-context'
import { attendanceApi, AttendanceRecord } from '@/lib/api/attendance'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface MonthlyStats {
  month: string
  year: number
  totalDays: number
  presentDays: number
  absentDays: number
  leaveDays: number
  percentage: number
}

interface YearlyStats {
  year: string
  class: string
  totalDays: number
  presentDays: number
  absentDays: number
  leaveDays: number
  percentage: number
}

export default function AttendancePage() {
  const { user } = useAuth()
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedMonths, setExpandedMonths] = useState<string[]>([])
  const [expandedYears, setExpandedYears] = useState<string[]>([])

  // Fetch attendance data
  const fetchAttendance = async () => {
    if (!user || !user.studentId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      console.log('Fetching attendance for student:', user.studentId)

      // Fetch attendance records for the student
      const response = await attendanceApi.getByStudent(user.studentId)

      console.log('Attendance API response:', response)

      if (response.success && response.result || response.data) {
        setAttendance(response.result || response.data)
      } else {
        setError(response.message || 'Failed to load attendance records')
      }
    } catch (err: any) {
      console.error('Error fetching attendance:', err)
      setError(err.message || 'An error occurred while loading attendance')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAttendance()
  }, [user])

  // Calculate overall stats
  const totalDays = attendance.length
  const presentDays = attendance.filter(a => a.status === 'present').length
  const absentDays = attendance.filter(a => a.status === 'absent').length
  const leaveDays = attendance.filter(a => a.status === 'leave').length
  const attendancePercentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0

  // Get current week attendance
  const getCurrentWeekAttendance = () => {
    const today = new Date()
    const currentWeekStart = new Date(today)
    currentWeekStart.setDate(today.getDate() - today.getDay() + 1) // Monday
    currentWeekStart.setHours(0, 0, 0, 0)
    
    const weekEnd = new Date(currentWeekStart)
    weekEnd.setDate(weekEnd.getDate() + 6) // Sunday
    weekEnd.setHours(23, 59, 59, 999)

    return attendance.filter(record => {
      const recordDate = new Date(record.date)
      return recordDate >= currentWeekStart && recordDate <= weekEnd
    })
  }

  // Get monthly stats
  const getMonthlyStats = (): MonthlyStats[] => {
    const monthMap = new Map<string, AttendanceRecord[]>()

    attendance.forEach(record => {
      const date = new Date(record.date)
      const monthKey = `${date.getFullYear()}-${date.getMonth()}`
      
      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, [])
      }
      monthMap.get(monthKey)!.push(record)
    })

    const stats: MonthlyStats[] = []
    monthMap.forEach((records, key) => {
      const [year, month] = key.split('-').map(Number)
      const date = new Date(year, month, 1)
      
      const totalDays = records.length
      const presentDays = records.filter(r => r.status === 'present').length
      const absentDays = records.filter(r => r.status === 'absent').length
      const leaveDays = records.filter(r => r.status === 'leave').length
      const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0

      stats.push({
        month: date.toLocaleDateString('en-US', { month: 'long' }),
        year,
        totalDays,
        presentDays,
        absentDays,
        leaveDays,
        percentage,
      })
    })

    return stats.sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year
      return new Date(`${b.month} 1`).getMonth() - new Date(`${a.month} 1`).getMonth()
    })
  }

  // Get yearly stats
  const getYearlyStats = (): YearlyStats[] => {
    const yearMap = new Map<string, AttendanceRecord[]>()

    attendance.forEach(record => {
      const academicYear = record.class_id.academic_year
      
      if (!yearMap.has(academicYear)) {
        yearMap.set(academicYear, [])
      }
      yearMap.get(academicYear)!.push(record)
    })

    const stats: YearlyStats[] = []
    yearMap.forEach((records, year) => {
      const totalDays = records.length
      const presentDays = records.filter(r => r.status === 'present').length
      const absentDays = records.filter(r => r.status === 'absent').length
      const leaveDays = records.filter(r => r.status === 'leave').length
      const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0

      stats.push({
        year,
        class: records[0].class_id.class_name,
        totalDays,
        presentDays,
        absentDays,
        leaveDays,
        percentage,
      })
    })

    return stats.sort((a, b) => b.year.localeCompare(a.year))
  }

  const getStatusIcon = (status: AttendanceRecord['status']) => {
    switch (status) {
      case 'present':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />
      case 'absent':
        return <XCircle className="h-5 w-5 text-red-600" />
      case 'leave':
        return <AlertCircle className="h-5 w-5 text-[#1897C6]" />
    }
  }

  const getStatusBadge = (status: AttendanceRecord['status']) => {
    const config: Record<AttendanceRecord['status'], { bg: string, label: string }> = {
      present: { bg: 'bg-green-50 text-green-700 border-green-200', label: 'Present' },
      absent: { bg: 'bg-red-50 text-red-700 border-red-200', label: 'Absent' },
      leave: { bg: 'bg-[#1897C6]/10 text-[#1897C6] border-[#1897C6]/30', label: 'Leave' },
    }
    const { bg, label } = config[status]
    return <Badge className={cn(bg, 'border-2 font-semibold')}>{label}</Badge>
  }

  const toggleMonth = (monthKey: string) => {
    setExpandedMonths(prev => 
      prev.includes(monthKey) ? prev.filter(m => m !== monthKey) : [...prev, monthKey]
    )
  }

  const toggleYear = (yearKey: string) => {
    setExpandedYears(prev => 
      prev.includes(yearKey) ? prev.filter(y => y !== yearKey) : [...prev, yearKey]
    )
  }

  const weekAttendance = getCurrentWeekAttendance()
  const monthlyStats = getMonthlyStats()
  const yearlyStats = getYearlyStats()

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading attendance records...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-[#535359]">Attendance Records</h1>
          <p className="text-base text-[#9B9A94]">Track your school attendance with detailed insights</p>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{error}</span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchAttendance}
              className="ml-4"
            >
              <RefreshCcw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  // No attendance records state
  if (attendance.length === 0) {
    return (
      <div className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-[#535359]">Attendance Records</h1>
          <p className="text-base text-[#9B9A94]">Track your school attendance with detailed insights</p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 gap-3">
            <CalendarIcon className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground text-center">No attendance records found for this academic year.</p>
            <Button 
              variant="outline" 
              onClick={fetchAttendance}
              className="mt-4"
            >
              <RefreshCcw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentAcademicYear = attendance[0]?.class_id.academic_year || '2025-26'
  
  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <h1 className="text-3xl font-bold text-[#535359]">Attendance Records</h1>
            <Badge className="bg-gradient-to-r from-[#1897C6] to-[#67BAC3] text-white border-0 font-semibold text-sm px-4 py-1 w-fit">
              Academic Year {currentAcademicYear}
            </Badge>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={fetchAttendance}
            disabled={loading}
          >
            <RefreshCcw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
        <p className="text-base text-[#9B9A94]">Track your school attendance with detailed insights</p>
      </div>

      {/* Overall Stats Dashboard */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-2 lg:col-span-1 bg-gradient-to-br from-[#1897C6]/5 to-[#67BAC3]/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-[#9B9A94]">Overall Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#1897C6]">{attendancePercentage}%</div>
            <Progress value={attendancePercentage} className="mt-3 h-2 bg-[#DDD2C1]" />
            <p className="text-xs text-[#9B9A94] mt-2">
              {presentDays} of {totalDays} days
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium text-[#9B9A94]">Present</CardTitle>
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{presentDays}</div>
            <p className="text-xs text-[#9B9A94] mt-1">
              {Math.round((presentDays / totalDays) * 100)}% attendance
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium text-[#9B9A94]">Absent</CardTitle>
            <XCircle className="h-5 w-5 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{absentDays}</div>
            <p className="text-xs text-[#9B9A94] mt-1">
              Unexcused absences
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-medium text-[#9B9A94]">Leave</CardTitle>
            <AlertCircle className="h-5 w-5 text-[#1897C6]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-[#1897C6]">{leaveDays}</div>
            <p className="text-xs text-[#9B9A94] mt-1">
              Approved leaves
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for Different Views */}
      <Tabs defaultValue="weekly" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="yearly">Yearly</TabsTrigger>
        </TabsList>

        {/* Weekly View */}
        <TabsContent value="weekly" className="space-y-4">
          <Card className="border-2">
            <CardHeader className="bg-gradient-to-r from-[#1897C6]/5 to-[#67BAC3]/5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-xl font-bold text-[#535359]">Current Week Attendance</CardTitle>
                  <p className="text-sm text-[#9B9A94] mt-1">
                    {(() => {
                      const today = new Date()
                      const weekStart = new Date(today)
                      weekStart.setDate(today.getDate() - today.getDay() + 1)
                      const weekEnd = new Date(weekStart)
                      weekEnd.setDate(weekStart.getDate() + 6)
                      return `${weekStart.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`
                    })()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-center px-4 py-2 rounded-lg bg-card border-2 border-[#1897C6]/20">
                    <div className="text-xl font-bold text-[#1897C6]">{weekAttendance.filter(r => r.status === 'present').length}</div>
                    <p className="text-xs text-[#9B9A94]">Present</p>
                  </div>
                  <div className="text-center px-4 py-2 rounded-lg bg-card border-2 border-red-200">
                    <div className="text-xl font-bold text-red-600">{weekAttendance.filter(r => r.status === 'absent').length}</div>
                    <p className="text-xs text-[#9B9A94]">Absent</p>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, index) => {
                  const today = new Date()
                  const weekStart = new Date(today)
                  weekStart.setDate(today.getDate() - today.getDay() + 1)
                  const dayDate = new Date(weekStart)
                  dayDate.setDate(weekStart.getDate() + index)
                  
                  const dayRecord = weekAttendance.find(r => {
                    const recordDate = new Date(r.date)
                    return recordDate.toDateString() === dayDate.toDateString()
                  })
                  
                  const isToday = dayDate.toDateString() === new Date().toDateString()
                  const isFuture = dayDate > new Date()
                  
                  return (
                    <div
                      key={day}
                      className={cn(
                        "p-4 rounded-xl border-2 transition-all",
                        isToday && "ring-2 ring-[#1897C6] ring-offset-2",
                        dayRecord ? "bg-card border-[#1897C6]/30 hover:shadow-md" : "bg-[#FEFEFE] border-[#DDD2C1]",
                        isFuture && "opacity-50"
                      )}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="font-bold text-[#535359]">{day}</div>
                          <div className="text-xs text-[#9B9A94] mt-0.5">
                            {dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </div>
                        </div>
                        {isToday && <Badge className="bg-[#1897C6] text-white text-xs">Today</Badge>}
                      </div>
                      
                      {dayRecord ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(dayRecord.status)}
                            <span className="text-sm font-semibold text-[#535359] capitalize">{dayRecord.status}</span>
                          </div>
                          <p className="text-xs text-[#9B9A94] pl-7">
                            Marked by {dayRecord.marked_by.full_name}
                          </p>
                        </div>
                      ) : isFuture ? (
                        <div className="text-sm text-[#9B9A94] flex items-center gap-2">
                          <CalendarIcon className="h-4 w-4" />
                          Scheduled
                        </div>
                      ) : (
                        <div className="text-sm text-[#9B9A94] flex items-center gap-2">
                          <CalendarIcon className="h-4 w-4" />
                          No Record
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly View */}
        <TabsContent value="monthly" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {monthlyStats.map((month) => {
              const monthKey = `${month.month}-${month.year}`
              const isExpanded = expandedMonths.includes(monthKey)
              const monthRecords = attendance.filter(record => {
                const date = new Date(record.date)
                return date.getMonth() === new Date(`${month.month} 1, ${month.year}`).getMonth() && 
                       date.getFullYear() === month.year
              })

              return (
                <Card key={monthKey} className="border-2 overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-[#1897C6]/5 to-[#67BAC3]/5 pb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg font-bold text-[#535359]">{month.month} {month.year}</CardTitle>
                        <p className="text-sm text-[#9B9A94] mt-1">
                          {/* {attendance[0]?.class_id.class_name} - Section {attendance[0]?.section_id.section_name} */}
                          {attendance[0]?.class_id.class_name} - Section {attendance[0]?.batch_id.batch_name}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-[#1897C6]">{month.percentage}%</div>
                        <p className="text-xs text-[#9B9A94]">Attendance</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="text-center">
                        <div className="text-xl font-bold text-green-600">{month.presentDays}</div>
                        <p className="text-xs text-[#9B9A94]">Present</p>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-red-600">{month.absentDays}</div>
                        <p className="text-xs text-[#9B9A94]">Absent</p>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-[#1897C6]">{month.leaveDays}</div>
                        <p className="text-xs text-[#9B9A94]">Leave</p>
                      </div>
                    </div>

                    <Button
                      onClick={() => toggleMonth(monthKey)}
                      variant="outline"
                      size="sm"
                      className="w-full border-2 border-[#DDD2C1] bg-transparent"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-4 w-4 mr-2" />
                          Hide Details
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4 mr-2" />
                          View Daily Records
                        </>
                      )}
                    </Button>

                    {isExpanded && (
                      <div className="mt-4 space-y-2 max-h-[400px] overflow-y-auto">
                        {monthRecords.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((record) => (
                          <div
                            key={record._id}
                            className="flex items-center justify-between p-3 rounded-lg border border-[#DDD2C1] bg-[#FEFEFE]"
                          >
                            <div className="flex items-center gap-3">
                              {getStatusIcon(record.status)}
                              <div>
                                <div className="text-sm font-medium text-[#535359]">
                                  {new Date(record.date).toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </div>
                                <p className="text-xs text-[#9B9A94]">By {record.marked_by.full_name}</p>
                              </div>
                            </div>
                            {getStatusBadge(record.status)}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* Yearly View */}
        <TabsContent value="yearly" className="space-y-4">
          <div className="space-y-4">
            {yearlyStats.map((year) => {
              const isExpanded = expandedYears.includes(year.year)
              const currentYear = year.year === currentAcademicYear

              return (
                <Card key={year.year} className="border-2 overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-[#1897C6]/5 to-[#67BAC3]/5 pb-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#1897C6] to-[#67BAC3] flex items-center justify-center text-white font-bold shadow-md flex-shrink-0">
                          <CalendarIcon className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <CardTitle className="text-xl font-bold text-[#535359]">Academic Year {year.year}</CardTitle>
                            {currentYear && (
                              <Badge className="bg-gradient-to-r from-[#1897C6] to-[#67BAC3] text-white border-0 font-semibold">
                                Current Year
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-[#9B9A94] mt-1">{year.class} • {year.totalDays} School Days</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-center px-5 py-3 rounded-xl bg-card border-2 border-[#1897C6]/30 shadow-sm">
                          <div className="text-3xl font-bold text-[#1897C6]">{year.percentage}%</div>
                          <p className="text-xs text-[#9B9A94] mt-1">Overall Rate</p>
                        </div>
                        {year.percentage >= 90 ? (
                          <TrendingUp className="h-7 w-7 text-green-600" />
                        ) : year.percentage >= 75 ? (
                          <AlertCircle className="h-7 w-7 text-[#F1AF37]" />
                        ) : (
                          <XCircle className="h-7 w-7 text-red-600" />
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {/* Summary Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                      <div className="text-center p-4 rounded-xl bg-[#FEFEFE] border-2 border-[#DDD2C1] hover:shadow-md transition-shadow">
                        <CalendarIcon className="h-5 w-5 text-[#535359] mx-auto mb-2" />
                        <div className="text-2xl font-bold text-[#535359]">{year.totalDays}</div>
                        <p className="text-xs text-[#9B9A94] mt-1">Total Days</p>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-green-50 border-2 border-green-200 hover:shadow-md transition-shadow">
                        <CheckCircle2 className="h-5 w-5 text-green-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-green-700">{year.presentDays}</div>
                        <p className="text-xs text-[#9B9A94] mt-1">Present</p>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-red-50 border-2 border-red-200 hover:shadow-md transition-shadow">
                        <XCircle className="h-5 w-5 text-red-600 mx-auto mb-2" />
                        <div className="text-2xl font-bold text-red-700">{year.absentDays}</div>
                        <p className="text-xs text-[#9B9A94] mt-1">Absent</p>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-[#1897C6]/10 border-2 border-[#1897C6]/30 hover:shadow-md transition-shadow">
                        <AlertCircle className="h-5 w-5 text-[#1897C6] mx-auto mb-2" />
                        <div className="text-2xl font-bold text-[#1897C6]">{year.leaveDays}</div>
                        <p className="text-xs text-[#9B9A94] mt-1">Leave</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="p-4 rounded-xl bg-gradient-to-r from-[#1897C6]/5 to-[#67BAC3]/5 border-2 border-[#1897C6]/20 mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-[#535359]">Attendance Progress</span>
                        <span className="text-sm font-bold text-[#1897C6]">{year.presentDays}/{year.totalDays} days</span>
                      </div>
                      <Progress value={year.percentage} className="h-3 bg-[#DDD2C1]" />
                    </div>

                    {/* Performance Insights */}
                    <div className="grid sm:grid-cols-2 gap-3 mb-4">
                      <div className="p-4 rounded-xl bg-card border-2 border-[#DDD2C1]">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-8 w-8 rounded-lg bg-green-50 flex items-center justify-center">
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                          </div>
                          <span className="font-semibold text-[#535359]">Attendance Rate</span>
                        </div>
                        <p className="text-sm text-[#9B9A94]">
                          {year.percentage >= 90 ? 'Excellent attendance record! Keep it up.' : 
                           year.percentage >= 75 ? 'Good attendance. Aim for 90% or higher.' : 
                           'Attendance needs improvement. Contact administration for support.'}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-card border-2 border-[#DDD2C1]">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-8 w-8 rounded-lg bg-[#1897C6]/10 flex items-center justify-center">
                            <TrendingUp className="h-5 w-5 text-[#1897C6]" />
                          </div>
                          <span className="font-semibold text-[#535359]">Improvement Areas</span>
                        </div>
                        <p className="text-sm text-[#9B9A94]">
                          {year.absentDays > 10 ? 'Work on reducing absences for better academic performance.' :
                           'Maintain this excellent attendance pattern throughout the year.'}
                        </p>
                      </div>
                    </div>

                    {/* View Detailed Breakdown Button */}
                    <Button
                      onClick={() => toggleYear(year.year)}
                      variant="outline"
                      size="lg"
                      className="w-full border-2 border-[#1897C6]/30 text-[#1897C6] hover:bg-[#1897C6] hover:text-white font-semibold bg-transparent"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-5 w-5 mr-2" />
                          Hide Detailed Breakdown
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-5 w-5 mr-2" />
                          View Detailed Monthly Breakdown
                        </>
                      )}
                    </Button>

                    {/* Expanded Monthly Breakdown */}
                    {isExpanded && (
                      <div className="mt-6 p-4 rounded-xl bg-[#FEFEFE] border-2 border-[#DDD2C1]">
                        <h4 className="font-bold text-[#535359] mb-4 flex items-center gap-2">
                          <CalendarIcon className="h-5 w-5 text-[#1897C6]" />
                          Monthly Attendance Breakdown
                        </h4>
                        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                          {monthlyStats.filter(m => {
                            const yearParts = year.year.split('-')
                            return m.year === parseInt(yearParts[0]) || m.year === parseInt(yearParts[1])
                          }).map((month) => (
                            <div key={`${month.month}-${month.year}`} className="flex items-center justify-between p-3 rounded-lg bg-card border border-[#DDD2C1] hover:shadow-sm transition-shadow">
                              <div className="flex-1">
                                <div className="font-semibold text-sm text-[#535359]">{month.month} {month.year}</div>
                                <div className="flex items-center gap-3 mt-2 text-xs">
                                  <span className="text-green-600 font-medium">{month.presentDays}P</span>
                                  <span className="text-red-600 font-medium">{month.absentDays}A</span>
                                  <span className="text-[#1897C6] font-medium">{month.leaveDays}L</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-[#1897C6]">{month.percentage}%</div>
                                <div className="text-xs text-[#9B9A94]">{month.presentDays}/{month.totalDays}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Attendance Guidelines */}
      <Card className="border-2 bg-gradient-to-br from-[#FEFEFE] to-[#DDD2C1]/20">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-[#535359]">Attendance Status Guide</CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-card border border-[#DDD2C1]">
            <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#535359]">Present:</span>
              <p className="text-xs text-[#9B9A94] mt-1">Attended class on time and stayed for full duration</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-card border border-[#DDD2C1]">
            <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#535359]">Absent:</span>
              <p className="text-xs text-[#9B9A94] mt-1">Did not attend class without prior approval</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-lg bg-card border border-[#DDD2C1]">
            <AlertCircle className="h-5 w-5 text-[#1897C6] flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#535359]">Leave:</span>
              <p className="text-xs text-[#9B9A94] mt-1">Absence approved by school administration</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}




















































































































































// 'use client'

// import { useState } from 'react'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge'
// import { Button } from '@/components/ui/button'
// import { Progress } from '@/components/ui/progress'
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
// import { CheckCircle2, XCircle, Clock, AlertCircle, Calendar as CalendarIcon, TrendingUp, ChevronDown, ChevronUp } from 'lucide-react'
// import { mockAttendance, mockMonthlyAttendance, mockYearlyAttendance, AttendanceRecord } from '@/lib/mock-data'
// import { cn } from '@/lib/utils'

// export default function AttendancePage() {
//   const [selectedMonth, setSelectedMonth] = useState(mockMonthlyAttendance[0])
//   const [expandedMonths, setExpandedMonths] = useState<string[]>([])
//   const [expandedYears, setExpandedYears] = useState<string[]>([])

//   // Current week calculation
//   const today = new Date()
//   const currentWeekStart = new Date(today)
//   currentWeekStart.setDate(today.getDate() - today.getDay() + 1) // Monday
  
//   const weekAttendance = mockAttendance.filter(record => {
//     const recordDate = new Date(record.date)
//     const weekEnd = new Date(currentWeekStart)
//     weekEnd.setDate(weekEnd.getDate() + 6) // Sunday
//     return recordDate >= currentWeekStart && recordDate <= weekEnd
//   })

//   // Overall stats
//   const totalDays = mockAttendance.length
//   const presentDays = mockAttendance.filter(a => a.status === 'present').length
//   const absentDays = mockAttendance.filter(a => a.status === 'absent').length
//   const lateDays = mockAttendance.filter(a => a.status === 'late').length
//   const excusedDays = mockAttendance.filter(a => a.status === 'excused').length
//   const attendancePercentage = Math.round((presentDays / totalDays) * 100)

//   const getStatusIcon = (status: AttendanceRecord['status']) => {
//     switch (status) {
//       case 'present':
//         return <CheckCircle2 className="h-5 w-5 text-green-600" />
//       case 'absent':
//         return <XCircle className="h-5 w-5 text-red-600" />
//       case 'late':
//         return <Clock className="h-5 w-5 text-[#F1AF37]" />
//       case 'excused':
//         return <AlertCircle className="h-5 w-5 text-[#1897C6]" />
//     }
//   }

//   const getStatusBadge = (status: AttendanceRecord['status']) => {
//     const config: Record<AttendanceRecord['status'], { bg: string, label: string }> = {
//       present: { bg: 'bg-green-50 text-green-700 border-green-200', label: 'Present' },
//       absent: { bg: 'bg-red-50 text-red-700 border-red-200', label: 'Absent' },
//       late: { bg: 'bg-[#F1AF37]/10 text-[#D87331] border-[#F1AF37]/30', label: 'Late' },
//       excused: { bg: 'bg-[#1897C6]/10 text-[#1897C6] border-[#1897C6]/30', label: 'Excused' },
//     }
//     const { bg, label } = config[status]
//     return <Badge className={cn(bg, 'border-2 font-semibold')}>{label}</Badge>
//   }

//   const toggleMonth = (monthKey: string) => {
//     setExpandedMonths(prev => 
//       prev.includes(monthKey) ? prev.filter(m => m !== monthKey) : [...prev, monthKey]
//     )
//   }

//   const toggleYear = (yearKey: string) => {
//     setExpandedYears(prev => 
//       prev.includes(yearKey) ? prev.filter(y => y !== yearKey) : [...prev, yearKey]
//     )
//   }

//   return (
//     <div className="space-y-6 px-4 sm:px-6 lg:px-8 py-6">
//       {/* Header */}
//       <div className="space-y-2">
//         <div className="flex flex-col sm:flex-row sm:items-center gap-3">
//           <h1 className="text-3xl font-bold text-[#535359]">Attendance Records</h1>
//           <Badge className="bg-gradient-to-r from-[#1897C6] to-[#67BAC3] text-white border-0 font-semibold text-sm px-4 py-1 w-fit">
//             Academic Year 2023-2024
//           </Badge>
//         </div>
//         <p className="text-base text-[#9B9A94]">Track your school attendance with detailed insights</p>
//       </div>

//       {/* Overall Stats Dashboard */}
//       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
//         <Card className="border-2 lg:col-span-1 bg-gradient-to-br from-[#1897C6]/5 to-[#67BAC3]/5">
//           <CardHeader className="pb-3">
//             <CardTitle className="text-sm font-medium text-[#9B9A94]">Overall Rate</CardTitle>
//           </CardHeader>
//           <CardContent>
//             <div className="text-3xl font-bold text-[#1897C6]">{attendancePercentage}%</div>
//             <Progress value={attendancePercentage} className="mt-3 h-2 bg-[#DDD2C1]" />
//             <p className="text-xs text-[#9B9A94] mt-2">
//               {presentDays} of {totalDays} days
//             </p>
//           </CardContent>
//         </Card>

//         <Card className="border-2 hover:shadow-md transition-shadow">
//           <CardHeader className="flex flex-row items-center justify-between pb-3">
//             <CardTitle className="text-sm font-medium text-[#9B9A94]">Present</CardTitle>
//             <CheckCircle2 className="h-5 w-5 text-green-600" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-3xl font-bold text-green-600">{presentDays}</div>
//             <p className="text-xs text-[#9B9A94] mt-1">
//               {Math.round((presentDays / totalDays) * 100)}% attendance
//             </p>
//           </CardContent>
//         </Card>

//         <Card className="border-2 hover:shadow-md transition-shadow">
//           <CardHeader className="flex flex-row items-center justify-between pb-3">
//             <CardTitle className="text-sm font-medium text-[#9B9A94]">Absent</CardTitle>
//             <XCircle className="h-5 w-5 text-red-600" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-3xl font-bold text-red-600">{absentDays}</div>
//             <p className="text-xs text-[#9B9A94] mt-1">
//               {excusedDays} excused absences
//             </p>
//           </CardContent>
//         </Card>

//         <Card className="border-2 hover:shadow-md transition-shadow">
//           <CardHeader className="flex flex-row items-center justify-between pb-3">
//             <CardTitle className="text-sm font-medium text-[#9B9A94]">Late</CardTitle>
//             <Clock className="h-5 w-5 text-[#F1AF37]" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-3xl font-bold text-[#D87331]">{lateDays}</div>
//             <p className="text-xs text-[#9B9A94] mt-1">
//               Late arrivals recorded
//             </p>
//           </CardContent>
//         </Card>

//         <Card className="border-2 hover:shadow-md transition-shadow">
//           <CardHeader className="flex flex-row items-center justify-between pb-3">
//             <CardTitle className="text-sm font-medium text-[#9B9A94]">Excused</CardTitle>
//             <AlertCircle className="h-5 w-5 text-[#1897C6]" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-3xl font-bold text-[#1897C6]">{excusedDays}</div>
//             <p className="text-xs text-[#9B9A94] mt-1">
//               Approved absences
//             </p>
//           </CardContent>
//         </Card>
//       </div>

//       {/* Tabs for Different Views */}
//       <Tabs defaultValue="weekly" className="space-y-6">
//         <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
//           <TabsTrigger value="weekly">Weekly</TabsTrigger>
//           <TabsTrigger value="monthly">Monthly</TabsTrigger>
//           <TabsTrigger value="yearly">Yearly</TabsTrigger>
//         </TabsList>

//         {/* Weekly View */}
//         <TabsContent value="weekly" className="space-y-4">
//           <Card className="border-2">
//             <CardHeader className="bg-gradient-to-r from-[#1897C6]/5 to-[#67BAC3]/5">
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
//                 <div>
//                   <CardTitle className="text-xl font-bold text-[#535359]">Current Week Attendance</CardTitle>
//                   <p className="text-sm text-[#9B9A94] mt-1">
//                     {currentWeekStart.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} - {new Date(currentWeekStart.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
//                   </p>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <div className="text-center px-4 py-2 rounded-lg bg-card border-2 border-[#1897C6]/20">
//                     <div className="text-xl font-bold text-[#1897C6]">{weekAttendance.filter(r => r.status === 'present').length}</div>
//                     <p className="text-xs text-[#9B9A94]">Present</p>
//                   </div>
//                   <div className="text-center px-4 py-2 rounded-lg bg-card border-2 border-red-200">
//                     <div className="text-xl font-bold text-red-600">{weekAttendance.filter(r => r.status === 'absent').length}</div>
//                     <p className="text-xs text-[#9B9A94]">Absent</p>
//                   </div>
//                 </div>
//               </div>
//             </CardHeader>
//             <CardContent className="pt-6">
//               <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
//                 {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day, index) => {
//                   const dayDate = new Date(currentWeekStart)
//                   dayDate.setDate(currentWeekStart.getDate() + index)
//                   const dayRecord = weekAttendance.find(r => new Date(r.date).toDateString() === dayDate.toDateString())
//                   const isToday = dayDate.toDateString() === new Date().toDateString()
//                   const isFuture = dayDate > new Date()
                  
//                   return (
//                     <div
//                       key={day}
//                       className={cn(
//                         "p-4 rounded-xl border-2 transition-all",
//                         isToday && "ring-2 ring-[#1897C6] ring-offset-2",
//                         dayRecord ? "bg-card border-[#1897C6]/30 hover:shadow-md" : "bg-[#FEFEFE] border-[#DDD2C1]",
//                         isFuture && "opacity-50"
//                       )}
//                     >
//                       <div className="flex items-start justify-between mb-3">
//                         <div>
//                           <div className="font-bold text-[#535359]">{day}</div>
//                           <div className="text-xs text-[#9B9A94] mt-0.5">
//                             {dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
//                           </div>
//                         </div>
//                         {isToday && <Badge className="bg-[#1897C6] text-white text-xs">Today</Badge>}
//                       </div>
                      
//                       {dayRecord ? (
//                         <div className="space-y-2">
//                           <div className="flex items-center gap-2">
//                             {getStatusIcon(dayRecord.status)}
//                             <span className="text-sm font-semibold text-[#535359] capitalize">{dayRecord.status}</span>
//                           </div>
//                           {dayRecord.subject && (
//                             <p className="text-xs text-[#9B9A94] pl-7">{dayRecord.subject}</p>
//                           )}
//                         </div>
//                       ) : isFuture ? (
//                         <div className="text-sm text-[#9B9A94] flex items-center gap-2">
//                           <CalendarIcon className="h-4 w-4" />
//                           Scheduled
//                         </div>
//                       ) : (
//                         <div className="text-sm text-[#9B9A94] flex items-center gap-2">
//                           <CalendarIcon className="h-4 w-4" />
//                           No Record
//                         </div>
//                       )}
//                     </div>
//                   )
//                 })}
//               </div>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         {/* Monthly View */}
//         <TabsContent value="monthly" className="space-y-4">
//           <div className="grid gap-4 lg:grid-cols-2">
//             {mockMonthlyAttendance.map((month) => {
//               const monthKey = `${month.month}-${month.year}`
//               const isExpanded = expandedMonths.includes(monthKey)
//               const monthRecords = mockAttendance.filter(record => {
//                 const date = new Date(record.date)
//                 return date.getMonth() === new Date(`${month.month} 1, ${month.year}`).getMonth() && 
//                        date.getFullYear() === month.year
//               })

//               return (
//                 <Card key={monthKey} className="border-2 overflow-hidden">
//                   <CardHeader className="bg-gradient-to-r from-[#1897C6]/5 to-[#67BAC3]/5 pb-4">
//                     <div className="flex items-center justify-between">
//                       <div>
//                         <CardTitle className="text-lg font-bold text-[#535359]">{month.month} {month.year}</CardTitle>
//                         <p className="text-sm text-[#9B9A94] mt-1">Grade 10-A</p>
//                       </div>
//                       <div className="text-right">
//                         <div className="text-2xl font-bold text-[#1897C6]">{month.percentage}%</div>
//                         <p className="text-xs text-[#9B9A94]">Attendance</p>
//                       </div>
//                     </div>
//                   </CardHeader>
//                   <CardContent className="pt-4">
//                     <div className="grid grid-cols-4 gap-3 mb-4">
//                       <div className="text-center">
//                         <div className="text-xl font-bold text-green-600">{month.presentDays}</div>
//                         <p className="text-xs text-[#9B9A94]">Present</p>
//                       </div>
//                       <div className="text-center">
//                         <div className="text-xl font-bold text-red-600">{month.absentDays}</div>
//                         <p className="text-xs text-[#9B9A94]">Absent</p>
//                       </div>
//                       <div className="text-center">
//                         <div className="text-xl font-bold text-[#D87331]">{month.lateDays}</div>
//                         <p className="text-xs text-[#9B9A94]">Late</p>
//                       </div>
//                       <div className="text-center">
//                         <div className="text-xl font-bold text-[#1897C6]">{month.excusedDays}</div>
//                         <p className="text-xs text-[#9B9A94]">Excused</p>
//                       </div>
//                     </div>

//                     <Button
//                       onClick={() => toggleMonth(monthKey)}
//                       variant="outline"
//                       size="sm"
//                       className="w-full border-2 border-[#DDD2C1] bg-transparent"
//                     >
//                       {isExpanded ? (
//                         <>
//                           <ChevronUp className="h-4 w-4 mr-2" />
//                           Hide Details
//                         </>
//                       ) : (
//                         <>
//                           <ChevronDown className="h-4 w-4 mr-2" />
//                           View Daily Records
//                         </>
//                       )}
//                     </Button>

//                     {isExpanded && (
//                       <div className="mt-4 space-y-2 max-h-[400px] overflow-y-auto">
//                         {monthRecords.map((record) => (
//                           <div
//                             key={record.id}
//                             className="flex items-center justify-between p-3 rounded-lg border border-[#DDD2C1] bg-[#FEFEFE]"
//                           >
//                             <div className="flex items-center gap-3">
//                               {getStatusIcon(record.status)}
//                               <div>
//                                 <div className="text-sm font-medium text-[#535359]">
//                                   {new Date(record.date).toLocaleDateString('en-US', {
//                                     weekday: 'short',
//                                     month: 'short',
//                                     day: 'numeric',
//                                   })}
//                                 </div>
//                                 {record.subject && (
//                                   <p className="text-xs text-[#9B9A94]">{record.subject}</p>
//                                 )}
//                               </div>
//                             </div>
//                             {getStatusBadge(record.status)}
//                           </div>
//                         ))}
//                       </div>
//                     )}
//                   </CardContent>
//                 </Card>
//               )
//             })}
//           </div>
//         </TabsContent>

//         {/* Yearly View */}
//         <TabsContent value="yearly" className="space-y-4">
//           <div className="space-y-4">
//             {mockYearlyAttendance.map((year) => {
//               const isExpanded = expandedYears.includes(year.year)
//               return (
//                 <Card key={year.year} className="border-2 overflow-hidden">
//                   <CardHeader className="bg-gradient-to-r from-[#1897C6]/5 to-[#67BAC3]/5 pb-4">
//                     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                       <div className="flex items-center gap-3">
//                         <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#1897C6] to-[#67BAC3] flex items-center justify-center text-white font-bold shadow-md flex-shrink-0">
//                           <CalendarIcon className="h-6 w-6" />
//                         </div>
//                         <div>
//                           <div className="flex items-center gap-2 mb-1">
//                             <CardTitle className="text-xl font-bold text-[#535359]">Academic Year {year.year}</CardTitle>
//                             {year.year === '2023-2024' && (
//                               <Badge className="bg-gradient-to-r from-[#1897C6] to-[#67BAC3] text-white border-0 font-semibold">
//                                 Current Year
//                               </Badge>
//                             )}
//                           </div>
//                           <p className="text-sm text-[#9B9A94] mt-1">{year.class} • {year.totalDays} School Days</p>
//                         </div>
//                       </div>
//                       <div className="flex items-center gap-3">
//                         <div className="text-center px-5 py-3 rounded-xl bg-card border-2 border-[#1897C6]/30 shadow-sm">
//                           <div className="text-3xl font-bold text-[#1897C6]">{year.percentage}%</div>
//                           <p className="text-xs text-[#9B9A94] mt-1">Overall Rate</p>
//                           <p className="text-[10px] text-[#9B9A94] mt-0.5 font-semibold">{year.year}</p>
//                         </div>
//                         {year.percentage >= 90 ? (
//                           <TrendingUp className="h-7 w-7 text-green-600" />
//                         ) : year.percentage >= 75 ? (
//                           <AlertCircle className="h-7 w-7 text-[#F1AF37]" />
//                         ) : (
//                           <XCircle className="h-7 w-7 text-red-600" />
//                         )}
//                       </div>
//                     </div>
//                   </CardHeader>
//                   <CardContent className="pt-6">
//                     {/* Year Context Banner */}
//                     <div className="mb-4 p-3 rounded-lg bg-[#1897C6]/5 border-l-4 border-[#1897C6]">
//                       <p className="text-sm font-semibold text-[#535359]">
//                         All statistics below are for Academic Year <span className="text-[#1897C6]">{year.year}</span> • Class <span className="text-[#1897C6]">{year.class}</span>
//                       </p>
//                     </div>

//                     {/* Summary Stats Grid */}
//                     <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
//                       <div className="text-center p-4 rounded-xl bg-[#FEFEFE] border-2 border-[#DDD2C1] hover:shadow-md transition-shadow">
//                         <CalendarIcon className="h-5 w-5 text-[#535359] mx-auto mb-2" />
//                         <div className="text-2xl font-bold text-[#535359]">{year.totalDays}</div>
//                         <p className="text-xs text-[#9B9A94] mt-1">Total Days</p>
//                         <p className="text-[10px] text-[#9B9A94] mt-0.5">({year.year})</p>
//                       </div>
//                       <div className="text-center p-4 rounded-xl bg-green-50 border-2 border-green-200 hover:shadow-md transition-shadow">
//                         <CheckCircle2 className="h-5 w-5 text-green-600 mx-auto mb-2" />
//                         <div className="text-2xl font-bold text-green-700">{year.presentDays}</div>
//                         <p className="text-xs text-[#9B9A94] mt-1">Present</p>
//                         <p className="text-[10px] text-[#9B9A94] mt-0.5">({year.year})</p>
//                       </div>
//                       <div className="text-center p-4 rounded-xl bg-red-50 border-2 border-red-200 hover:shadow-md transition-shadow">
//                         <XCircle className="h-5 w-5 text-red-600 mx-auto mb-2" />
//                         <div className="text-2xl font-bold text-red-700">{year.absentDays}</div>
//                         <p className="text-xs text-[#9B9A94] mt-1">Absent</p>
//                         <p className="text-[10px] text-[#9B9A94] mt-0.5">({year.year})</p>
//                       </div>
//                       <div className="text-center p-4 rounded-xl bg-[#F1AF37]/10 border-2 border-[#F1AF37]/30 hover:shadow-md transition-shadow">
//                         <Clock className="h-5 w-5 text-[#D87331] mx-auto mb-2" />
//                         <div className="text-2xl font-bold text-[#D87331]">{year.lateDays}</div>
//                         <p className="text-xs text-[#9B9A94] mt-1">Late</p>
//                         <p className="text-[10px] text-[#9B9A94] mt-0.5">({year.year})</p>
//                       </div>
//                       <div className="text-center p-4 rounded-xl bg-[#1897C6]/10 border-2 border-[#1897C6]/30 hover:shadow-md transition-shadow">
//                         <AlertCircle className="h-5 w-5 text-[#1897C6] mx-auto mb-2" />
//                         <div className="text-2xl font-bold text-[#1897C6]">{year.excusedDays}</div>
//                         <p className="text-xs text-[#9B9A94] mt-1">Excused</p>
//                         <p className="text-[10px] text-[#9B9A94] mt-0.5">({year.year})</p>
//                       </div>
//                     </div>

//                     {/* Progress Bar */}
//                     <div className="p-4 rounded-xl bg-gradient-to-r from-[#1897C6]/5 to-[#67BAC3]/5 border-2 border-[#1897C6]/20 mb-4">
//                       <div className="flex items-center justify-between mb-2">
//                         <div>
//                           <span className="text-sm font-semibold text-[#535359]">Attendance Progress</span>
//                           <p className="text-xs text-[#9B9A94] mt-0.5">Academic Year {year.year}</p>
//                         </div>
//                         <span className="text-sm font-bold text-[#1897C6]">{year.presentDays}/{year.totalDays} days</span>
//                       </div>
//                       <Progress value={year.percentage} className="h-3 bg-[#DDD2C1]" />
//                       <div className="flex items-center justify-between mt-2 text-xs">
//                         <span className="text-[#9B9A94]">0%</span>
//                         <span className="text-[#9B9A94]">50%</span>
//                         <span className="text-[#9B9A94]">100%</span>
//                       </div>
//                     </div>

//                     {/* Performance Insights */}
//                     <div className="grid sm:grid-cols-2 gap-3 mb-4">
//                       <div className="p-4 rounded-xl bg-card border-2 border-[#DDD2C1]">
//                         <div className="flex items-center gap-2 mb-2">
//                           <div className="h-8 w-8 rounded-lg bg-green-50 flex items-center justify-center">
//                             <CheckCircle2 className="h-5 w-5 text-green-600" />
//                           </div>
//                           <span className="font-semibold text-[#535359]">Attendance Rate</span>
//                         </div>
//                         <p className="text-sm text-[#9B9A94]">
//                           {year.percentage >= 90 ? 'Excellent attendance record! Keep it up.' : 
//                            year.percentage >= 75 ? 'Good attendance. Aim for 90% or higher.' : 
//                            'Attendance needs improvement. Contact administration for support.'}
//                         </p>
//                       </div>
//                       <div className="p-4 rounded-xl bg-card border-2 border-[#DDD2C1]">
//                         <div className="flex items-center gap-2 mb-2">
//                           <div className="h-8 w-8 rounded-lg bg-[#1897C6]/10 flex items-center justify-center">
//                             <TrendingUp className="h-5 w-5 text-[#1897C6]" />
//                           </div>
//                           <span className="font-semibold text-[#535359]">Improvement Areas</span>
//                         </div>
//                         <p className="text-sm text-[#9B9A94]">
//                           {year.lateDays > 5 ? 'Focus on arriving on time to improve punctuality.' :
//                            year.absentDays > 10 ? 'Work on reducing absences for better academic performance.' :
//                            'Maintain this excellent attendance pattern throughout the year.'}
//                         </p>
//                       </div>
//                     </div>

//                     {/* View Detailed Breakdown Button */}
//                     <Button
//                       onClick={() => toggleYear(year.year)}
//                       variant="outline"
//                       size="lg"
//                       className="w-full border-2 border-[#1897C6]/30 text-[#1897C6] hover:bg-[#1897C6] hover:text-white font-semibold bg-transparent"
//                     >
//                       {isExpanded ? (
//                         <>
//                           <ChevronUp className="h-5 w-5 mr-2" />
//                           Hide Detailed Breakdown
//                         </>
//                       ) : (
//                         <>
//                           <ChevronDown className="h-5 w-5 mr-2" />
//                           View Detailed Monthly Breakdown
//                         </>
//                       )}
//                     </Button>

//                     {/* Expanded Monthly Breakdown */}
//                     {isExpanded && (
//                       <div className="mt-6 p-4 rounded-xl bg-[#FEFEFE] border-2 border-[#DDD2C1]">
//                         <h4 className="font-bold text-[#535359] mb-4 flex items-center gap-2">
//                           <CalendarIcon className="h-5 w-5 text-[#1897C6]" />
//                           Monthly Attendance Breakdown
//                         </h4>
//                         <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
//                           {mockMonthlyAttendance.filter(m => m.year === parseInt(year.year.split('-')[0]) || m.year === parseInt(year.year.split('-')[1])).map((month) => (
//                             <div key={`${month.month}-${month.year}`} className="flex items-center justify-between p-3 rounded-lg bg-card border border-[#DDD2C1] hover:shadow-sm transition-shadow">
//                               <div className="flex-1">
//                                 <div className="font-semibold text-sm text-[#535359]">{month.month} {month.year}</div>
//                                 <div className="flex items-center gap-3 mt-2 text-xs">
//                                   <span className="text-green-600 font-medium">{month.presentDays}P</span>
//                                   <span className="text-red-600 font-medium">{month.absentDays}A</span>
//                                   <span className="text-[#D87331] font-medium">{month.lateDays}L</span>
//                                   <span className="text-[#1897C6] font-medium">{month.excusedDays}E</span>
//                                 </div>
//                               </div>
//                               <div className="text-right">
//                                 <div className="text-lg font-bold text-[#1897C6]">{month.percentage}%</div>
//                                 <div className="text-xs text-[#9B9A94]">{month.presentDays}/{month.totalDays}</div>
//                               </div>
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     )}
//                   </CardContent>
//                 </Card>
//               )
//             })}
//           </div>
//         </TabsContent>
//       </Tabs>

//       {/* Attendance Guidelines */}
//       <Card className="border-2 bg-gradient-to-br from-[#FEFEFE] to-[#DDD2C1]/20">
//         <CardHeader>
//           <CardTitle className="text-lg font-bold text-[#535359]">Attendance Status Guide</CardTitle>
//         </CardHeader>
//         <CardContent className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
//           <div className="flex items-start gap-3 p-3 rounded-lg bg-card border border-[#DDD2C1]">
//             <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
//             <div>
//               <span className="font-semibold text-[#535359]">Present:</span>
//               <p className="text-xs text-[#9B9A94] mt-1">Attended class on time and stayed for full duration</p>
//             </div>
//           </div>
//           <div className="flex items-start gap-3 p-3 rounded-lg bg-card border border-[#DDD2C1]">
//             <Clock className="h-5 w-5 text-[#F1AF37] flex-shrink-0 mt-0.5" />
//             <div>
//               <span className="font-semibold text-[#535359]">Late:</span>
//               <p className="text-xs text-[#9B9A94] mt-1">Arrived after class started but attended session</p>
//             </div>
//           </div>
//           <div className="flex items-start gap-3 p-3 rounded-lg bg-card border border-[#DDD2C1]">
//             <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
//             <div>
//               <span className="font-semibold text-[#535359]">Absent:</span>
//               <p className="text-xs text-[#9B9A94] mt-1">Did not attend class without prior approval</p>
//             </div>
//           </div>
//           <div className="flex items-start gap-3 p-3 rounded-lg bg-card border border-[#DDD2C1]">
//             <AlertCircle className="h-5 w-5 text-[#1897C6] flex-shrink-0 mt-0.5" />
//             <div>
//               <span className="font-semibold text-[#535359]">Excused:</span>
//               <p className="text-xs text-[#9B9A94] mt-1">Absence approved by school administration</p>
//             </div>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   )
// }
