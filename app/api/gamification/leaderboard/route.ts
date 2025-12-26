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

export async function GET() {
  try {
    const supabase = getSupabase()

    const limit = 20

    const [points, problems, streak] = await Promise.all([
      supabase.from("user_stats").select("user_id, points").order("points", { ascending: false }).limit(limit),
      supabase
        .from("user_stats")
        .select("user_id, problems_solved")
        .order("problems_solved", { ascending: false })
        .limit(limit),
      supabase
        .from("user_stats")
        .select("user_id, longest_streak")
        .order("longest_streak", { ascending: false })
        .limit(limit),
    ])

    return NextResponse.json({
      points: points.data || [],
      problems: problems.data || [],
      streak: streak.data || [],
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "unknown error" }, { status: 500 })
  }
}
