'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useParams, useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Bell, Calendar, AlertCircle, Megaphone, BookOpen,
  ArrowRight, Loader2, RefreshCcw, Pin, FileText, Newspaper,
  ArrowLeft,
  Router
} from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { noticesApi, Notice } from '@/lib/api/notices'
import { API_CONFIG } from '@/lib/api'

// Map DB category → display config
const CATEGORY_CONFIG: Record<string, { label: string; icon: React.ReactNode; badge: string }> = {
  urgent:   { label: 'Urgent',    icon: <AlertCircle className="h-5 w-5 text-destructive" />,  badge: 'bg-red-100 text-red-800' },
  academic: { label: 'Academic',  icon: <BookOpen    className="h-5 w-5 text-primary" />,       badge: 'bg-blue-100 text-blue-800' },
  events:   { label: 'Events',    icon: <Calendar    className="h-5 w-5 text-secondary" />,     badge: 'bg-purple-100 text-purple-800' },
  news:     { label: 'News',      icon: <Newspaper   className="h-5 w-5 text-accent" />,        badge: 'bg-orange-100 text-orange-800' },
}

function NoticeCard({ notice }: { notice: Notice }) {
  const cfg = CATEGORY_CONFIG[notice.category] ?? CATEGORY_CONFIG.news
  const creatorName = typeof notice.createdBy === 'object'
    ? (notice.createdBy.full_name || notice.createdBy.name || 'Admin')
    : 'Admin'
  const BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/sms', '') || 'http://localhost:4000'

  return (
    <Card className="border-2 hover:shadow-lg transition-all overflow-hidden flex flex-col">
      {/* Attachment preview if image */}
      {notice.docUrl && /\.(jpg|jpeg|png|gif|webp)$/i.test(notice.docUrl) && (
        <div className="relative w-full h-40 overflow-hidden bg-muted">
          <img
            src={`${API_CONFIG.BASE_URL}${notice.docUrl}`}
            alt={notice.title}
            className="w-full h-full object-cover"
          />
          {notice.isPinned && (
            <Pin className="absolute top-2 right-2 h-4 w-4 text-white drop-shadow-lg fill-white" />
          )}
        </div>
      )}

      <CardHeader className="pb-2">
        <div className="flex items-start gap-3">
          <div className="mt-1 flex-shrink-0">{cfg.icon}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <CardTitle className="text-base sm:text-lg line-clamp-2 leading-snug">{notice.title}</CardTitle>
              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <Badge className={cn(cfg.badge, 'border-0 text-xs capitalize')}>{cfg.label}</Badge>
                {notice.isPinned && (
                  <Badge variant="outline" className="text-xs gap-1">
                    <Pin className="h-2.5 w-2.5 fill-current" /> Pinned
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col flex-1 space-y-3 pt-0">
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{notice.content}</p>

        {/* Meta row */}
        <div className="flex items-center justify-between text-xs pt-2 border-t border-border mt-auto">
          <div className="flex items-center gap-1.5 text-muted-foreground min-w-0">
            <FileText className="h-3 w-3 flex-shrink-0" />
            <span className="truncate font-medium capitalize">{notice.createdByRole?.replace('_', ' ')}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground whitespace-nowrap ml-2">
            <Calendar className="h-3 w-3" />
            <span>{new Date(notice.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>

        {/* Attachment non-image */}
        {notice.docUrl && !/\.(jpg|jpeg|png|gif|webp)$/i.test(notice.docUrl) && (
          <a
            href={`${API_CONFIG.BASE_URL}${notice.docUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-primary hover:underline"
          >
            <FileText className="h-3.5 w-3.5" /> View Attachment
          </a>
        )}

        <Button asChild variant="default" size="sm" className="w-full">
          <Link href={`/notices/${notice._id}`} className="flex items-center justify-center gap-2">
            View Details <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

function EmptyState({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <Card className="border-2 border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-14">
        <div className="opacity-30 mb-3">{icon}</div>
        <p className="text-sm text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  )
}

export default function NoticesPage() {
  const { user } = useAuth()
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
   const router = useRouter()

  const fetchNotices = async () => {
    if (!user?.studentId || !user?.instituteId) {
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)

      // Use the student-specific endpoint — returns only notices relevant to this student
      const res = await noticesApi.getByStudent(user.studentId, user.instituteId)
      const data = res.data || res.result
      const list: Notice[] = Array.isArray(data) ? data : []

      // Sort: pinned first, then by date desc
      list.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1
        if (!a.isPinned && b.isPinned) return 1
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })

      setNotices(list)
    } catch (e: any) {
      console.error('Notices fetch error:', e)
      setError(e.message || 'Failed to load notices')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchNotices() }, [user])

  const byCategory = (cat: string) => notices.filter(n => n.category === cat)
  const pinnedNotices = notices.filter(n => n.isPinned)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading notices...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Header */}
      <Button
            variant="ghost"
            className="mb-4 text-black hover:bg-amber-600"
            onClick={() => router.back()}
            // onClick={() => router.push('/dashboard')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
      <div className="flex items-start justify-between gap-4">
        
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Notice Board</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Stay updated with important school announcements
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchNotices} disabled={loading}>
          <RefreshCcw className={cn('h-4 w-4 mr-2', loading && 'animate-spin')} />
          Refresh
        </Button>
      </div>

      {/* Error */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={fetchNotices} className="ml-4">Retry</Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Stats row */}
      {!error && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(CATEGORY_CONFIG).map(([cat, cfg]) => (
            <Card key={cat} className="border-2">
              <CardContent className="p-4 flex items-center gap-3">
                {cfg.icon}
                <div>
                  <p className="text-xs text-muted-foreground">{cfg.label}</p>
                  <p className="text-xl font-bold">{byCategory(cat).length}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:w-auto">
          <TabsTrigger value="all" className="gap-1.5">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">All</span>
            {notices.length > 0 && <Badge variant="secondary" className="ml-1 text-xs">{notices.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="urgent" className="gap-1.5">
            <AlertCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Urgent</span>
            {byCategory('urgent').length > 0 && <Badge variant="secondary" className="ml-1 text-xs">{byCategory('urgent').length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="academic" className="gap-1.5">
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Academic</span>
            {byCategory('academic').length > 0 && <Badge variant="secondary" className="ml-1 text-xs">{byCategory('academic').length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="events" className="gap-1.5">
            <Calendar className="h-4 w-4" />
            <span className="hidden sm:inline">Events</span>
            {byCategory('events').length > 0 && <Badge variant="secondary" className="ml-1 text-xs">{byCategory('events').length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="news" className="gap-1.5">
            <Newspaper className="h-4 w-4" />
            <span className="hidden sm:inline">News</span>
            {byCategory('news').length > 0 && <Badge variant="secondary" className="ml-1 text-xs">{byCategory('news').length}</Badge>}
          </TabsTrigger>
        </TabsList>

        {/* All tab — pinned section + rest */}
        <TabsContent value="all" className="space-y-6">
          {notices.length === 0 ? (
            <EmptyState icon={<Bell className="h-12 w-12" />} label="No notices at the moment" />
          ) : (
            <>
              {pinnedNotices.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
                    <Pin className="h-3.5 w-3.5" /> Pinned
                  </h3>
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {pinnedNotices.map(n => <NoticeCard key={n._id} notice={n} />)}
                  </div>
                </div>
              )}
              {notices.filter(n => !n.isPinned).length > 0 && (
                <div>
                  {pinnedNotices.length > 0 && (
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Recent</h3>
                  )}
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {notices.filter(n => !n.isPinned).map(n => <NoticeCard key={n._id} notice={n} />)}
                  </div>
                </div>
              )}
            </>
          )}
        </TabsContent>

        {/* Category tabs */}
        {(['urgent', 'academic', 'events', 'news'] as const).map(cat => {
          const cfg = CATEGORY_CONFIG[cat]
          const list = byCategory(cat)
          return (
            <TabsContent key={cat} value={cat} className="space-y-4">
              {list.length === 0 ? (
                <EmptyState icon={<div className="scale-[2]">{cfg.icon}</div>} label={`No ${cfg.label.toLowerCase()} notices`} />
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {list.map(n => <NoticeCard key={n._id} notice={n} />)}
                </div>
              )}
            </TabsContent>
          )
        })}
      </Tabs>
    </div>
  )
}

































































// 'use client'
 
// import { useState } from 'react'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge'
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
// import { Button } from '@/components/ui/button'
// import { Bell, Calendar, AlertCircle, Megaphone, BookOpen, ArrowRight } from 'lucide-react'
// import { mockNotices, Notice } from '@/lib/mock-data'
// import { cn } from '@/lib/utils'
// import Link from 'next/link'

// export default function NoticesPage() {
//   const [notices] = useState<Notice[]>(mockNotices)

//   const getCategoryIcon = (category: Notice['category']) => {
//     switch (category) {
//       case 'urgent':
//         return <AlertCircle className="h-5 w-5 text-destructive" />
//       case 'academic':
//         return <BookOpen className="h-5 w-5 text-primary" />
//       case 'event':
//         return <Calendar className="h-5 w-5 text-secondary" />
//       case 'announcement':
//         return <Megaphone className="h-5 w-5 text-accent" />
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

//   const renderNoticeCard = (notice: Notice) => (
//     <Card key={notice.id} className="border-2 hover:shadow-lg transition-all overflow-hidden">
//       {notice.imageUrl && (
//         <div className="relative w-full h-40 sm:h-48 overflow-hidden bg-muted">
//           <img
//             src={notice.imageUrl || "/placeholder.svg"}
//             alt={notice.title}
//             className="w-full h-full object-cover"
//           />
//           <div className="absolute top-3 right-3">
//             {getCategoryBadge(notice.category)}
//           </div>
//         </div>
//       )}
//       <CardHeader>
//         <div className="flex items-start gap-3">
//           <div className="mt-1 flex-shrink-0">{getCategoryIcon(notice.category)}</div>
//           <div className="flex-1 min-w-0">
//             <div className="flex items-start justify-between gap-2 mb-2">
//               <CardTitle className="text-base sm:text-lg line-clamp-2">{notice.title}</CardTitle>
//               {!notice.imageUrl && getCategoryBadge(notice.category)}
//             </div>
//           </div>
//         </div>
//       </CardHeader>
//       <CardContent className="space-y-4">
//         <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{notice.content}</p>
//         <div className="flex items-center justify-between text-xs sm:text-sm pt-3 border-t border-border">
//           <div className="flex items-center gap-2 text-muted-foreground">
//             <span className="font-medium truncate">{notice.author}</span>
//             <span className="hidden sm:inline">•</span>
//             <div className="flex items-center gap-1 whitespace-nowrap">
//               <Calendar className="h-4 w-4" />
//               <span>
//                 {new Date(notice.date).toLocaleDateString('en-US', {
//                   month: 'short',
//                   day: 'numeric',
//                   year: 'numeric',
//                 })}
//               </span>
//             </div>
//           </div>
//         </div>
//         <Button asChild variant="default" size="sm" className="w-full">
//           <Link href={`/notices/${notice.id}`} className="flex items-center justify-center gap-2">
//             View Details <ArrowRight className="h-4 w-4" />
//           </Link>
//         </Button>
//       </CardContent>
//     </Card>
//   )

//   const urgentNotices = notices.filter(n => n.category === 'urgent')
//   const academicNotices = notices.filter(n => n.category === 'academic')
//   const eventNotices = notices.filter(n => n.category === 'event')
//   const announcementNotices = notices.filter(n => n.category === 'announcement')

//   return (
//     <div className="space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
//       <div className="space-y-2">
//         <h1 className="text-2xl sm:text-3xl font-bold">Notices</h1>
//         <p className="text-sm sm:text-base text-muted-foreground">Stay updated with important school announcements</p>
//       </div>

//       <Tabs defaultValue="all" className="space-y-6">
//         <TabsList className="grid w-full grid-cols-5 lg:w-auto">
//           <TabsTrigger value="all" className="gap-2">
//             <Bell className="h-4 w-4" />
//             <span className="hidden sm:inline">All</span>
//             {notices.length > 0 && (
//               <Badge variant="secondary" className="ml-1">{notices.length}</Badge>
//             )}
//           </TabsTrigger>
//           <TabsTrigger value="urgent" className="gap-2">
//             <AlertCircle className="h-4 w-4" />
//             <span className="hidden sm:inline">Urgent</span>
//             {urgentNotices.length > 0 && (
//               <Badge variant="secondary" className="ml-1">{urgentNotices.length}</Badge>
//             )}
//           </TabsTrigger>
//           <TabsTrigger value="academic" className="gap-2">
//             <BookOpen className="h-4 w-4" />
//             <span className="hidden sm:inline">Academic</span>
//             {academicNotices.length > 0 && (
//               <Badge variant="secondary" className="ml-1">{academicNotices.length}</Badge>
//             )}
//           </TabsTrigger>
//           <TabsTrigger value="event" className="gap-2">
//             <Calendar className="h-4 w-4" />
//             <span className="hidden sm:inline">Events</span>
//             {eventNotices.length > 0 && (
//               <Badge variant="secondary" className="ml-1">{eventNotices.length}</Badge>
//             )}
//           </TabsTrigger>
//           <TabsTrigger value="announcement" className="gap-2">
//             <Megaphone className="h-4 w-4" />
//             <span className="hidden sm:inline">News</span>
//             {announcementNotices.length > 0 && (
//               <Badge variant="secondary" className="ml-1">{announcementNotices.length}</Badge>
//             )}
//           </TabsTrigger>
//         </TabsList>

//         <TabsContent value="all" className="space-y-4">
//           <div className="grid gap-6 md:grid-cols-2">
//             {notices.map(renderNoticeCard)}
//           </div>
//         </TabsContent>

//         <TabsContent value="urgent" className="space-y-4">
//           {urgentNotices.length === 0 ? (
//             <Card className="border-2">
//               <CardContent className="flex flex-col items-center justify-center py-12">
//                 <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
//                 <h3 className="font-semibold text-lg mb-2">No urgent notices</h3>
//                 <p className="text-sm text-muted-foreground">All caught up!</p>
//               </CardContent>
//             </Card>
//           ) : (
//             <div className="grid gap-6 md:grid-cols-2">
//               {urgentNotices.map(renderNoticeCard)}
//             </div>
//           )}
//         </TabsContent>

//         <TabsContent value="academic" className="space-y-4">
//           {academicNotices.length === 0 ? (
//             <Card className="border-2">
//               <CardContent className="flex flex-col items-center justify-center py-12">
//                 <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
//                 <h3 className="font-semibold text-lg mb-2">No academic notices</h3>
//                 <p className="text-sm text-muted-foreground">Check back later</p>
//               </CardContent>
//             </Card>
//           ) : (
//             <div className="grid gap-6 md:grid-cols-2">
//               {academicNotices.map(renderNoticeCard)}
//             </div>
//           )}
//         </TabsContent>

//         <TabsContent value="event" className="space-y-4">
//           {eventNotices.length === 0 ? (
//             <Card className="border-2">
//               <CardContent className="flex flex-col items-center justify-center py-12">
//                 <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
//                 <h3 className="font-semibold text-lg mb-2">No event notices</h3>
//                 <p className="text-sm text-muted-foreground">No upcoming events</p>
//               </CardContent>
//             </Card>
//           ) : (
//             <div className="grid gap-6 md:grid-cols-2">
//               {eventNotices.map(renderNoticeCard)}
//             </div>
//           )}
//         </TabsContent>

//         <TabsContent value="announcement" className="space-y-4">
//           {announcementNotices.length === 0 ? (
//             <Card className="border-2">
//               <CardContent className="flex flex-col items-center justify-center py-12">
//                 <Megaphone className="h-12 w-12 text-muted-foreground mb-4" />
//                 <h3 className="font-semibold text-lg mb-2">No announcements</h3>
//                 <p className="text-sm text-muted-foreground">Stay tuned</p>
//               </CardContent>
//             </Card>
//           ) : (
//             <div className="grid gap-6 md:grid-cols-2">
//               {announcementNotices.map(renderNoticeCard)}
//             </div>
//           )}
//         </TabsContent>
//       </Tabs>
//     </div>
//   )
// }
