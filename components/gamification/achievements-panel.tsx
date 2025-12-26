"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Trophy, Lock, Star } from "lucide-react"
import useSWR from "swr"
import { gamificationService, type Achievement, type UserStats } from "@/lib/gamification"

interface AchievementsPanelProps {
  userId: string
  className?: string
}

export function AchievementsPanel({ userId, className }: AchievementsPanelProps) {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [allAchievements, setAllAchievements] = useState<Achievement[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const fetcher = (url: string) => fetch(url).then((r) => r.json())

  const { data: achievementsResp, isLoading: achievementsLoading } = useSWR(
    `/api/gamification/achievements?userId=${encodeURIComponent(userId)}&all=true`,
    fetcher,
  )

  const { data: statsResp, isLoading: statsLoading } = useSWR(
    `/api/gamification/stats?userId=${encodeURIComponent(userId)}`,
    fetcher,
  )

  useEffect(() => {
    if (!achievementsResp?.achievements) return
    const normalized = (achievementsResp.achievements as any[]).map((a) => ({
      ...a,
      unlockedAt: a.unlockedAt ? new Date(a.unlockedAt) : null,
    }))
    setAllAchievements(normalized)
    setAchievements(normalized.filter((a) => !!a.unlockedAt))
  }, [achievementsResp])

  useEffect(() => {
    if (!statsResp) return
    setStats({
      solvedProblems: statsResp?.problems_solved ?? 0,
      longestStreak: statsResp?.longest_streak ?? 0,
      points: statsResp?.points ?? 0,
      currentStreak: statsResp?.current_streak ?? 0,
      lastSolvedAt: statsResp?.last_solved_at ? new Date(statsResp.last_solved_at) : undefined,
    } as unknown as UserStats)
  }, [statsResp])

  const loading = achievementsLoading || statsLoading

  const getProgressToAchievement = (achievement: Achievement): number => {
    if (!stats) return 0

    switch (achievement.id) {
      case "coding-master":
        return Math.min((stats.solvedProblems / 50) * 100, 100)
      case "algorithm-expert":
        return Math.min((stats.solvedProblems / 100) * 100, 100)
      case "streak-master":
        return Math.min((stats.longestStreak / 30) * 100, 100)
      default:
        return achievement.unlockedAt ? 100 : 0
    }
  }

  const filterAchievements = (category?: string) => {
    return allAchievements.filter((achievement) => !category || achievement.category === category)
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
          Achievements
          <Badge variant="secondary">{achievements.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="solving">Solving</TabsTrigger>
            <TabsTrigger value="streak">Streak</TabsTrigger>
            <TabsTrigger value="collaboration">Team</TabsTrigger>
            <TabsTrigger value="special">Special</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-4">
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {filterAchievements().map((achievement) => (
                  <AchievementCard
                    key={achievement.id}
                    achievement={achievement}
                    progress={getProgressToAchievement(achievement)}
                  />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="solving" className="mt-4">
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {filterAchievements("solving").map((achievement) => (
                  <AchievementCard
                    key={achievement.id}
                    achievement={achievement}
                    progress={getProgressToAchievement(achievement)}
                  />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="streak" className="mt-4">
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {filterAchievements("streak").map((achievement) => (
                  <AchievementCard
                    key={achievement.id}
                    achievement={achievement}
                    progress={getProgressToAchievement(achievement)}
                  />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="collaboration" className="mt-4">
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {filterAchievements("collaboration").map((achievement) => (
                  <AchievementCard
                    key={achievement.id}
                    achievement={achievement}
                    progress={getProgressToAchievement(achievement)}
                  />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="special" className="mt-4">
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {filterAchievements("special").map((achievement) => (
                  <AchievementCard
                    key={achievement.id}
                    achievement={achievement}
                    progress={getProgressToAchievement(achievement)}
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

function AchievementCard({ achievement, progress }: { achievement: Achievement; progress: number }) {
  const isUnlocked = !!achievement.unlockedAt
  const rarityColor = gamificationService.getRarityColor(achievement.rarity)

  return (
    <div className={`p-4 rounded-lg border ${isUnlocked ? "bg-card" : "bg-muted/50"} transition-all hover:shadow-md`}>
      <div className="flex items-start gap-3">
        <div className={`text-2xl ${isUnlocked ? "" : "grayscale opacity-50"}`}>
          {isUnlocked ? achievement.icon : <Lock className="h-6 w-6 text-muted-foreground" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className={`font-semibold ${isUnlocked ? "" : "text-muted-foreground"}`}>{achievement.title}</h4>
            <Badge className={`text-xs ${rarityColor}`}>{achievement.rarity}</Badge>
          </div>
          <p className={`text-sm mb-2 ${isUnlocked ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            {achievement.description}
          </p>
          {!isUnlocked && progress > 0 && progress < 100 && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-1" />
            </div>
          )}
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="h-3 w-3" />
              {achievement.points} points
            </div>
            {isUnlocked && achievement.unlockedAt && (
              <span className="text-xs text-muted-foreground">{achievement.unlockedAt.toLocaleDateString()}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
