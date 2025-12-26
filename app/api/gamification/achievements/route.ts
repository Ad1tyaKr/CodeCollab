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
    const wantAll = searchParams.get("all") === "true"
    const userId = searchParams.get("userId") || undefined

    const supabase = getSupabase()

    // Fetch catalog
    const { data: allAchievements, error: catErr } = await supabase
      .from("achievements")
      .select("*")
      .eq("is_active", true)

    if (catErr) {
      return NextResponse.json({ error: catErr.message }, { status: 500 })
    }

    if (!userId) {
      // no userId passed — return catalog only
      return NextResponse.json({ achievements: allAchievements })
    }

    // Fetch user's unlocked achievements
    const { data: unlockedRows, error: uaErr } = await supabase
      .from("user_achievements")
      .select("achievement_id, unlocked_at")
      .eq("user_id", userId)

    if (uaErr) {
      // If RLS or auth fails, still return catalog
      return NextResponse.json({ achievements: allAchievements })
    }

    const unlockedMap = new Map<string, string>()
    for (const row of unlockedRows || []) {
      unlockedMap.set(row.achievement_id, row.unlocked_at)
    }

    // Merge catalog with unlocked metadata
    const merged = (allAchievements || []).map((a: any) => ({
      ...a,
      unlockedAt: unlockedMap.get(a.id) || null,
    }))

    if (wantAll) {
      return NextResponse.json({ achievements: merged })
    } else {
      // Only return the user's unlocked achievements if not asking for all
      return NextResponse.json({
        achievements: merged.filter((a: any) => !!a.unlockedAt),
      })
    }
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "unknown error" }, { status: 500 })
  }
}
