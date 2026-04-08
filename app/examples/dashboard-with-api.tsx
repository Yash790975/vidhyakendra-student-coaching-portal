'use client'

// EXAMPLE: How to integrate API calls in Dashboard
// Replace mock data with actual API calls

import { useDashboardData, useUpcomingClasses } from '@/lib/hooks/useDashboard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCircle } from 'lucide-react'

export default function DashboardWithAPI() {
  // Fetch dashboard stats using custom hook
  const { data: stats, loading: statsLoading, error: statsError, refetch: refetchStats } = useDashboardData()
  
  // Fetch upcoming classes
  const { data: classes, loading: classesLoading, error: classesError } = useUpcomingClasses()

  // Handle loading state
  if (statsLoading || classesLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-48 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    )
  }

  // Handle error state
  if (statsError || classesError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <h3 className="text-lg font-semibold">Error loading dashboard</h3>
        <p className="text-sm text-muted-foreground">{statsError || classesError}</p>
        <Button onClick={refetchStats}>Try Again</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {stats?.studentName}</h1>
        <p className="text-muted-foreground">{stats?.className} • Roll No: {stats?.rollNumber}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Pending Homework</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.pendingHomework}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.attendancePercentage}%</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Overall Grade</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.overallGrade}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Upcoming Exams</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.upcomingExams}</div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Classes */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Classes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {classes?.map((classItem) => (
              <div key={classItem.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="font-semibold">{classItem.subject}</p>
                  <p className="text-sm text-muted-foreground">{classItem.teacher}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{classItem.time}</p>
                  <p className="text-xs text-muted-foreground">{classItem.room}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
