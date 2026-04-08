'use client' 

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, MapPin, User, Calendar, Loader2, AlertCircle, RefreshCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth-context'
import { classScheduleApi, ClassSchedule, DayOfWeek } from '@/lib/api/class-schedule'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface FormattedClass {
  id: string
  subject: string
  teacher: string
  room: string
  time: string
  day: string
  startTime: string
  subjectCode: string
}

interface StudentClassInfo {
  classId: string
  className: string
  sectionId: string | null
  sectionName: string
  academicYear: string
}

export default function ClassesPage() { 
  const { user } = useAuth()
  const [schedules, setSchedules] = useState<ClassSchedule[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [studentClassInfo, setStudentClassInfo] = useState<StudentClassInfo | null>(null)

  // Extract student class information from user or login response
  // const getStudentClassInfo = (): StudentClassInfo | null => {
  //   try {
  //     // First try to get from user object (already parsed in auth context)
  //     if (user?.classId) {
  //       return {
  //         classId: user.classId,
  //         className: user.className || 'Your Class',
  //         sectionId: user.sectionId || null,
  //         sectionName: user.sectionName || 'N/A',
  //         academicYear: user.academicYear || '2025-26',
  //       }
  //     }

  //     // Fallback: Try to get from stored login response
  //     const loginResponse = localStorage.getItem('login_response')
  //     if (!loginResponse) return null

  //     const loginData = JSON.parse(loginResponse)
      
  //     // Handle new response structure (with result object)
  //     const studentAuthData = loginData.result || loginData.studentAuth
  //     const studentData = studentAuthData?.student_id

  //     if (!studentData) return null

  //     const classId = studentData.class_id?._id
  //     const sectionId = studentData.section_id?._id

  //     if (!classId) return null

  //     return {
  //       classId,
  //       className: studentData.class_id?.class_name || 'Your Class',
  //       sectionId: sectionId || null,
  //       sectionName: studentData.section_id?.section_name || 'N/A',
  //       academicYear: studentData.academic_year || studentData.class_id?.academic_year || '2025-26',
  //     }
  //   } catch (error) {
  //     console.error('Error extracting student class info:', error)
  //     return null
  //   }
  // }

  const getStudentClassInfo = (): StudentClassInfo | null => {
  try {
    if (user?.classId) {
      return {
        classId: user.classId,
        className: user.className || 'Your Class',
        batchId: user.batchId || null,
        batchName: user.batchName || 'N/A',
        academicYear: user.academicYear || '2026-27',
        classType: user.classType || 'coaching',
      }
    }

    const loginResponse = localStorage.getItem('login_response')
    if (!loginResponse) return null

    const loginData = JSON.parse(loginResponse)
    
    // ✅ Correct path: data.studentAuth (not data.result)
    const studentData = loginData.data?.studentAuth?.student_id

    if (!studentData) return null

    const classId = studentData.class_id?._id
    if (!classId) return null

    return {
      classId,
      className: studentData.class_id?.class_name || 'Your Class',
      batchId: studentData.batch_id?._id || null,           // ✅ "batch_id._id"
      batchName: studentData.batch_id?.batch_name || 'N/A', // ✅ "batch_id.batch_name"
      academicYear: studentData.academic_year || studentData.class_id?.academic_year || '2026-27',
      classType: studentData.class_id?.class_type || 'coaching',
    }
  } catch (error) {
    console.error('Error extracting student class info:', error)
    return null
  }
}

  // Fetch class schedules
  const fetchSchedules = async () => {
    if (!user) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Get student's class information
      const classInfo = getStudentClassInfo()
      
      if (classInfo) {
        setStudentClassInfo(classInfo)

        console.log('Fetching schedules for:', classInfo) // Debug log

        // Fetch schedules for specific class and section
        const params: any = {
          academic_year: classInfo.academicYear,
          class_type: 'coaching',
        }
        
        if (classInfo.sectionId) {
          params.section_id = classInfo.sectionId
        }
        if (classInfo.batchId) {
  params.batch_id = classInfo.batchId
}

        const response = await classScheduleApi.getByClass(classInfo.classId, params)

        console.log('Schedule API response:', response) // Debug log

        // if (response.success && response.result || response.data) {
        //   setSchedules(response.data || response.result)
        if (response.success && (response.result || response.data)) {
          setSchedules(response.data || response.result)
        } else {
          setError(response.message || 'Failed to load class schedules')
        }
      } else {
        // Fallback: Fetch all schedules for current academic year
        console.log('No class info found, fetching all schedules')
        const response = await classScheduleApi.getAll({
          academic_year: classInfo.academicYear,
           class_type: 'coaching', // ✅ If backend supports this param
        })

        // if (response.success && response.result || response.data) {
        // if ((response.success && response.result) || response.data) {
        //   // Extract class info from first schedule if available
        //   if (response.result.length || response.data.length > 0) {
        //     const firstSchedule = response.data[0]
        //     setStudentClassInfo({
        //       classId: firstSchedule.class_id._id,
        //       className: firstSchedule.class_id.class_name,
        //       sectionId: firstSchedule.section_id?._id || null,
        //       sectionName: firstSchedule.section_id?.section_name || 'N/A',
        //       academicYear: firstSchedule.academic_year,
        //     })
        //   }
        //   setSchedules(response.result)
        // } else {
        //   setError(response.message || 'Failed to load class schedules')
        // }

        if (response.success && (response.result || response.data)) {
          const scheduleData = response.data || response.result   // pick whichever exists

          if (scheduleData.length > 0) {
            const firstSchedule = scheduleData[0]
            setStudentClassInfo({
              classId: firstSchedule.class_id._id,
              className: firstSchedule.class_id.class_name,
              sectionId: firstSchedule.section_id?._id || null,
              sectionName: firstSchedule.section_id?.section_name || 'N/A',
              academicYear: firstSchedule.academic_year,
            })
          }
          setSchedules(scheduleData)
        } else {
          setError(response.message || 'Failed to load class schedules')
        }
      }
    } catch (err: any) {
      console.error('Error fetching schedules:', err)
      setError(err.message || 'An error occurred while loading schedules')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSchedules()
  }, [user])

  // Convert day_of_week to full day name
  const getDayName = (dayCode: DayOfWeek): string => {
    const dayMap: Record<DayOfWeek, string> = {
      mon: 'Monday',
      tue: 'Tuesday',
      wed: 'Wednesday',
      thu: 'Thursday',
      fri: 'Friday',
      sat: 'Saturday',
      sun: 'Sunday',
    }
    return dayMap[dayCode] || dayCode
  }

  // Format time from 24h to 12h format
  const formatTime = (time: string): string => {
    const [hours, minutes] = time.split(':')
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? 'PM' : 'AM'
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  // Get formatted classes from schedules
  const getFormattedClasses = (): FormattedClass[] => {
    return schedules
      .filter(schedule => schedule.status === 'active') // Only show active schedules
      .filter(schedule => schedule.class_id.class_type === 'coaching') // ✅ Add this
      .map(schedule => ({
        id: schedule._id,
        subject: schedule.subject_id.subject_name,
        subjectCode: schedule.subject_id.subject_code,
        teacher: schedule.teacher_id.full_name,
        room: schedule.room_number,
        time: `${formatTime(schedule.start_time)} - ${formatTime(schedule.end_time)}`,
        day: getDayName(schedule.day_of_week),
        startTime: schedule.start_time,
      }))
  }

  // Get classes for a specific day
  const getClassesForDay = (day: string): FormattedClass[] => {
    return getFormattedClasses()
      .filter(cls => cls.day === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }

  // Get current day
  const getCurrentDay = () => {
    const dayIndex = new Date().getDay()
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    return dayNames[dayIndex]
  }

  // Get next class
  const getNextClass = (): FormattedClass | null => {
    const now = new Date()
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    const currentDay = getCurrentDay()
    
    const todayClasses = getClassesForDay(currentDay)
    
    return todayClasses.find(cls => cls.startTime > currentTime) || null
  }

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const currentDay = getCurrentDay()
  const todayClasses = getClassesForDay(currentDay)
  const nextClass = getNextClass()

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading class schedule...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold">Class Schedule</h1>
          <p className="text-sm sm:text-base text-muted-foreground">View your weekly class timetable</p>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{error}</span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchSchedules}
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

  // No schedules state
  if (schedules.length === 0) {
    return (
      <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold">Class Schedule</h1>
          <p className="text-sm sm:text-base text-muted-foreground">View your weekly class timetable</p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 gap-3">
            <Calendar className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground text-center">No classes scheduled for this academic year.</p>
            <Button 
              variant="outline" 
              onClick={fetchSchedules}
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

  return (
    <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold">Class Schedule</h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <p className="text-sm sm:text-base text-muted-foreground">
              {user?.name}'s weekly class timetable
            </p>
            {studentClassInfo && (
              <div className="flex gap-2">
                <Badge variant="secondary">
                  {studentClassInfo.className}
                </Badge>
                {/* {studentClassInfo.sectionName !== 'N/A' && (
                  <Badge variant="outline">
                    Batch {studentClassInfo.batchName}
                  </Badge>
                )} */}
              </div>
            )}
          </div>
        </div>
        <Button 
          variant="outline" 
          size="sm"
          onClick={fetchSchedules}
          disabled={loading}
        >
          <RefreshCcw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Next Class Alert */}
      {nextClass && todayClasses.length > 0 && (
        <Alert className="border-primary bg-primary/5">
          <Clock className="h-4 w-4 text-primary" />
          <AlertDescription>
            <span className="font-semibold">Next class:</span> {nextClass.subject} at {nextClass.time.split(' - ')[0]} in Room {nextClass.room}
          </AlertDescription>
        </Alert>
      )}

      {/* Today's Classes */}
      {todayClasses.length > 0 && (
        <Card className="border-2 bg-primary/5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <CardTitle className="text-xl">Today's Classes - {currentDay}</CardTitle>
              <Badge variant="default" className="ml-auto">
                {todayClasses.length} {todayClasses.length === 1 ? 'Class' : 'Classes'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {todayClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="p-4 rounded-lg border-2 border-primary bg-card"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">{cls.subject}</h3>
                      <p className="text-xs text-muted-foreground">{cls.subjectCode}</p>
                    </div>
                    <Badge variant="default">{cls.time.split(' - ')[0]}</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="h-4 w-4" />
                      <span>{cls.teacher}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>Room {cls.room}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{cls.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {todayClasses.length === 0 && (
        <Alert>
          <Calendar className="h-4 w-4" />
          <AlertDescription>
            No classes scheduled for today ({currentDay}). Enjoy your day!
          </AlertDescription>
        </Alert>
      )}

      {/* Weekly Schedule */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Weekly Schedule</h2>
        {days.map((day) => {
          const classes = getClassesForDay(day)
          const isToday = day === currentDay

          return (
            <Card key={day} className={isToday ? 'border-2 border-primary' : 'border-2'}>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">{day}</CardTitle>
                  {isToday && <Badge variant="default">Today</Badge>}
                  {classes.length > 0 && (
                    <span className="ml-auto text-sm text-muted-foreground">
                      {classes.length} {classes.length === 1 ? 'class' : 'classes'}
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {classes.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No classes scheduled</p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {classes.map((cls) => (
                      <div
                        key={cls.id}
                        className="p-4 rounded-lg border border-border bg-card hover:shadow-sm transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold">{cls.subject}</h3>
                            <p className="text-xs text-muted-foreground">{cls.subjectCode}</p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {cls.time.split(' - ')[0]}
                          </Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <User className="h-4 w-4" />
                            <span>{cls.teacher}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span>Room {cls.room}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>{cls.time}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}













































































// 'use client' 

// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge'
// import { Clock, MapPin, User, Calendar } from 'lucide-react'
// import { mockSchedule } from '@/lib/mock-data'
  
// export default function ClassesPage() { 
//   const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  
//   const getClassesForDay = (day: string) => {
//     return mockSchedule.filter(cls => cls.day === day).sort((a, b) => {
//       const timeA = a.time.split(' - ')[0]
//       const timeB = b.time.split(' - ')[0]
//       return timeA.localeCompare(timeB)
//     })
//   }

//   const getCurrentDay = () => {
//     const dayIndex = new Date().getDay()
//     const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
//     return dayNames[dayIndex]
//   }

//   const currentDay = getCurrentDay()
//   const todayClasses = getClassesForDay(currentDay)

//   return (
//     <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
//       <div className="space-y-2">
//         <h1 className="text-2xl sm:text-3xl font-bold">Class Schedule</h1>
//         <p className="text-sm sm:text-base text-muted-foreground">View your weekly class timetable</p>
//       </div>

//       {/* Today's Classes */}
//       {todayClasses.length > 0 && (
//         <Card className="border-2 bg-primary/5">
//           <CardHeader>
//             <div className="flex items-center gap-2">
//               <Calendar className="h-5 w-5 text-primary" />
//               <CardTitle className="text-xl">Today's Classes - {currentDay}</CardTitle>
//             </div>
//           </CardHeader>
//           <CardContent>
//             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//               {todayClasses.map((cls) => (
//                 <div
//                   key={cls.id}
//                   className="p-4 rounded-lg border-2 border-primary bg-card"
//                 >
//                   <div className="flex items-start justify-between mb-3">
//                     <h3 className="font-semibold text-lg">{cls.subject}</h3>
//                     <Badge variant="default">{cls.time.split(' - ')[0]}</Badge>
//                   </div>
//                   <div className="space-y-2 text-sm">
//                     <div className="flex items-center gap-2 text-muted-foreground">
//                       <User className="h-4 w-4" />
//                       <span>{cls.teacher}</span>
//                     </div>
//                     <div className="flex items-center gap-2 text-muted-foreground">
//                       <MapPin className="h-4 w-4" />
//                       <span>Room {cls.room}</span>
//                     </div>
//                     <div className="flex items-center gap-2 text-muted-foreground">
//                       <Clock className="h-4 w-4" />
//                       <span>{cls.time}</span>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </CardContent>
//         </Card>
//       )}

//       {/* Weekly Schedule */}
//       <div className="space-y-6">
//         <h2 className="text-2xl font-bold">Weekly Schedule</h2>
//         {days.map((day) => {
//           const classes = getClassesForDay(day)
//           const isToday = day === currentDay

//           return (
//             <Card key={day} className={isToday ? 'border-2 border-primary' : 'border-2'}>
//               <CardHeader>
//                 <div className="flex items-center gap-2">
//                   <CardTitle className="text-xl">{day}</CardTitle>
//                   {isToday && <Badge variant="default">Today</Badge>}
//                 </div>
//               </CardHeader>
//               <CardContent>
//                 {classes.length === 0 ? (
//                   <p className="text-muted-foreground text-center py-8">No classes scheduled</p>
//                 ) : (
//                   <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//                     {classes.map((cls) => (
//                       <div
//                         key={cls.id}
//                         className="p-4 rounded-lg border border-border bg-card hover:shadow-sm transition-shadow"
//                       >
//                         <div className="flex items-start justify-between mb-3">
//                           <h3 className="font-semibold">{cls.subject}</h3>
//                           <Badge variant="outline" className="text-xs">
//                             {cls.time.split(' - ')[0]}
//                           </Badge>
//                         </div>
//                         <div className="space-y-2 text-sm">
//                           <div className="flex items-center gap-2 text-muted-foreground">
//                             <User className="h-4 w-4" />
//                             <span>{cls.teacher}</span>
//                           </div>
//                           <div className="flex items-center gap-2 text-muted-foreground">
//                             <MapPin className="h-4 w-4" />
//                             <span>Room {cls.room}</span>
//                           </div>
//                           <div className="flex items-center gap-2 text-muted-foreground">
//                             <Clock className="h-4 w-4" />
//                             <span>{cls.time}</span>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </CardContent>
//             </Card>
//           )
//         })}
//       </div>
//     </div>
//   )
// }
