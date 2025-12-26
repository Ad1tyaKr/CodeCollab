"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Crown, Trophy, Flame, Target } from "lucide-react"
import useSWR from "swr"

interface LeaderboardProps {
  currentUserId?: string
  className?: string
}

export function Leaderboard({ currentUserId, className }: LeaderboardProps) {
  const [pointsLeaderboard, setPointsLeaderboard] = useState<LeaderboardEntry[]>([])
  const [problemsLeaderboard, setProblemsLeaderboard] = useState<LeaderboardEntry[]>([])
  const [streakLeaderboard, setStreakLeaderboard] = useState<LeaderboardEntry[]>([])
  const fetcher = (url: string) => fetch(url).then((r) => r.json())
  const { data, isLoading } = useSWR("/api/gamification/leaderboard", fetcher)

  useEffect(() => {
    if (!data) return

    const mapList = (list: any[], metric: "points" | "problems" | "streak") =>
      (list || []).map((row: any, idx: number) => {
        const userId = row.user_id as string
        const username = `User-${userId?.slice(0, 6) || "anon"}`
        return {
          user: { id: userId, username },
          level: Math.max(1, Math.floor((row.points ?? row.problems_solved ?? row.longest_streak ?? 0) / 100) + 1),
          rank: idx + 1,
          points: row.points ?? 0,
          solvedProblems: row.problems_solved ?? 0,
          streak: row.longest_streak ?? 0,
        }
      })

    setPointsLeaderboard(mapList(data.points, "points"))
    setProblemsLeaderboard(mapList(data.problems, "problems"))
    setStreakLeaderboard(mapList(data.streak, "streak"))
  }, [data])

  const loading = isLoading

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />
      case 2:
        return <Trophy className="h-5 w-5 text-gray-400" />
      case 3:
        return <Trophy className="h-5 w-5 text-amber-600" />
      default:
        return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>
    }
  }

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case 2:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
      case 3:
        return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-yellow-600" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="points" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="points" className="flex items-center gap-1">
              <Crown className="h-4 w-4" />
              Points
            </TabsTrigger>
            <TabsTrigger value="problems" className="flex items-center gap-1">
              <Target className="h-4 w-4" />
              Problems
            </TabsTrigger>
            <TabsTrigger value="streak" className="flex items-center gap-1">
              <Flame className="h-4 w-4" />
              Streak
            </TabsTrigger>
          </TabsList>

          <TabsContent value="points" className="mt-4">
            <ScrollArea className="h-[400px]">
              <div className="space-y-2">
                {pointsLeaderboard.map((entry) => (
                  <LeaderboardEntryComponent
                    key={entry.user.id}
                    entry={entry}
                    currentUserId={currentUserId}
                    metric="points"
                  />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="problems" className="mt-4">
            <ScrollArea className="h-[400px]">
              <div className="space-y-2">
                {problemsLeaderboard.map((entry) => (
                  <LeaderboardEntryComponent
                    key={entry.user.id}
                    entry={entry}
                    currentUserId={currentUserId}
                    metric="problems"
                  />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="streak" className="mt-4">
            <ScrollArea className="h-[400px]">
              <div className="space-y-2">
                {streakLeaderboard.map((entry) => (
                  <LeaderboardEntryComponent
                    key={entry.user.id}
                    entry={entry}
                    currentUserId={currentUserId}
                    metric="streak"
                  />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function LeaderboardEntryComponent({
  entry,
  currentUserId,
  metric,
}: {
  entry: LeaderboardEntry
  currentUserId?: string
  metric: "points" | "problems" | "streak"
}) {
  const isCurrentUser = entry.user.id === currentUserId
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />
      case 2:
        return <Trophy className="h-5 w-5 text-gray-400" />
      case 3:
        return <Trophy className="h-5 w-5 text-amber-600" />
      default:
        return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>
    }
  }

  const getMetricValue = () => {
    switch (metric) {
      case "points":
        return `${entry.points.toLocaleString()} pts`
      case "problems":
        return `${entry.solvedProblems} solved`
      case "streak":
        return `${entry.streak} days`
    }
  }

  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
        isCurrentUser ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/50"
      }`}
    >
      <div className="flex items-center justify-center w-8">{getRankIcon(entry.rank)}</div>

      <Avatar className="h-10 w-10">
        <AvatarFallback>{entry.user.username.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={`font-medium truncate ${isCurrentUser ? "text-primary" : ""}`}>{entry.user.username}</p>
          {isCurrentUser && (
            <Badge variant="secondary" className="text-xs">
              You
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Level {entry.level}</span>
          <span>•</span>
          <span>{getMetricValue()}</span>
        </div>
      </div>
    </div>
  )
}

interface LeaderboardEntry {
  user: { id: string; username: string }
  level: number
  rank: number
  points: number
  solvedProblems: number
  streak: number
}
