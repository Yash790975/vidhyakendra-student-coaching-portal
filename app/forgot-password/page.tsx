'use client'

import React from "react"
import { useState } from 'react' 
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/api/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Mail, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'

type Step = 'username' | 'otp' | 'newPassword' | 'success'

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('username')
  const [username, setUsername] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) {
      return 'Password must be at least 8 characters long'
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter'
    }
    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter'
    }
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number'
    }
    return null
  }

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const response = await authApi.requestOTP({ username })

      if (response.success) {
        setStep('otp')
        setSuccess('')
      } else {
        setError(response.error || 'Failed to send OTP. Please check your username.')
      }
    } catch (err: any) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const response = await authApi.verifyOTP({ username, otp })

      if (response.success) {
        setStep('newPassword')
        setSuccess('')
      } else {
        setError(response.error || 'Invalid OTP. Please try again.')
      }
    } catch (err: any) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    // Validate new password
    const passwordError = validatePassword(newPassword)
    if (passwordError) {
      setError(passwordError)
      return
    }

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setIsLoading(true)

    try {
      const response = await authApi.resetPassword({
        username,
        otp,
        new_password: newPassword,
      })

      if (response.success) {
        setStep('success')
      } else {
        setError(response.error || 'Failed to reset password. Please try again.')
      }
    } catch (err: any) {
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const response = await authApi.requestOTP({ username })

      if (response.success) {
        setSuccess('New OTP sent to your email!')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(response.error || 'Failed to resend OTP.')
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
              {step === 'username' && 'Forgot Password?'}
              {step === 'otp' && 'Verify OTP'}
              {step === 'newPassword' && 'Set New Password'}
              {step === 'success' && 'Password Reset Successful!'}
            </CardTitle>
            <CardDescription className="mt-2">
              {step === 'username' && 'Enter your username and we will send you an OTP to reset your password'}
              {step === 'otp' && 'We have sent a 6-digit code to your registered email'}
              {step === 'newPassword' && 'Create a new password for your account'}
              {step === 'success' && 'Your password has been reset successfully'}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {/* Step 1: Request OTP */}
          {step === 'username' && (
            <form onSubmit={handleRequestOTP} className="space-y-4">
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

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full h-11 text-base" disabled={isLoading}>
                {isLoading ? 'Sending OTP...' : 'Send OTP'}
              </Button>

              <div className="text-center">
                <Link 
                  href="/login" 
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Login
                </Link>
              </div>
            </form>
          )}

          {/* Step 2: Verify OTP */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="flex justify-center mb-4">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Mail className="h-8 w-8 text-primary" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="otp">Enter 6-Digit OTP</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  className="h-11 text-center text-lg tracking-widest font-semibold"
                  maxLength={6}
                  autoComplete="one-time-code"
                />
                <p className="text-xs text-muted-foreground text-center">
                  OTP sent to your registered email address
                </p>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert className="bg-green-50 text-green-900 border-green-200">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full h-11 text-base" disabled={isLoading}>
                {isLoading ? 'Verifying...' : 'Verify OTP'}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendOTP}
                  className="text-sm text-primary hover:text-primary/80 transition-colors"
                  disabled={isLoading}
                >
                  Didn&apos;t receive OTP? Resend
                </button>
              </div>
            </form>
          )}

          {/* Step 3: Set New Password */}
          {step === 'newPassword' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="h-11 pr-10"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="h-11 pr-10"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-muted/50 p-3 rounded-lg text-sm space-y-1">
                <p className="font-medium text-xs">Password requirements:</p>
                <ul className="list-disc list-inside text-muted-foreground text-xs space-y-0.5">
                  <li>At least 8 characters long</li>
                  <li>Contains uppercase and lowercase letters</li>
                  <li>Contains at least one number</li>
                </ul>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full h-11 text-base" disabled={isLoading}>
                {isLoading ? 'Resetting Password...' : 'Reset Password'}
              </Button>
            </form>
          )}

          {/* Step 4: Success */}
          {step === 'success' && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <p className="text-center text-sm text-muted-foreground">
                Your password has been reset successfully. You can now login with your new password.
              </p>
              <Button 
                onClick={() => router.push('/login')}
                className="w-full h-11"
              >
                Back to Login
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}






















































































// 'use client'

// import React from "react"

// import { useState } from 'react' 
// import { useRouter } from 'next/navigation'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Label } from '@/components/ui/label'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import Image from 'next/image'
// import Link from 'next/link'
// import { ArrowLeft, Mail } from 'lucide-react'

// export default function ForgotPasswordPage() {
//   const [email, setEmail] = useState('')
//   const [isSubmitted, setIsSubmitted] = useState(false)
//   const [isLoading, setIsLoading] = useState(false)
//   const router = useRouter()

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setIsLoading(true)
    
//     // Simulate API call
//     await new Promise(resolve => setTimeout(resolve, 1500))
    
//     setIsSubmitted(true)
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
//               {isSubmitted ? 'Check Your Email' : 'Forgot Password?'}
//             </CardTitle>
//             <CardDescription className="mt-2">
//               {isSubmitted 
//                 ? 'We have sent password reset instructions to your email'
//                 : 'Enter your email address and we will send you instructions to reset your password'}
//             </CardDescription>
//           </div>
//         </CardHeader>
//         <CardContent>
//           {isSubmitted ? (
//             <div className="space-y-4">
//               <div className="flex justify-center">
//                 <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
//                   <Mail className="h-8 w-8 text-primary" />
//                 </div>
//               </div>
//               <p className="text-center text-sm text-muted-foreground">
//                 If an account exists for <strong>{email}</strong>, you will receive a password reset link shortly.
//               </p>
//               <Button 
//                 onClick={() => router.push('/login')}
//                 className="w-full h-11"
//               >
//                 Back to Login
//               </Button>
//               <div className="text-center">
//                 <button
//                   onClick={() => setIsSubmitted(false)}
//                   className="text-sm text-primary hover:text-primary/80 transition-colors"
//                 >
//                   Did not receive email? Try again
//                 </button>
//               </div>
//             </div>
//           ) : (
//             <form onSubmit={handleSubmit} className="space-y-4">
//               <div className="space-y-2">
//                 <Label htmlFor="email">Email Address</Label>
//                 <Input
//                   id="email"
//                   type="email"
//                   placeholder="student@vidhyakendra.edu"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   required
//                   className="h-11"
//                 />
//               </div>

//               <Button type="submit" className="w-full h-11 text-base" disabled={isLoading}>
//                 {isLoading ? 'Sending...' : 'Send Reset Instructions'}
//               </Button>

//               <div className="text-center">
//                 <Link 
//                   href="/login" 
//                   className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
//                 >
//                   <ArrowLeft className="h-4 w-4" />
//                   Back to Login
//                 </Link>
//               </div>
//             </form>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   )
// }
