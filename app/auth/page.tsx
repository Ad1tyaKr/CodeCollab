"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { LoginForm } from "@/components/auth/login-form"
import { SignupForm } from "@/components/auth/signup-form"
import { Code2 } from "lucide-react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { ThemeToggle } from "@/components/ui/theme-toggle"

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const router = useRouter()
  const searchParams = useSearchParams()
  const [checkingSession, setCheckingSession] = useState(true)
  const redirectTo = (searchParams.get("redirect") as string) || "/dashboard"

  useEffect(() => {
    let mounted = true
    const check = async () => {
      try {
        const supabase = getSupabaseBrowserClient()
        const { data } = await supabase.auth.getUser()
        if (!mounted) return
        if (data.user) {
          router.replace(redirectTo)
          return
        }
      } catch (e) {
      } finally {
        if (mounted) setCheckingSession(false)
      }
    }
    check()
    return () => {
      mounted = false
    }
  }, [router, redirectTo])

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" aria-label="Loading"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
       <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="flex items-center space-x-2">
              <Code2 className="h-8 w-8 text-accent" />
              <span className="text-2xl font-bold">CodeCollab</span>
            </div>
          </div>
          <p className="text-muted-foreground">The collaborative coding platform for developers</p>
        </div>

        {isLogin ? (
          <LoginForm onToggleMode={() => setIsLogin(false)} redirectTo={redirectTo} />
        ) : (
          <SignupForm onToggleMode={() => setIsLogin(true)} redirectTo={redirectTo} />
        )}
      </div>
    </div>
  )
}
