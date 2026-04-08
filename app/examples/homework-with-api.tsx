'use client'

import React from "react"

// EXAMPLE: How to integrate API calls in Homework page
// Shows listing, filtering, and submission

import { useState } from 'react'
import { useHomeworkList, useSubmitHomework } from '@/lib/hooks/useHomework'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CheckCircle2, Clock, AlertCircle, Upload } from 'lucide-react'
import { toast } from 'sonner'

export default function HomeworkWithAPI() {
  const [statusFilter, setStatusFilter] = useState('all')
  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [submission, setSubmission] = useState('')
  const [attachments, setAttachments] = useState<File[]>([])

  // Fetch homework list with filters
  const filters = statusFilter !== 'all' ? { status: statusFilter } : undefined
  const { data: homeworkList, loading, error, refetch } = useHomeworkList(filters)

  // Submit homework mutation
  const { mutate: submitHomework, loading: submitting } = useSubmitHomework()

  const handleSubmit = async (homeworkId: string) => {
    if (!submission.trim()) {
      toast.error('Please enter your submission')
      return
    }

    const result = await submitHomework({
      homeworkId,
      submission,
      attachments: attachments.length > 0 ? attachments : undefined,
    })

    if (result.success) {
      toast.success('Homework submitted successfully!')
      setSubmission('')
      setAttachments([])
      setSubmittingId(null)
      refetch() // Refresh the list
    } else {
      toast.error(result.error || 'Failed to submit homework')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments(Array.from(e.target.files))
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <h3 className="text-lg font-semibold">Error loading homework</h3>
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button onClick={refetch}>Try Again</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Homework</h1>
        <div className="flex gap-2">
          <Button
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('all')}
          >
            All
          </Button>
          <Button
            variant={statusFilter === 'pending' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('pending')}
          >
            Pending
          </Button>
          <Button
            variant={statusFilter === 'completed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatusFilter('completed')}
          >
            Completed
          </Button>
        </div>
      </div>

      {/* Homework List */}
      <div className="space-y-4">
        {homeworkList?.map((homework) => (
          <Card key={homework.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{homework.title}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {homework.subject} • Due: {new Date(homework.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <Badge
                  variant={
                    homework.status === 'completed'
                      ? 'default'
                      : homework.status === 'overdue'
                      ? 'destructive'
                      : 'secondary'
                  }
                >
                  {homework.status === 'completed' && <CheckCircle2 className="h-3 w-3 mr-1" />}
                  {homework.status === 'pending' && <Clock className="h-3 w-3 mr-1" />}
                  {homework.status === 'overdue' && <AlertCircle className="h-3 w-3 mr-1" />}
                  {homework.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-4">{homework.description}</p>

              {homework.status === 'pending' && submittingId !== homework.id && (
                <Button onClick={() => setSubmittingId(homework.id)} size="sm">
                  Submit Homework
                </Button>
              )}

              {submittingId === homework.id && (
                <div className="space-y-4 mt-4 border-t pt-4">
                  <div>
                    <Label htmlFor="submission">Your Submission</Label>
                    <Textarea
                      id="submission"
                      placeholder="Enter your homework submission..."
                      value={submission}
                      onChange={(e) => setSubmission(e.target.value)}
                      rows={4}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="attachments">Attachments (Optional)</Label>
                    <Input
                      id="attachments"
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="mt-2"
                    />
                    {attachments.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {attachments.length} file(s) selected
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleSubmit(homework.id)}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Upload className="h-4 w-4 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Submit
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSubmittingId(null)
                        setSubmission('')
                        setAttachments([])
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {homework.status === 'completed' && homework.submittedAt && (
                <div className="mt-4 p-3 rounded-lg bg-muted">
                  <p className="text-sm font-medium text-green-600">
                    ✓ Submitted on {new Date(homework.submittedAt).toLocaleDateString()}
                  </p>
                  {homework.grade && (
                    <p className="text-sm mt-1">
                      Grade: <span className="font-semibold">{homework.grade}</span>
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {homeworkList?.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">No homework found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
