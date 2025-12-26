"use client"

import { useEffect, useState, createContext, useContext, type ReactNode } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"

export interface User {
  id: string
  email: string
  username: string
  avatar?: string
  level: number
  points: number
  solvedProblems: number
  createdAt: Date
}

export interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

type AuthContextValue = {
  authState: AuthState
  signIn: (email: string, password: string) => Promise<{ user: User | null; error: string | null }>
  signUp: (email: string, username: string, password: string) => Promise<{ user: User | null; error: string | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function mapSupabaseUserToAppUser(su: any): User {
  const username = su?.user_metadata?.username || (typeof su?.email === "string" ? su.email.split("@")[0] : "user")
  return {
    id: su.id,
    email: su.email ?? "",
    username,
    avatar: su.user_metadata?.avatar_url || undefined,
    // Defaults until profiles table is wired
    level: 1,
    points: 0,
    solvedProblems: 0,
    createdAt: new Date(su.created_at ?? Date.now()),
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  })

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    const init = async () => {
      const { data, error } = await supabase.auth.getUser()
      if (error) {
        setAuthState({ user: null, isLoading: false, isAuthenticated: false })
        return
      }
      const su = data.user
      if (su) {
        setAuthState({
          user: mapSupabaseUserToAppUser(su),
          isLoading: false,
          isAuthenticated: true,
        })
      } else {
        setAuthState({ user: null, isLoading: false, isAuthenticated: false })
      }
    }

    init()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setAuthState({
          user: mapSupabaseUserToAppUser(session.user),
          isLoading: false,
          isAuthenticated: true,
        })
      } else {
        setAuthState({ user: null, isLoading: false, isAuthenticated: false })
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signIn: AuthContextValue["signIn"] = async (email, password) => {
    const supabase = getSupabaseBrowserClient()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      return { user: null, error: error.message }
    }
    const su = data.user
    if (!su) return { user: null, error: "Unable to sign in" }
    const user = mapSupabaseUserToAppUser(su)

    try {
      const { error: upsertErr } = await supabase.from("profiles").upsert({ id: su.id }, { onConflict: "id" })
      if (upsertErr) {
        // optional debug; remove after verifying
        // console.log("[v0] profiles upsert (signIn) error:", upsertErr.message)
      }
    } catch (_) {}

    setAuthState({ user, isLoading: false, isAuthenticated: true })
    return { user, error: null }
  }

  const signUp: AuthContextValue["signUp"] = async (email, username, password) => {
    const supabase = getSupabaseBrowserClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          (process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL as string | undefined) ||
          (typeof window !== "undefined" ? window.location.origin : undefined),
        data: { username },
      },
    })
    if (error) {
      return { user: null, error: error.message }
    }

    // If email confirmation is enabled, session may be null until user confirms.
    if (!data.user) {
      return { user: null, error: "Check your email to confirm your account." }
    }

    const signInResult = await supabase.auth.signInWithPassword({ email, password })
    if (signInResult.error) {
      const createdUser = mapSupabaseUserToAppUser(data.user)
      setAuthState({ user: null, isLoading: false, isAuthenticated: false })
      return { user: createdUser, error: "Account created. Please sign in." }
    }

    const su = signInResult.data.user
    if (!su) {
      return { user: null, error: "Account created. Please sign in." }
    }
    const user = mapSupabaseUserToAppUser(su)

    try {
      const { error: upsertErr } = await supabase.from("profiles").upsert({ id: su.id, username }, { onConflict: "id" })
      if (upsertErr) {
        // optional debug; remove after verifying
        // console.log("[v0] profiles upsert (signUp) error:", upsertErr.message)
      }
    } catch (_) {}

    setAuthState({ user, isLoading: false, isAuthenticated: true })
    return { user, error: null }
  }

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient()
    await supabase.auth.signOut()
    setAuthState({ user: null, isLoading: false, isAuthenticated: false })
  }

  return <AuthContext.Provider value={{ authState, signIn, signUp, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}
