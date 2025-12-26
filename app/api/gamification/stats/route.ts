import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"

function getSupabase() {
  const c = cookies()
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    cookies: {
      get: (name: string) => c.get(name)?.value,
      set: (name: string, value: string, options: any) => c.set({ name, value, ...options }),
      remove: (name: string, options: any) => c.set({ name, value: "", ...options, maxAge: 0 }),
    },
  })
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")
    if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 })

    const supabase = getSupabase()
    const { data, error } = await supabase.from("user_stats").select("*").eq("user_id", userId).maybeSingle()

    if (error) {
      // Return a default when missing (first-time users)
      return NextResponse.json({
        userId,
        points: 0,
        problems_solved: 0,
        current_streak: 0,
        longest_streak: 0,
        last_solved_at: null,
      })
    }

    return NextResponse.json(
      data || {
        userId,
        points: 0,
        problems_solved: 0,
        current_streak: 0,
        longest_streak: 0,
        last_solved_at: null,
      },
    )
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "unknown error" }, { status: 500 })
  }
}
