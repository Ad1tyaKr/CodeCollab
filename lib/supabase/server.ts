import "server-only"
import { cookies } from "next/headers"
import { cache } from "react"
import { createServerClient, type CookieOptions } from "@supabase/ssr"

export const getSupabaseServerClient = cache(() => {
  const cookieStore = cookies()

  const supabase = createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value
      },
      set(name: string, value: string, options: CookieOptions) {
        cookieStore.set(name, value, options)
      },
      remove(name: string, options: CookieOptions) {
        cookieStore.set(name, "", { ...options, maxAge: 0 })
      },
    },
  })

  return supabase
})
