'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Clock, CheckCircle2, AlertCircle, Award, ArrowRight, Calendar, User, FileText, Loader2, RefreshCcw } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { homeworkApi, HomeworkAssignment, HomeworkSubmission } from '@/lib/api/homework'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface HomeworkWithSubmission extends HomeworkAssignment {
  submission?: HomeworkSubmission
  computedStatus: 'pending' | 'submitted' | 'graded' | 'overdue'
}

export default function HomeworkPage() {
  const { user } = useAuth()
  const [homework, setHomework] = useState<HomeworkWithSubmission[]>([])
  const [submissions, setSubmissions] = useState<HomeworkSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchHomework = async () => {
    if (!user || !user.classId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      console.log('Fetching homework for class:', user.classId)

      // Fetch homework for student's class
      const params: any = {}
      if (user.sectionId) {
        params.section_id = user.sectionId
      }

      const homeworkResponse = await homeworkApi.getByClass(user.classId, params)

      console.log('Homework response:', homeworkResponse)

      // Handle both 'data' and 'result' response structures
      const homeworkData = homeworkResponse.data || homeworkResponse.result

      if (!homeworkResponse.success || !homeworkData) {
        setError(homeworkResponse.message || 'Failed to load homework')
        setLoading(false)
        return
      }

      // Fetch submissions for this student
      const submissionsResponse = await homeworkApi.getAllSubmissions({
        student_id: user.studentId,
      })

      console.log('Submissions response:', submissionsResponse)

      const submissionsData = submissionsResponse.success ? (submissionsResponse.data || submissionsResponse.result || []) : []
      setSubmissions(submissionsData)

      // Combine homework with submissions and compute status
      const homeworkWithSubmissions = homeworkData.map((hw: any) => {
        const submission = submissionsData.find((sub: any) => 
          typeof sub.homework_id === 'object' 
            ? sub.homework_id._id === hw._id 
            : sub.homework_id === hw._id
        )

        // Compute status
        let computedStatus: 'pending' | 'submitted' | 'graded' | 'overdue' = 'pending'
        
        if (submission) {
          if (submission.status === 'evaluated' && submission.marks_obtained !== undefined) {
            computedStatus = 'graded'
          } else if (submission.status === 'submitted' || submission.status === 'late_submission') {
            computedStatus = 'submitted'
          }
        } else {
          // Check if overdue
          const now = new Date()
          const dueDate = new Date(hw.due_date)
          if (now > dueDate) {
            computedStatus = 'overdue'
          }
        }

        return {
          ...hw,
          submission,
          computedStatus,
        }
      })

      setHomework(homeworkWithSubmissions)
    } catch (err: any) {
      console.error('Error fetching homework:', err)
      setError(err.message || 'An error occurred while loading homework')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHomework()
  }, [user])

  const getStatusIcon = (status: 'pending' | 'submitted' | 'graded' | 'overdue') => {
    switch (status) {
      case 'submitted':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />
      case 'graded':
        return <Award className="h-5 w-5 text-primary" />
      case 'overdue':
        return <AlertCircle className="h-5 w-5 text-destructive" />
      default:
        return <Clock className="h-5 w-5 text-accent" />
    }
  }

  const getStatusBadge = (status: 'pending' | 'submitted' | 'graded' | 'overdue') => {
    const variants = {
      pending: { variant: 'default' as const, label: 'Pending' },
      submitted: { variant: 'secondary' as const, label: 'Submitted' },
      overdue: { variant: 'destructive' as const, label: 'Overdue' },
      graded: { variant: 'outline' as const, label: 'Graded' },
    }
    const { variant, label } = variants[status]
    return <Badge variant={variant}>{label}</Badge>
  }

  const getPriorityBadge = (priority: string) => {
    const variants = {
      low: { className: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Low' },
      medium: { className: 'bg-yellow-50 text-yellow-700 border-yellow-200', label: 'Medium' },
      high: { className: 'bg-red-50 text-red-700 border-red-200', label: 'High' },
    }
    const config = variants[priority as keyof typeof variants] || variants.medium
    return <Badge className={`${config.className} border text-xs`}>{config.label} Priority</Badge>
  }

  const renderHomeworkCard = (hw: HomeworkWithSubmission) => (
    <Card key={hw._id} className="border-2 hover:shadow-lg transition-all overflow-hidden">
      <CardHeader>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-xs">{hw.subject_id.subject_name}</Badge>
            {getStatusBadge(hw.computedStatus)}
            {getPriorityBadge(hw.priority)}
          </div>
          {getStatusIcon(hw.computedStatus)}
        </div>
        <CardTitle className="text-lg sm:text-xl line-clamp-2">{hw.title}</CardTitle>
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{hw.description}</p>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Due Date</p>
              <p className="font-medium">
                {new Date(hw.due_date).toLocaleDateString('en-IN', { 
                  day: 'numeric', 
                  month: 'short',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Teacher</p>
              <p className="font-medium truncate">{hw.assigned_by.full_name}</p>
            </div>
          </div>
        </div>

        {hw.attachment_urls && hw.attachment_urls.length > 0 && (
          <div className="flex items-center gap-2 text-sm bg-muted/50 rounded-lg p-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {hw.attachment_urls.length} attachment{hw.attachment_urls.length > 1 ? 's' : ''}
            </span>
          </div>
        )}

        {hw.computedStatus === 'graded' && hw.submission?.marks_obtained !== undefined && (
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Grade</span>
              <span className="text-lg font-bold text-primary">
                {hw.submission.marks_obtained}/{hw.total_marks}
              </span>
            </div>
          </div>
        )}

        <Button asChild variant="default" size="sm" className="w-full">
          <Link href={`/homework/${hw._id}`} className="flex items-center justify-center gap-2">
            View Details & Submit <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )

  // Filter homework by status
  const pending = homework.filter(hw => hw.computedStatus === 'pending')
  const submitted = homework.filter(hw => hw.computedStatus === 'submitted')
  const graded = homework.filter(hw => hw.computedStatus === 'graded')
  const overdue = homework.filter(hw => hw.computedStatus === 'overdue')

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading assignments...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold">Assignments</h1>
          <p className="text-sm sm:text-base text-muted-foreground">View and submit your assignments</p>
        </div>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{error}</span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchHomework}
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

  // No homework state
  if (homework.length === 0) {
    return (
      <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold">Assignments</h1>
          <p className="text-sm sm:text-base text-muted-foreground">View and submit your assignments</p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 gap-3">
            <FileText className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground text-center">No assignments found for your class.</p>
            <Button 
              variant="outline" 
              onClick={fetchHomework}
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
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold">Assignments</h1>
          <p className="text-sm sm:text-base text-muted-foreground">View and submit your assignments</p>
        </div>
        <Button 
          variant="outline" 
          size="sm"
          onClick={fetchHomework}
          disabled={loading}
        >
          <RefreshCcw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto">
          <TabsTrigger value="all" className="text-xs sm:text-sm">
            All ({homework.length})
          </TabsTrigger>
          <TabsTrigger value="pending" className="text-xs sm:text-sm">
            Pending ({pending.length})
          </TabsTrigger>
          <TabsTrigger value="submitted" className="text-xs sm:text-sm">
            Submitted ({submitted.length})
          </TabsTrigger>
          <TabsTrigger value="graded" className="text-xs sm:text-sm">
            Graded ({graded.length})
          </TabsTrigger>
          <TabsTrigger value="overdue" className="text-xs sm:text-sm">
            Overdue ({overdue.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {homework.map(renderHomeworkCard)}
          </div>
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          {pending.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pending.map(renderHomeworkCard)}
            </div>
          ) : (
            <Card className="border-2">
              <CardContent className="pt-6 text-center py-12">
                <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No pending assignments</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="submitted" className="space-y-4">
          {submitted.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {submitted.map(renderHomeworkCard)}
            </div>
          ) : (
            <Card className="border-2">
              <CardContent className="pt-6 text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No submitted assignments</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="graded" className="space-y-4">
          {graded.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {graded.map(renderHomeworkCard)}
            </div>
          ) : (
            <Card className="border-2">
              <CardContent className="pt-6 text-center py-12">
                <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No graded assignments yet</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="overdue" className="space-y-4">
          {overdue.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {overdue.map(renderHomeworkCard)}
            </div>
          ) : (
            <Card className="border-2">
              <CardContent className="pt-6 text-center py-12">
                <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <p className="text-muted-foreground">No overdue assignments!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}


































































































// 'use client'

// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
// import { Clock, CheckCircle2, AlertCircle, Award, ArrowRight, Calendar, User, FileText, File, FileImage, Video } from 'lucide-react'
// import { mockHomework, Homework } from '@/lib/mock-data'
// import Link from 'next/link'
// import Image from 'next/image' 

// export default function HomeworkPage() {
//   const getStatusIcon = (status: Homework['status']) => {
//     switch (status) {
//       case 'submitted':
//         return <CheckCircle2 className="h-5 w-5 text-green-600" />
//       case 'graded':
//         return <Award className="h-5 w-5 text-primary" />
//       case 'overdue':
//         return <AlertCircle className="h-5 w-5 text-destructive" />
//       default:
//         return <Clock className="h-5 w-5 text-accent" />
//     }
//   }

//   const getStatusBadge = (status: Homework['status']) => {
//     const variants: Record<Homework['status'], { variant: 'default' | 'secondary' | 'destructive' | 'outline', label: string }> = {
//       pending: { variant: 'default', label: 'Pending' },
//       submitted: { variant: 'secondary', label: 'Submitted' },
//       overdue: { variant: 'destructive', label: 'Overdue' },
//       graded: { variant: 'outline', label: 'Graded' },
//     }
//     const { variant, label } = variants[status]
//     return <Badge variant={variant}>{label}</Badge>
//   }

//   const getAttachmentIcon = (type?: string) => {
//     if (!type) return null
//     switch (type) {
//       case 'pdf':
//       case 'document':
//         return <File className="h-4 w-4 text-red-600" />
//       case 'image':
//         return <FileImage className="h-4 w-4 text-blue-600" />
//       case 'video':
//         return <Video className="h-4 w-4 text-purple-600" />
//       default:
//         return <FileText className="h-4 w-4" />
//     }
//   }

//   const renderHomeworkCard = (hw: Homework) => (
//     <Card key={hw.id} className="border-2 hover:shadow-lg transition-all overflow-hidden">
//       {hw.attachment?.type === 'image' && (
//         <div className="relative w-full h-40 sm:h-48 overflow-hidden bg-muted">
//           <Image
//             src={hw.attachment.url || "/placeholder.svg"}
//             alt={hw.title}
//             fill
//             className="object-cover"
//           />
//         </div>
//       )}
      
//       <CardHeader>
//         <div className="flex items-start justify-between gap-3 mb-2">
//           <div className="flex items-center gap-2 flex-wrap">
//             <Badge variant="outline" className="text-xs">{hw.subject}</Badge>
//             {getStatusBadge(hw.status)}
//           </div>
//           {getStatusIcon(hw.status)}
//         </div>
//         <CardTitle className="text-lg sm:text-xl line-clamp-2">{hw.title}</CardTitle>
//         <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{hw.description}</p>
//       </CardHeader>
      
//       <CardContent className="space-y-4">
//         <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
//           <div className="flex items-center gap-2">
//             <Calendar className="h-4 w-4 text-muted-foreground" />
//             <div>
//               <p className="text-xs text-muted-foreground">Due Date</p>
//               <p className="font-medium">
//                 {new Date(hw.dueDate).toLocaleDateString('en-IN', { 
//                   day: 'numeric', 
//                   month: 'short',
//                   year: 'numeric'
//                 })}
//               </p>
//             </div>
//           </div>
          
//           <div className="flex items-center gap-2">
//             <User className="h-4 w-4 text-muted-foreground" />
//             <div>
//               <p className="text-xs text-muted-foreground">Teacher</p>
//               <p className="font-medium truncate">{hw.teacherName}</p>
//             </div>
//           </div>
//         </div>

//         {hw.attachment && (
//           <div className="flex items-center gap-2 text-sm bg-muted/50 rounded-lg p-2">
//             {getAttachmentIcon(hw.attachment.type)}
//             <span className="text-xs text-muted-foreground truncate">
//               {hw.attachment.type === 'image' ? 'Image attached' : 
//                hw.attachment.type === 'video' ? 'Video attached' : 
//                'Document attached'}
//             </span>
//           </div>
//         )}

//         {hw.status === 'graded' && hw.grade && (
//           <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
//             <div className="flex items-center justify-between">
//               <span className="text-sm font-medium">Grade</span>
//               <span className="text-lg font-bold text-primary">{hw.grade}/{hw.maxMarks}</span>
//             </div>
//           </div>
//         )}

//         <Button asChild variant="default" size="sm" className="w-full">
//           <Link href={`/homework/${hw.id}`} className="flex items-center justify-center gap-2">
//             View Details & Submit <ArrowRight className="h-4 w-4" />
//           </Link>
//         </Button>
//       </CardContent>
//     </Card>
//   )

//   const pending = mockHomework.filter(hw => hw.status === 'pending')
//   const submitted = mockHomework.filter(hw => hw.status === 'submitted')
//   const graded = mockHomework.filter(hw => hw.status === 'graded')
//   const overdue = mockHomework.filter(hw => hw.status === 'overdue')

//   return (
//     <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
//       <div className="space-y-2">
//         <h1 className="text-2xl sm:text-3xl font-bold">Assignments</h1>
//         <p className="text-sm sm:text-base text-muted-foreground">View and submit your assignments</p>
//       </div>

//       <Tabs defaultValue="all" className="space-y-6">
//         <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto">
//           <TabsTrigger value="all" className="text-xs sm:text-sm">
//             All ({mockHomework.length})
//           </TabsTrigger>
//           <TabsTrigger value="pending" className="text-xs sm:text-sm">
//             Pending ({pending.length})
//           </TabsTrigger>
//           <TabsTrigger value="submitted" className="text-xs sm:text-sm">
//             Submitted ({submitted.length})
//           </TabsTrigger>
//           <TabsTrigger value="graded" className="text-xs sm:text-sm">
//             Graded ({graded.length})
//           </TabsTrigger>
//           <TabsTrigger value="overdue" className="text-xs sm:text-sm">
//             Overdue ({overdue.length})
//           </TabsTrigger>
//         </TabsList>

//         <TabsContent value="all" className="space-y-4">
//           <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//             {mockHomework.map(renderHomeworkCard)}
//           </div>
//         </TabsContent>

//         <TabsContent value="pending" className="space-y-4">
//           {pending.length > 0 ? (
//             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//               {pending.map(renderHomeworkCard)}
//             </div>
//           ) : (
//             <Card className="border-2">
//               <CardContent className="pt-6 text-center py-12">
//                 <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
//                 <p className="text-muted-foreground">No pending assignments</p>
//               </CardContent>
//             </Card>
//           )}
//         </TabsContent>

//         <TabsContent value="submitted" className="space-y-4">
//           {submitted.length > 0 ? (
//             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//               {submitted.map(renderHomeworkCard)}
//             </div>
//           ) : (
//             <Card className="border-2">
//               <CardContent className="pt-6 text-center py-12">
//                 <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
//                 <p className="text-muted-foreground">No submitted assignments</p>
//               </CardContent>
//             </Card>
//           )}
//         </TabsContent>

//         <TabsContent value="graded" className="space-y-4">
//           {graded.length > 0 ? (
//             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//               {graded.map(renderHomeworkCard)}
//             </div>
//           ) : (
//             <Card className="border-2">
//               <CardContent className="pt-6 text-center py-12">
//                 <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
//                 <p className="text-muted-foreground">No graded assignments yet</p>
//               </CardContent>
//             </Card>
//           )}
//         </TabsContent>

//         <TabsContent value="overdue" className="space-y-4">
//           {overdue.length > 0 ? (
//             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//               {overdue.map(renderHomeworkCard)}
//             </div>
//           ) : (
//             <Card className="border-2">
//               <CardContent className="pt-6 text-center py-12">
//                 <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-4" />
//                 <p className="text-muted-foreground">No overdue assignments!</p>
//               </CardContent>
//             </Card>
//           )}
//         </TabsContent>
//       </Tabs>
//     </div>
//   )
// }
