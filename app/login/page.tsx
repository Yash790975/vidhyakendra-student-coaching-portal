'use client'

import React from "react"
import { useState } from 'react'
import { useRouter } from 'next/navigation'   
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Image from 'next/image'
import Link from 'next/link'
import { Eye, EyeOff, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function LoginPage() { 
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { login } = useAuth() 

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      const result = await login(username, password)
      
      if (result.success) {
        // Check if this is first login
        if (result.isFirstLogin) {
          // Redirect to change password page
          router.push('/change-password')
        } else {
          // Redirect to dashboard
          router.push('/dashboard')
        }
      } else {
        setError(result.error || 'Invalid username or password')
      }
    } catch (err: any) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
      <Card className="w-full max-w-md border-2 shadow-lg">
        <CardHeader className="space-y-4 text-center pb-6">
          <div className="flex justify-center">
            <div className="relative w-48 h-24">
              <Image
                src="/vidhyakendra-logo.png"
                alt="VidhyaKendra Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">
              <span className="text-foreground/80">Welcome to </span>
              <span className="text-primary">VidhyaKendra</span>
            </CardTitle>
            <CardDescription className="mt-2">Sign in to access your student portal</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username (Student Code)</Label>
              <Input
                id="username"
                type="text"
                placeholder="ABC-SCH-STD-001"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="h-11"
                autoComplete="username"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link 
                  href="/forgot-password" 
                  className="text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full h-11 text-base" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>

            <div className="text-center text-sm text-muted-foreground pt-2 border-t">
              <p>Use your student code and password to login</p>
              <p className="text-xs mt-1">First-time users will be prompted to change their password</p>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}












































































// 'use client'

// import React from "react"

// import { useState } from 'react'
// import { useRouter } from 'next/navigation'
// import { useAuth } from '@/lib/auth-context'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Label } from '@/components/ui/label'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import Image from 'next/image'
// import Link from 'next/link'
// import { Eye, EyeOff } from 'lucide-react'

// export default function LoginPage() {
//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')
//   const [showPassword, setShowPassword] = useState(false)
//   const [error, setError] = useState('')
//   const [isLoading, setIsLoading] = useState(false)
//   const router = useRouter()
//   const { login } = useAuth()

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setError('')
//     setIsLoading(true)

//     const success = await login(email, password)
//     if (success) {
//       router.push('/dashboard')
//     } else {
//       setError('Invalid email or password')
//     }
//     setIsLoading(false)
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
//       <Card className="w-full max-w-md border-2 shadow-lg">
//         <CardHeader className="space-y-4 text-center pb-6">
//           <div className="flex justify-center">
//             <div className="relative w-48 h-24">
//               <Image
//                 src="/vidhyakendra-logo.png"
//                 alt="VidhyaKendra Logo"
//                 fill
//                 className="object-contain"
//                 priority
//               />
//             </div>
//           </div>
//           <div>
//             <CardTitle className="text-2xl font-bold">
//               <span className="text-foreground/80">Welcome to </span>
//               <span className="text-primary">VidhyaKendra</span>
//             </CardTitle>
//             <CardDescription className="mt-2">Sign in to access your student portal</CardDescription>
//           </div>
//         </CardHeader>
//         <CardContent>
//           <form onSubmit={handleSubmit} className="space-y-4">
//             <div className="space-y-2">
//               <Label htmlFor="email">Email Address</Label>
//               <Input
//                 id="email"
//                 type="email"
//                 placeholder="student@vidhyakendra.edu"
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 required
//                 className="h-11"
//               />
//             </div>
            
//             <div className="space-y-2">
//               <div className="flex items-center justify-between">
//                 <Label htmlFor="password">Password</Label>
//                 <Link 
//                   href="/forgot-password" 
//                   className="text-sm text-primary hover:text-primary/80 transition-colors"
//                 >
//                   Forgot password?
//                 </Link>
//               </div>
//               <div className="relative">
//                 <Input
//                   id="password"
//                   type={showPassword ? 'text' : 'password'}
//                   placeholder="Enter your password"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   required
//                   className="h-11 pr-10"
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
//                 >
//                   {showPassword ? (
//                     <EyeOff className="h-4 w-4" />
//                   ) : (
//                     <Eye className="h-4 w-4" />
//                   )}
//                 </button>
//               </div>
//             </div>

//             {error && (
//               <div className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
//                 {error}
//               </div>
//             )}

//             <Button type="submit" className="w-full h-11 text-base" disabled={isLoading}>
//               {isLoading ? 'Signing in...' : 'Sign In'}
//             </Button>

//             <div className="text-center text-sm text-muted-foreground pt-2 border-t">
//               Demo: Use any email and password to login
//             </div>
//           </form>
//         </CardContent>
//       </Card> 
//     </div>
//   )
// }
