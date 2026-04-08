'use client'

import React, { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Calendar, Clock, User, FileText, Upload, CheckCircle2, AlertCircle, Award, File, Download, Loader2, RefreshCcw } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { homeworkApi, HomeworkAssignment, HomeworkSubmission } from '@/lib/api/homework'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { API_CONFIG } from '@/lib/api/config'

export default function AssignmentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  
  const [assignment, setAssignment] = useState<HomeworkAssignment | null>(null)
  const [submission, setSubmission] = useState<HomeworkSubmission | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [submissionText, setSubmissionText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchAssignmentDetails = async () => {
    if (!params.id || typeof params.id !== 'string' || !user) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      console.log('Fetching assignment:', params.id)

      const homeworkResponse = await homeworkApi.getById(params.id)

      console.log('Assignment response:', homeworkResponse)

      const assignmentData = homeworkResponse.data || homeworkResponse.result

      if (!homeworkResponse.success || !assignmentData) {
        setError('Assignment not found')
        setLoading(false)
        return
      }

      setAssignment(assignmentData)

      const submissionsResponse = await homeworkApi.getAllSubmissions({
        homework_id: params.id,
        student_id: user.studentId,
      })

      console.log('Submission response:', submissionsResponse)

      const submissionsData = submissionsResponse.data || submissionsResponse.result
      
      if (submissionsResponse.success && submissionsData && submissionsData.length > 0) {
        setSubmission(submissionsData[0])
        setSubmissionText(submissionsData[0].submission_text || '')
      }
    } catch (err: any) {
      console.error('Error fetching assignment:', err)
      setError(err.message || 'Failed to load assignment details')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAssignmentDetails()
  }, [params.id, user])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      setSelectedFiles(prev => [...prev, ...files])
    }
  }

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleDownload = async (url: string, fileName: string) => {
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error('Download failed')
      
      const blob = await response.blob()
      const blobUrl = window.URL.createObjectURL(blob)
      
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      
      document.body.removeChild(link)
      window.URL.revokeObjectURL(blobUrl)
    } catch (err) {
      console.error('Download error:', err)
      window.open(url, '_blank')
    }
  }

  const handleSubmit = async () => {
    if (!assignment || !user) return

    if (selectedFiles.length === 0 && !submissionText.trim()) {
      alert('Please add either a file or submission text')
      return
    }

    setIsSubmitting(true)

    try {
      if (submission) {
        await homeworkApi.updateSubmission(submission._id, {
          homework_id: assignment._id,
          student_id: user.studentId,
          submission_text: submissionText,
          status: 'submitted',
          attachments: selectedFiles.length > 0 ? selectedFiles : undefined,
        })
      } else {
        await homeworkApi.createSubmission({
          homework_id: assignment._id,
          student_id: user.studentId,
          submission_text: submissionText,
          status: 'submitted',
          attachments: selectedFiles.length > 0 ? selectedFiles : undefined,
        })
      }

      alert('Assignment submitted successfully!')
      
      await fetchAssignmentDetails()
      
      setSelectedFiles([])
      
    } catch (err: any) {
      console.error('Submission error:', err)
      alert(err.message || 'Failed to submit assignment')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getComputedStatus = (): 'pending' | 'submitted' | 'graded' | 'overdue' => {
    if (!assignment) return 'pending'

    if (submission) {
      if (submission.status === 'evaluated' && submission.marks_obtained !== undefined) {
        return 'graded'
      }
      if (submission.status === 'submitted' || submission.status === 'late_submission') {
        return 'submitted'
      }
    }

    const now = new Date()
    const dueDate = new Date(assignment.due_date)
    if (now > dueDate) {
      return 'overdue'
    }

    return 'pending'
  }

  const getStatusIcon = () => {
    const status = getComputedStatus()
    switch (status) {
      case 'submitted':
        return <CheckCircle2 className="h-6 w-6 text-green-600" />
      case 'graded':
        return <Award className="h-6 w-6 text-primary" />
      case 'overdue':
        return <AlertCircle className="h-6 w-6 text-destructive" />
      default:
        return <Clock className="h-6 w-6 text-accent" />
    }
  }

  const getStatusBadge = () => {
    const status = getComputedStatus()
    const variants = {
      pending: { variant: 'default' as const, label: 'Pending' },
      submitted: { variant: 'secondary' as const, label: 'Submitted' },
      overdue: { variant: 'destructive' as const, label: 'Overdue' },
      graded: { variant: 'outline' as const, label: 'Graded' },
    }
    const { variant, label } = variants[status]
    return <Badge variant={variant} className="text-sm">{label}</Badge>
  }

  const renderAttachments = () => {
    if (!assignment?.attachment_urls || assignment.attachment_urls.length === 0) return null

    return (
      <div className="space-y-4">
        <h3 className="text-base sm:text-lg font-semibold">Assignment Materials</h3>
        <div className="space-y-2">
          {assignment.attachment_urls.map((attachment, index) => {
            const fullUrl = `${API_CONFIG.BASE_URL}${attachment}`
            const fileName = attachment.split('/').pop() || 'Document'
            return (
              <div
                key={index}
                className="flex items-center justify-between p-3 sm:p-4 border-2 border-border rounded-lg bg-muted/30"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <File className="h-5 w-5 text-blue-600 flex-shrink-0" />
                  <span className="text-sm font-medium truncate">{fileName}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="ml-2 flex-shrink-0"
                  onClick={() => handleDownload(fullUrl, fileName)}
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading assignment details...</p>
        </div>
      </div>
    )
  }

  if (error || !assignment) {
    return ( 
      <div className="min-h-screen flex items-center justify-center px-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Assignment Not Found</h2>
            <p className="text-muted-foreground mb-4">{error || "The assignment you're looking for doesn't exist."}</p>
            <div className="flex gap-2">
              <Button asChild className="flex-1">
                <Link href="/homework">Back to Assignments</Link>
              </Button>
              <Button variant="outline" onClick={fetchAssignmentDetails}>
                <RefreshCcw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const computedStatus = getComputedStatus()

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Back Button */}
        <Button asChild variant="ghost" className="mb-4 sm:mb-6">
          <Link href="/homework" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Assignments
          </Link>
        </Button>

        {/* Header Card */}
        <Card className="border-2 mb-6">
          <CardHeader className="space-y-4 p-4 sm:p-6">
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className="text-xs sm:text-sm">
                    {assignment.subject_id.subject_name}
                  </Badge>
                  {getStatusBadge()}
                </div>
                <div className="flex-shrink-0">
                  {getStatusIcon()}
                </div>
              </div>
              <div className="space-y-2">
                <CardTitle className="text-xl sm:text-2xl md:text-3xl leading-tight break-words">
                  {assignment.title}
                </CardTitle>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {assignment.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 border-t">
              <div className="flex items-center gap-2 sm:gap-3">
                <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Due Date</p>
                  <p className="font-medium text-sm sm:text-base break-words">
                    {new Date(assignment.due_date).toLocaleDateString('en-IN', { 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <User className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Teacher</p>
                  <p className="font-medium text-sm sm:text-base truncate">
                    {assignment.assigned_by.full_name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Max Marks</p>
                  <p className="font-medium text-sm sm:text-base">{assignment.total_marks}</p>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Instructions */}
            {assignment.instructions && (
              <Card className="border-2">
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="text-lg sm:text-xl">Instructions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                  <div className="prose prose-sm sm:prose-base max-w-none">
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line break-words">
                      {assignment.instructions}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Assignment Materials */}
            <Card className="border-2">
              <CardContent className="pt-4 sm:pt-6 p-4 sm:p-6">
                {renderAttachments()}
                {(!assignment.attachment_urls || assignment.attachment_urls.length === 0) && (
                  <p className="text-muted-foreground text-center py-8">No materials attached</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Submission Section */}
          <div className="lg:col-span-1">
            <Card className="border-2 lg:sticky lg:top-4">
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-lg sm:text-xl">Submit Assignment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
                {computedStatus === 'submitted' || computedStatus === 'graded' ? (
                  <div className="space-y-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                        <p className="font-semibold text-green-900">Submitted Successfully</p>
                        {submission?.is_late && (
                          <Badge variant="destructive" className="text-xs">Late</Badge>
                        )}
                      </div>
                      {submission && (
                        <p className="text-sm text-green-700">
                          Submitted on {new Date(submission.submission_date || submission.submitted_at || submission.createdAt).toLocaleDateString('en-IN', { 
                            day: 'numeric', 
                            month: 'long',
                            year: 'numeric'
                          })} at {new Date(submission.submission_date || submission.submitted_at || submission.createdAt).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      )}
                      {submission?.submission_text && (
                        <div className="mt-3 pt-3 border-t border-green-200">
                          <p className="text-xs font-semibold text-green-900 mb-1">Your Submission:</p>
                          <p className="text-sm text-green-700 line-clamp-3">{submission.submission_text}</p>
                        </div>
                      )}
                      {submission?.attachment_urls && submission.attachment_urls.length > 0 && (
                        <p className="text-sm text-green-700 mt-2">
                          📎 {submission.attachment_urls.length} file(s) submitted
                        </p>
                      )}
                    </div>

                    {computedStatus === 'graded' && submission?.marks_obtained !== undefined && (
                      <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                        <p className="font-semibold mb-1">Grade Received</p>
                        <p className="text-3xl font-bold text-primary">
                          {submission.marks_obtained}/{assignment.total_marks}
                        </p>
                        {submission.feedback && (
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-sm font-semibold mb-1">Feedback:</p>
                            <p className="text-sm text-muted-foreground">{submission.feedback}</p>
                          </div>
                        )}
                        {submission.evaluated_by && typeof submission.evaluated_by === 'object' && (
                          <div className="mt-2">
                            <p className="text-xs text-muted-foreground">
                              Evaluated by: {submission.evaluated_by.full_name}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="submission-text" className="text-sm font-medium mb-2 block">
                        Your Answer / Notes
                      </Label>
                      <Textarea
                        id="submission-text"
                        placeholder="Type your answer or add notes here..."
                        value={submissionText}
                        onChange={(e) => setSubmissionText(e.target.value)}
                        rows={5}
                        className="resize-none"
                      />
                    </div>

                    <div>
                      <Label htmlFor="file-upload" className="text-sm font-medium mb-2 block">
                        Upload Files (Optional)
                      </Label>
                      <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
                        <Input
                          id="file-upload"
                          type="file"
                          onChange={handleFileChange}
                          className="hidden"
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                          multiple
                        />
                        <label htmlFor="file-upload" className="cursor-pointer">
                          <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                          <p className="text-sm font-medium mb-1">Click to upload files</p>
                          <p className="text-xs text-muted-foreground">
                            PDF, DOC, or Images (max 10MB each)
                          </p>
                        </label>
                      </div>

                      {selectedFiles.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {selectedFiles.map((file, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                              <span className="text-sm truncate">{file.name}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeFile(index)}
                                className="h-6 w-6 p-0"
                              >
                                ×
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <Button
                      onClick={handleSubmit}
                      disabled={isSubmitting || (selectedFiles.length === 0 && !submissionText.trim())}
                      className="w-full"
                      size="lg"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          {submission ? 'Update Submission' : 'Submit Assignment'}
                        </>
                      )}
                    </Button>

                    {computedStatus === 'overdue' && (
                      <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                        <p className="text-xs text-destructive font-medium">
                          This assignment is overdue. Late submissions may receive reduced marks.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

























































































// 'use client'

// import React, { useEffect, useState } from 'react'
// import { useParams, useRouter } from 'next/navigation'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import { Label } from '@/components/ui/label'
// import { Textarea } from '@/components/ui/textarea'
// import { Input } from '@/components/ui/input'
// import { ArrowLeft, Calendar, Clock, User, FileText, Upload, CheckCircle2, AlertCircle, Award, File, Download, Loader2, RefreshCcw } from 'lucide-react'
// import Link from 'next/link'
// import { useAuth } from '@/lib/auth-context'
// import { homeworkApi, HomeworkAssignment, HomeworkSubmission } from '@/lib/api/homework'
// import { Alert, AlertDescription } from '@/components/ui/alert'
// import { API_CONFIG } from '@/lib/api/config'
// export default function AssignmentDetailPage() {
//   const params = useParams()
//   const router = useRouter()
//   const { user } = useAuth()
  
//   const [assignment, setAssignment] = useState<HomeworkAssignment | null>(null)
//   const [submission, setSubmission] = useState<HomeworkSubmission | null>(null)
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState<string | null>(null)
  
//   const [selectedFiles, setSelectedFiles] = useState<File[]>([])
//   const [submissionText, setSubmissionText] = useState('')
//   const [isSubmitting, setIsSubmitting] = useState(false)

//   const fetchAssignmentDetails = async () => {
//     if (!params.id || typeof params.id !== 'string' || !user) {
//       setLoading(false)
//       return
//     }

//     try {
//       setLoading(true)
//       setError(null)

//       console.log('Fetching assignment:', params.id)

//       // Fetch assignment details
//       const homeworkResponse = await homeworkApi.getById(params.id)

//       console.log('Assignment response:', homeworkResponse)

//       // Handle both 'data' and 'result' response structures
//       const assignmentData = homeworkResponse.data || homeworkResponse.result

//       if (!homeworkResponse.success || !assignmentData) {
//         setError('Assignment not found')
//         setLoading(false)
//         return
//       }

//       setAssignment(assignmentData)

//       // Fetch student's submission if exists
//       const submissionsResponse = await homeworkApi.getAllSubmissions({
//         homework_id: params.id,
//         student_id: user.studentId,
//       })

//       console.log('Submission response:', submissionsResponse)

//       const submissionsData = submissionsResponse.data || submissionsResponse.result
      
//       if (submissionsResponse.success && submissionsData && submissionsData.length > 0) {
//         setSubmission(submissionsData[0])
//         setSubmissionText(submissionsData[0].submission_text || '')
//       }
//     } catch (err: any) {
//       console.error('Error fetching assignment:', err)
//       setError(err.message || 'Failed to load assignment details')
//     } finally {
//       setLoading(false)
//     }
//   }

//   useEffect(() => {
//     fetchAssignmentDetails()
//   }, [params.id, user])

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const files = Array.from(e.target.files || [])
//     if (files.length > 0) {
//       setSelectedFiles(prev => [...prev, ...files])
//     }
//   }

//   const removeFile = (index: number) => {
//     setSelectedFiles(prev => prev.filter((_, i) => i !== index))
//   }

//   const handleSubmit = async () => {
//     if (!assignment || !user) return

//     if (selectedFiles.length === 0 && !submissionText.trim()) {
//       alert('Please add either a file or submission text')
//       return
//     }

//     setIsSubmitting(true)

//     try {
//       // Check if submission already exists
//       if (submission) {
//         // Update existing submission
//         await homeworkApi.updateSubmission(submission._id, {
//           homework_id: assignment._id,
//           student_id: user.studentId,
//           submission_text: submissionText,
//           status: 'submitted',
//           attachments: selectedFiles.length > 0 ? selectedFiles : undefined,
//         })
//       } else {
//         // Create new submission
//         await homeworkApi.createSubmission({
//           homework_id: assignment._id,
//           student_id: user.studentId,
//           submission_text: submissionText,
//           status: 'submitted',
//           attachments: selectedFiles.length > 0 ? selectedFiles : undefined,
//         })
//       }

//       alert('Assignment submitted successfully!')
      
//       // Refresh the data
//       await fetchAssignmentDetails()
      
//       // Clear form
//       setSelectedFiles([])
      
//     } catch (err: any) {
//       console.error('Submission error:', err)
//       alert(err.message || 'Failed to submit assignment')
//     } finally {
//       setIsSubmitting(false)
//     }
//   }

//   const getComputedStatus = (): 'pending' | 'submitted' | 'graded' | 'overdue' => {
//     if (!assignment) return 'pending'

//     if (submission) {
//       if (submission.status === 'evaluated' && submission.marks_obtained !== undefined) {
//         return 'graded'
//       }
//       if (submission.status === 'submitted' || submission.status === 'late_submission') {
//         return 'submitted'
//       }
//     }

//     // Check if overdue
//     const now = new Date()
//     const dueDate = new Date(assignment.due_date)
//     if (now > dueDate) {
//       return 'overdue'
//     }

//     return 'pending'
//   }

//   const getStatusIcon = () => {
//     const status = getComputedStatus()
//     switch (status) {
//       case 'submitted':
//         return <CheckCircle2 className="h-6 w-6 text-green-600" />
//       case 'graded':
//         return <Award className="h-6 w-6 text-primary" />
//       case 'overdue':
//         return <AlertCircle className="h-6 w-6 text-destructive" />
//       default:
//         return <Clock className="h-6 w-6 text-accent" />
//     }
//   }

//   const getStatusBadge = () => {
//     const status = getComputedStatus()
//     const variants = {
//       pending: { variant: 'default' as const, label: 'Pending' },
//       submitted: { variant: 'secondary' as const, label: 'Submitted' },
//       overdue: { variant: 'destructive' as const, label: 'Overdue' },
//       graded: { variant: 'outline' as const, label: 'Graded' },
//     }
//     const { variant, label } = variants[status]
//     return <Badge variant={variant} className="text-sm">{label}</Badge>
//   }

//   const renderAttachments = () => {
//     if (!assignment?.attachment_urls || assignment.attachment_urls.length === 0) return null

//     return (
//       <div className="space-y-4">
//         <h3 className="text-base sm:text-lg font-semibold">Assignment Materials</h3>
//         <div className="space-y-2">
//           {assignment.attachment_urls.map((attachment, index) => {
//             const fileName = attachment.split('/').pop() || 'Document'
//             return (
//               <div
//                 key={index}
//                 className="flex items-center justify-between p-3 sm:p-4 border-2 border-border rounded-lg bg-muted/30"
//               >
//                 <div className="flex items-center gap-3 flex-1 min-w-0">
//                   <File className="h-5 w-5 text-blue-600 flex-shrink-0" />
//                   <span className="text-sm font-medium truncate">{fileName}</span>
//                 </div>
//                 <Button asChild variant="outline" size="sm" className="ml-2 flex-shrink-0">
//                   {/* <a href={attachment} target="_blank" rel="noopener noreferrer" download> */}
//                     <a href={`${API_CONFIG.BASE_URL}${attachment}`} target="_blank" rel="noopener noreferrer" download>
//                     <Download className="h-4 w-4" />
//                   {/* </a> */}</a>
//                 </Button>
//               </div>
//             )
//           })}
//         </div>
//       </div>
//     )
//   }

//   // Loading state
//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-[60vh]">
//         <div className="flex flex-col items-center gap-3">
//           <Loader2 className="h-8 w-8 animate-spin text-primary" />
//           <p className="text-muted-foreground">Loading assignment details...</p>
//         </div>
//       </div>
//     )
//   }

//   // Error state
//   if (error || !assignment) {
//     return ( 
//       <div className="min-h-screen flex items-center justify-center px-4">
//         <Card className="max-w-md w-full">
//           <CardContent className="pt-6 text-center">
//             <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
//             <h2 className="text-xl font-semibold mb-2">Assignment Not Found</h2>
//             <p className="text-muted-foreground mb-4">{error || "The assignment you're looking for doesn't exist."}</p>
//             <div className="flex gap-2">
//               <Button asChild className="flex-1">
//                 <Link href="/homework">Back to Assignments</Link>
//               </Button>
//               <Button variant="outline" onClick={fetchAssignmentDetails}>
//                 <RefreshCcw className="h-4 w-4 mr-2" />
//                 Retry
//               </Button>
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     )
//   }

//   const computedStatus = getComputedStatus()

//   return (
//     <div className="min-h-screen bg-background">
//       <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
//         {/* Back Button */}
//         <Button asChild variant="ghost" className="mb-4 sm:mb-6">
//           <Link href="/homework" className="flex items-center gap-2">
//             <ArrowLeft className="h-4 w-4" />
//             Back to Assignments
//           </Link>
//         </Button>

//         {/* Header Card */}
//         <Card className="border-2 mb-6">
//           <CardHeader className="space-y-4 p-4 sm:p-6">
//             <div className="flex flex-col gap-3">
//               <div className="flex items-start justify-between gap-3">
//                 <div className="flex items-center gap-2 flex-wrap">
//                   <Badge variant="outline" className="text-xs sm:text-sm">
//                     {assignment.subject_id.subject_name}
//                   </Badge>
//                   {getStatusBadge()}
//                 </div>
//                 <div className="flex-shrink-0">
//                   {getStatusIcon()}
//                 </div>
//               </div>
//               <div className="space-y-2">
//                 <CardTitle className="text-xl sm:text-2xl md:text-3xl leading-tight break-words">
//                   {assignment.title}
//                 </CardTitle>
//                 <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
//                   {assignment.description}
//                 </p>
//               </div>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 border-t">
//               <div className="flex items-center gap-2 sm:gap-3">
//                 <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0" />
//                 <div className="min-w-0">
//                   <p className="text-xs text-muted-foreground">Due Date</p>
//                   <p className="font-medium text-sm sm:text-base break-words">
//                     {new Date(assignment.due_date).toLocaleDateString('en-IN', { 
//                       day: 'numeric', 
//                       month: 'long', 
//                       year: 'numeric' 
//                     })}
//                   </p>
//                 </div>
//               </div>
//               <div className="flex items-center gap-2 sm:gap-3">
//                 <User className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0" />
//                 <div className="min-w-0">
//                   <p className="text-xs text-muted-foreground">Teacher</p>
//                   <p className="font-medium text-sm sm:text-base truncate">
//                     {assignment.assigned_by.full_name}
//                   </p>
//                 </div>
//               </div>
//               <div className="flex items-center gap-2 sm:gap-3">
//                 <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground flex-shrink-0" />
//                 <div className="min-w-0">
//                   <p className="text-xs text-muted-foreground">Max Marks</p>
//                   <p className="font-medium text-sm sm:text-base">{assignment.total_marks}</p>
//                 </div>
//               </div>
//             </div>
//           </CardHeader>
//         </Card>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           {/* Main Content */}
//           <div className="lg:col-span-2 space-y-6">
//             {/* Instructions */}
//             {assignment.instructions && (
//               <Card className="border-2">
//                 <CardHeader className="p-4 sm:p-6">
//                   <CardTitle className="text-lg sm:text-xl">Instructions</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
//                   <div className="prose prose-sm sm:prose-base max-w-none">
//                     <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line break-words">
//                       {assignment.instructions}
//                     </p>
//                   </div>
//                 </CardContent>
//               </Card>
//             )}

//             {/* Assignment Materials */}
//             <Card className="border-2">
//               <CardContent className="pt-4 sm:pt-6 p-4 sm:p-6">
//                 {renderAttachments()}
//                 {(!assignment.attachment_urls || assignment.attachment_urls.length === 0) && (
//                   <p className="text-muted-foreground text-center py-8">No materials attached</p>
//                 )}
//               </CardContent>
//             </Card>
//           </div>

//           {/* Submission Section */}
//           <div className="lg:col-span-1">
//             <Card className="border-2 lg:sticky lg:top-4">
//               <CardHeader className="p-4 sm:p-6">
//                 <CardTitle className="text-lg sm:text-xl">Submit Assignment</CardTitle>
//               </CardHeader>
//               <CardContent className="space-y-4 p-4 sm:p-6 pt-0">
//                 {computedStatus === 'submitted' || computedStatus === 'graded' ? (
//                   <div className="space-y-4">
//                     <div className="bg-green-50 border border-green-200 rounded-lg p-4">
//                       <div className="flex items-center gap-2 mb-2">
//                         <CheckCircle2 className="h-5 w-5 text-green-600" />
//                         <p className="font-semibold text-green-900">Submitted Successfully</p>
//                         {submission?.is_late && (
//                           <Badge variant="destructive" className="text-xs">Late</Badge>
//                         )}
//                       </div>
//                       {submission && (
//                         <p className="text-sm text-green-700">
//                           Submitted on {new Date(submission.submission_date || submission.submitted_at || submission.createdAt).toLocaleDateString('en-IN', { 
//                             day: 'numeric', 
//                             month: 'long',
//                             year: 'numeric'
//                           })} at {new Date(submission.submission_date || submission.submitted_at || submission.createdAt).toLocaleTimeString('en-IN', {
//                             hour: '2-digit',
//                             minute: '2-digit'
//                           })}
//                         </p>
//                       )}
//                       {submission?.submission_text && (
//                         <div className="mt-3 pt-3 border-t border-green-200">
//                           <p className="text-xs font-semibold text-green-900 mb-1">Your Submission:</p>
//                           <p className="text-sm text-green-700 line-clamp-3">{submission.submission_text}</p>
//                         </div>
//                       )}
//                       {submission?.attachment_urls && submission.attachment_urls.length > 0 && (
//                         <p className="text-sm text-green-700 mt-2">
//                           📎 {submission.attachment_urls.length} file(s) submitted
//                         </p>
//                       )}
//                     </div>

//                     {computedStatus === 'graded' && submission?.marks_obtained !== undefined && (
//                       <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
//                         <p className="font-semibold mb-1">Grade Received</p>
//                         <p className="text-3xl font-bold text-primary">
//                           {submission.marks_obtained}/{assignment.total_marks}
//                         </p>
//                         {submission.feedback && (
//                           <div className="mt-3 pt-3 border-t">
//                             <p className="text-sm font-semibold mb-1">Feedback:</p>
//                             <p className="text-sm text-muted-foreground">{submission.feedback}</p>
//                           </div>
//                         )}
//                         {submission.evaluated_by && typeof submission.evaluated_by === 'object' && (
//                           <div className="mt-2">
//                             <p className="text-xs text-muted-foreground">
//                               Evaluated by: {submission.evaluated_by.full_name}
//                             </p>
//                           </div>
//                         )}
//                       </div>
//                     )}

//                     {/* Show submission text for graded/submitted assignments */}
//                     {/* {(computedStatus === 'graded' || computedStatus === 'submitted') && submission?.submission_text && (
//                       <div className="border border-border rounded-lg p-4">
//                         <p className="font-semibold mb-2 text-sm">Your Submission Text:</p>
//                         <p className="text-sm text-muted-foreground whitespace-pre-line">{submission.submission_text}</p>
//                       </div>
//                     )} */}

//                     {/* Show submitted files for graded assignments */}
//                     {/* {computedStatus === 'graded' && submission?.attachment_urls && submission.attachment_urls.length > 0 && (
//                       <div className="border border-border rounded-lg p-4">
//                         <p className="font-semibold mb-3 text-sm">Your Submitted Files:</p>
//                         <div className="space-y-2">
//                           {submission.attachment_urls.map((url, index) => {
//                             const fileName = url.split('/').pop() || `File ${index + 1}`
//                             return (
//                               <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded">
//                                 <div className="flex items-center gap-2">
//                                   <File className="h-4 w-4 text-blue-600" />
//                                   <span className="text-sm truncate">{fileName}</span>
//                                 </div>
//                                 <Button asChild variant="ghost" size="sm">
//                                   <a href={url} target="_blank" rel="noopener noreferrer" download>
//                                     <Download className="h-4 w-4" />
//                                   </a>
//                                 </Button>
//                               </div>
//                             )
//                           })}
//                         </div>
//                       </div>
//                     )} */}
//                   </div>
//                 ) : (
//                   <div className="space-y-4">
//                     <div>
//                       <Label htmlFor="submission-text" className="text-sm font-medium mb-2 block">
//                         Your Answer / Notes
//                       </Label>
//                       <Textarea
//                         id="submission-text"
//                         placeholder="Type your answer or add notes here..."
//                         value={submissionText}
//                         onChange={(e) => setSubmissionText(e.target.value)}
//                         rows={5}
//                         className="resize-none"
//                       />
//                     </div>

//                     <div>
//                       <Label htmlFor="file-upload" className="text-sm font-medium mb-2 block">
//                         Upload Files (Optional)
//                       </Label>
//                       <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
//                         <Input
//                           id="file-upload"
//                           type="file"
//                           onChange={handleFileChange}
//                           className="hidden"
//                           accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
//                           multiple
//                         />
//                         <label htmlFor="file-upload" className="cursor-pointer">
//                           <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
//                           <p className="text-sm font-medium mb-1">Click to upload files</p>
//                           <p className="text-xs text-muted-foreground">
//                             PDF, DOC, or Images (max 10MB each)
//                           </p>
//                         </label>
//                       </div>

//                       {selectedFiles.length > 0 && (
//                         <div className="mt-3 space-y-2">
//                           {selectedFiles.map((file, index) => (
//                             <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
//                               <span className="text-sm truncate">{file.name}</span>
//                               <Button
//                                 variant="ghost"
//                                 size="sm"
//                                 onClick={() => removeFile(index)}
//                                 className="h-6 w-6 p-0"
//                               >
//                                 ×
//                               </Button>
//                             </div>
//                           ))}
//                         </div>
//                       )}
//                     </div>

//                     <Button
//                       onClick={handleSubmit}
//                       disabled={isSubmitting || (selectedFiles.length === 0 && !submissionText.trim())}
//                       className="w-full"
//                       size="lg"
//                     >
//                       {isSubmitting ? (
//                         <>
//                           <Loader2 className="h-4 w-4 mr-2 animate-spin" />
//                           Submitting...
//                         </>
//                       ) : (
//                         <>
//                           <Upload className="h-4 w-4 mr-2" />
//                           {submission ? 'Update Submission' : 'Submit Assignment'}
//                         </>
//                       )}
//                     </Button>

//                     {computedStatus === 'overdue' && (
//                       <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
//                         <p className="text-xs text-destructive font-medium">
//                           This assignment is overdue. Late submissions may receive reduced marks.
//                         </p>
//                       </div>
//                     )}
//                   </div>
//                 )}
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }
