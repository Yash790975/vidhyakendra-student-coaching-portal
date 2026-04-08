'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft, Calendar, User, AlertCircle, BookOpen,
  Megaphone, FileText, Pin, Loader2, Download, Newspaper, Clock
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { noticesApi, Notice } from '@/lib/api/notices'
import { API_CONFIG } from '@/lib/api'

const CATEGORY_CONFIG = {
  urgent:   { label: 'Urgent',   gradient: 'from-red-500 via-red-600 to-red-700',        icon: <AlertCircle className="h-6 w-6 text-white" />, badge: 'bg-red-100 text-red-800' },
  academic: { label: 'Academic', gradient: 'from-primary via-primary/95 to-secondary',    icon: <BookOpen    className="h-6 w-6 text-white" />, badge: 'bg-blue-100 text-blue-800' },
  events:   { label: 'Events',   gradient: 'from-purple-500 via-purple-600 to-purple-700',icon: <Calendar    className="h-6 w-6 text-white" />, badge: 'bg-purple-100 text-purple-800' },
  news:     { label: 'News',     gradient: 'from-orange-500 via-orange-600 to-orange-700',icon: <Newspaper   className="h-6 w-6 text-white" />, badge: 'bg-orange-100 text-orange-800' },
}

export default function NoticeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string

  const [notice, setNotice] = useState<Notice | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // const BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/sms', '') || 'http://localhost:4000'

  useEffect(() => {
    if (!id) return
    const fetch = async () => {
      try {
        setLoading(true)
        const res = await noticesApi.getById(id)
        const data = res.data || res.result
        if (!res.success || !data) {
          setError('Notice not found')
        } else {
          setNotice(Array.isArray(data) ? data[0] : data)
        }
      } catch (e: any) {
        setError(e.message || 'Failed to load notice')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading notice...</p>
        </div>
      </div>
    )
  }

  if (error || !notice) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-8 pb-8 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Notice Not Found</h2>
            <p className="text-muted-foreground mb-6">{error || "This notice doesn't exist."}</p>
            <Button onClick={() => router.push('/notices')}>
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Notices
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const cfg = CATEGORY_CONFIG[notice.category] ?? CATEGORY_CONFIG.news
  const creatorName = typeof notice.createdBy === 'object'
    ? (notice.createdBy.full_name || notice.createdBy.name || 'Admin')
    : 'Admin'
  const instituteName = typeof notice.instituteId === 'object'
    ? notice.instituteId.institute_name
    : ''
  const isImageAttachment = notice.docUrl && /\.(jpg|jpeg|png|gif|webp)$/i.test(notice.docUrl)

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Header */}
      <div className={cn('bg-gradient-to-br p-4 sm:p-6 md:p-8', cfg.gradient)}>
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            className="mb-4 text-white hover:bg-white/10"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>

          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm flex-shrink-0">
              {cfg.icon}
            </div>

            <div className="flex-1 text-white">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge className={cn(cfg.badge, 'border-0 capitalize')}>{cfg.label}</Badge>
                {notice.isPinned && (
                  <Badge className="bg-white/20 text-white border-white/30 gap-1">
                    <Pin className="h-3 w-3 fill-white" /> Pinned
                  </Badge>
                )}
                <Badge className={cn(
                  'border-0 capitalize',
                  notice.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                )}>
                  {notice.status}
                </Badge>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 leading-tight">{notice.title}</h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-white/90">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>{creatorName}</span>
                  <span className="opacity-60 capitalize">({notice.createdByRole?.replace('_', ' ')})</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
                {instituteName && (
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    <span>{instituteName}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">

        {/* Image attachment */}
        {isImageAttachment && (
          <div className="rounded-xl overflow-hidden border-2 shadow-md">
            <img
              src={`${API_CONFIG.BASE_URL}${notice.docUrl}`}
              alt={notice.title}
              className="w-full max-h-96 object-cover"
            />
          </div>
        )}

        {/* Content */}
        <Card className="border-2 shadow-lg">
          <CardContent className="pt-6 space-y-6">

            {/* Summary */}
            <div>
              <h2 className="text-lg font-semibold mb-3 text-primary">Summary</h2>
              <p className="text-base leading-relaxed text-foreground">{notice.content}</p>
            </div>

            {/* Full Description */}
            {notice.fullDescription && notice.fullDescription !== notice.content && (
              <div className="border-t pt-6">
                <h2 className="text-lg font-semibold mb-3 text-primary">Full Details</h2>
                <p className="text-base leading-relaxed text-foreground whitespace-pre-wrap">{notice.fullDescription}</p>
              </div>
            )}

            {/* Meta grid */}
            <div className="border-t pt-6 grid sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Category</p>
                <Badge className={cn(cfg.badge, 'border-0 capitalize')}>{cfg.label}</Badge>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Audience</p>
                <Badge variant="outline" className="capitalize">{notice.audience?.type?.replace('-', ' ') ?? 'All'}</Badge>
              </div>
              {notice.publishDate && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Published</p>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    {new Date(notice.publishDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              )}
              {notice.expiryDate && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Expires</p>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    {new Date(notice.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              )}
            </div>

            {/* Non-image attachment download */}
            {notice.docUrl && !isImageAttachment && (
              <div className="border-t pt-6">
                <h3 className="text-sm font-semibold mb-3">Attachment</h3>
                <a
                  href={`${API_CONFIG.BASE_URL}${notice.docUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-primary/30 text-primary text-sm font-medium hover:bg-primary/5 transition-colors"
                >
                  <Download className="h-4 w-4" />
                  Download Attachment
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        <Button variant="outline" onClick={() => router.push('/notices')} className="bg-transparent">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Notices
        </Button>
      </div>
    </div>
  )
}















































































// 'use client'
 
// import { useParams, useRouter } from 'next/navigation'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
// import { ArrowLeft, Calendar, User, AlertCircle, BookOpen, Megaphone } from 'lucide-react'
// import { mockNotices, Notice } from '@/lib/mock-data'
// import { cn } from '@/lib/utils'
// import Image from 'next/image'

// export default function NoticeDetailPage() {
//   const params = useParams()
//   const router = useRouter() 
//   const noticeId = params?.id as string

//   const notice = mockNotices.find(n => n.id === noticeId)

//   if (!notice) {
//     return (
//       <div className="min-h-screen bg-background flex items-center justify-center p-4">
//         <Card className="max-w-md w-full">
//           <CardContent className="pt-6 text-center">
//             <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
//             <h2 className="text-xl font-semibold mb-2">Notice Not Found</h2>
//             <p className="text-muted-foreground mb-4">The notice you're looking for doesn't exist.</p>
//             <Button onClick={() => router.push('/notices')}>
//               <ArrowLeft className="h-4 w-4 mr-2" />
//               Back to Notices
//             </Button>
//           </CardContent>
//         </Card>
//       </div>
//     )
//   }

//   const getCategoryIcon = (category: Notice['category']) => {
//     switch (category) {
//       case 'urgent':
//         return <AlertCircle className="h-6 w-6 text-destructive" />
//       case 'academic':
//         return <BookOpen className="h-6 w-6 text-primary" />
//       case 'event':
//         return <Calendar className="h-6 w-6 text-secondary" />
//       case 'announcement':
//         return <Megaphone className="h-6 w-6 text-accent" />
//     }
//   }

//   const getCategoryBadge = (category: Notice['category']) => {
//     const config: Record<Notice['category'], { bg: string, label: string }> = {
//       urgent: { bg: 'bg-red-100 text-red-800', label: 'Urgent' },
//       academic: { bg: 'bg-blue-100 text-blue-800', label: 'Academic' },
//       event: { bg: 'bg-purple-100 text-purple-800', label: 'Event' },
//       announcement: { bg: 'bg-orange-100 text-orange-800', label: 'Announcement' },
//     }
//     const { bg, label } = config[category]
//     return <Badge className={cn(bg, 'border-0')}>{label}</Badge>
//   }

//   return (
//     <div className="min-h-screen bg-background">
//       <div className={cn(
//         "bg-gradient-to-br p-4 sm:p-6 md:p-8",
//         notice.category === 'urgent' && 'from-red-500 via-red-600 to-red-700',
//         notice.category === 'academic' && 'from-primary via-primary/95 to-secondary',
//         notice.category === 'event' && 'from-purple-500 via-purple-600 to-purple-700',
//         notice.category === 'announcement' && 'from-orange-500 via-orange-600 to-orange-700'
//       )}>
//         <div className="max-w-4xl mx-auto">
//           <Button 
//             variant="ghost" 
//             className="mb-4 text-white hover:bg-white/10"
//             onClick={() => router.back()}
//           >
//             <ArrowLeft className="h-4 w-4 mr-2" />
//             Back
//           </Button>
          
//           <div className="flex flex-col sm:flex-row items-start gap-4">
//             <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm flex-shrink-0">
//               {getCategoryIcon(notice.category)}
//             </div>
            
//             <div className="flex-1 text-white">
//               <div className="flex flex-wrap items-center gap-2 mb-2">
//                 {getCategoryBadge(notice.category)}
//                 {notice.isPinned && (
//                   <Badge className="bg-white/20 text-white border-white/30">
//                     Pinned
//                   </Badge>
//                 )}
//               </div>
//               <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3">{notice.title}</h1>
//               <div className="flex flex-wrap items-center gap-4 text-sm text-white/90">
//                 <div className="flex items-center gap-2">
//                   <User className="h-4 w-4" />
//                   <span>{notice.author}</span>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <Calendar className="h-4 w-4" />
//                   <span>
//                     {new Date(notice.date).toLocaleDateString('en-US', {
//                       month: 'long',
//                       day: 'numeric',
//                       year: 'numeric',
//                     })}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
//         <Card className="border-2 shadow-lg">
//           <CardContent className="pt-6">
//             {notice.imageUrl && (
//               <div className="relative w-full mb-6 rounded-lg overflow-hidden">
//                 <div className="relative w-full h-64 sm:h-80 md:h-96">
//                   <Image
//                     src={notice.imageUrl || "/placeholder.svg"}
//                     alt={notice.title}
//                     fill
//                     className="object-cover"
//                     priority
//                   />
//                 </div>
//               </div>
//             )}

//             <div className="space-y-4">
//               <div>
//                 <h2 className="text-xl font-semibold mb-3">Notice Details</h2>
//                 <p className="text-base leading-relaxed text-foreground">
//                   {notice.fullDescription || notice.content}
//                 </p>
//               </div>

//               {notice.content !== notice.fullDescription && (
//                 <div className="p-4 bg-muted/50 rounded-lg border">
//                   <p className="text-sm text-muted-foreground italic">
//                     {notice.content}
//                   </p>
//                 </div>
//               )}
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   )
// }
