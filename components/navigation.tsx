'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Home, BookOpen, Calendar, Users, FileText, Award, User, Bell, LogOut, ChevronDown, Menu, X } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import '../styles/extra.css'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Homework', href: '/homework', icon: BookOpen },
  // { name: 'Exams', href: '/exams', icon: FileText },
  { name: 'Assessments', href: '/exams', icon: FileText },
  { name: 'Academics', href: '/academics', icon: Award },
  { name: 'Fees', href: '/fees', icon: FileText },
  { name: 'Attendance', href: '/attendance', icon: Calendar },
  { name: 'Classes', href: '/classes', icon: Users },
]

export function Navigation() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  // console.log("USERRRRR", user)
  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="mx-auto max-w-7xl px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="flex h-14 sm:h-16 items-center justify-between">
          {/* Hamburger Menu Button - Mobile Only */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden mr-2">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SheetHeader className="p-6 pb-4 border-b">
                <SheetTitle className="flex items-center gap-2">
                  <div className="relative h-8 w-20">
                    <Image
                      src="/vidhyakendra-logo.png"
                      alt="VidhyaKendra"
                      fill
                      className="object-contain"
                      priority
                    />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col py-4">
                {navigation.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary/10 text-primary border-r-4 border-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.name}</span>
                    </Link>
                  )
                })}
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6 border-t bg-muted/50">
                <Button 
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleLogout()
                  }} 
                  variant="outline" 
                  className="w-full flex items-center justify-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <div className="flex items-center gap-4 sm:gap-8 flex-shrink-0">
            <Link href="/dashboard" className="flex items-center">
              <div className="relative h-7 w-16 sm:h-8 sm:w-20">
                <Image
                  src="/vidhyakendra-logo.png"
                  alt="VidhyaKendra"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navigation.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Right Side - Notifications & Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Button variant="ghost" size="icon" className="relative h-9 w-9 sm:h-10 sm:w-10">
              <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 bg-accent rounded-full"></span>
            </Button>
            
            <div className="h-6 sm:h-8 w-px bg-border hidden sm:block" />
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="nav-profile hover:text-white flex items-center gap-1 sm:gap-2 h-auto py-1 sm:py-2 px-2 sm:px-3">
                  <Avatar className=" hover:text-white h-8 w-8 sm:h-9 sm:w-9 border-2 border-primary/20">
                    <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-xs sm:text-sm">
                      {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:flex flex-col items-start"> 
                    <span className="text-sm font-semibold leading-none">{user?.name}</span>
                    <span className="nav-profile-name  text-xs text-muted-foreground leading-none mt-1 ">
                      {/* {user?.studentId} • {user?.grade} */}
                      {user?.username}
                      
                    </span>
                  </div>
                  <ChevronDown className="drop-btn h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground hidden md:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12 border-2 border-primary/20">
                      <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-lg">
                        {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
                      </AvatarFallback>
                    </Avatar> 
                    <div className="flex flex-col">
                      <span className="font-semibold">{user?.name}</span>
                      <span className="text-xs text-muted-foreground">{user?.email}</span>
                      <div className="flex items-center gap-2 mt-1">
                        {/* <span className="text-xs font-medium text-primary">{user?.studentId}</span> */}
                        <span className="text-xs font-medium text-primary">{user?.username}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs font-medium text-secondary">{user?.grade}</span>
                      </div>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center gap-2 cursor-pointer py-2">
                    <User className="h-4 w-4" />
                    <span>View Full Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 cursor-pointer text-destructive py-2">
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t-2 border-border z-50 shadow-lg safe-area-inset-bottom">
        <div className="grid grid-cols-6 gap-0">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 py-2.5 px-1 transition-all',
                  isActive
                    ? 'text-primary bg-primary/5 border-t-2 border-primary'
                    : 'text-muted-foreground border-t-2 border-transparent'
                )}
              >
                <Icon className={cn('h-5 w-5', isActive && 'scale-110')} />
                <span className="text-[10px] font-medium leading-tight text-center">{item.name}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
