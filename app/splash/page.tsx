'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function SplashPage() {
  const router = useRouter()

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/login')
    }, 3000)

    return () => clearTimeout(timer)
  }, [router])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10">
      <div className="animate-fade-in-up">
        <div className="relative w-80 h-80 mb-8">
          <Image
            src="/vidhyakendra-logo.png"
            alt="VidhyaKendra Logo"
            fill
            className="object-contain"
            priority
          />
        </div>
        
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-foreground">
            <span className="text-foreground/80">Vidhya</span>
            <span className="text-primary">Kendra</span>
          </h1>
          <p className="text-lg text-muted-foreground tracking-wider">
            LEARN • GROW • SUCCEED
          </p>
        </div>
        
        <div className="mt-12 flex justify-center">
          <div className="flex gap-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="h-2 w-2 rounded-full bg-secondary animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="h-2 w-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    </div>
  )
}
