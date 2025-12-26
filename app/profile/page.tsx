"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { gamificationService, type UserStats, type UserProgress } from "@/lib/gamification"
import { AchievementsPanel } from "@/components/gamification/achievements-panel"
import { Leaderboard } from "@/components/gamification/leaderboard"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Trophy, Target, Flame, Users, Clock, TrendingUp, Calendar } from "lucide-react"

export default function ProfilePage() {
  const { authState } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<UserStats | null>(null)
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authState.isAuthenticated && !authState.isLoading) {
      router.push("/auth")
      return
    }

    if (authState.isAuthenticated && authState.user) {
      loadUserData()
    }
  }, [authState.isAuthenticated, authState.isLoading, authState.user, router])

  const loadUserData = async () => {
    if (!authState.user) return

    try {
      const userStats = await gamificationService.getUserStats(authState.user.id)
      const userProgress = gamificationService.calculateUserProgress(authState.user.points)

      setStats(userStats)
      setProgress(userProgress)
    } catch (error) {
      console.error("Failed to load user data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (authState.isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!authState.isAuthenticated || !authState.user || !stats || !progress) {
    return null
  }

  const user = authState.user

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>

        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarFallback className="text-2xl">{user.username.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{user.username}</h1>
                <div className="flex items-center gap-4 mb-4">
                  <Badge variant="secondary" className="text-sm">
                    Level {progress.currentLevel}
                  </Badge>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Trophy className="h-4 w-4" />
                    {user.points.toLocaleString()} points
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Joined {user.createdAt.toLocaleDateString()}
                  </div>
                </div>

                {/* Level Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress to Level {progress.currentLevel + 1}</span>
                    <span>
                      {progress.currentXP} / {progress.currentXP + progress.xpToNextLevel} XP
                    </span>
                  </div>
                  <Progress
                    value={(progress.currentXP / (progress.currentXP + progress.xpToNextLevel)) * 100}
                    className="h-2"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Problems Solved</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.solvedProblems}</div>
              <p className="text-xs text-muted-foreground">
                {((stats.solvedProblems / stats.totalProblems) * 100).toFixed(1)}% completion
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
              <Flame className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.currentStreak}</div>
              <p className="text-xs text-muted-foreground">Best: {stats.longestStreak} days</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Collaborations</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.collaborationSessions}</div>
              <p className="text-xs text-muted-foreground">Team sessions completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Solve Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageTime}m</div>
              <p className="text-xs text-muted-foreground">{stats.favoriteLanguage} preferred</p>
            </CardContent>
          </Card>
        </div>

        {/* Difficulty Breakdown */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Problem Difficulty Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-1">{stats.easyCount}</div>
                <div className="text-sm text-muted-foreground">Easy</div>
                <Progress value={(stats.easyCount / stats.solvedProblems) * 100} className="h-2 mt-2" />
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600 mb-1">{stats.mediumCount}</div>
                <div className="text-sm text-muted-foreground">Medium</div>
                <Progress value={(stats.mediumCount / stats.solvedProblems) * 100} className="h-2 mt-2" />
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600 mb-1">{stats.hardCount}</div>
                <div className="text-sm text-muted-foreground">Hard</div>
                <Progress value={(stats.hardCount / stats.solvedProblems) * 100} className="h-2 mt-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Achievements and Leaderboard */}
        <div className="grid lg:grid-cols-2 gap-6">
          <AchievementsPanel userId={user.id} />
          <Leaderboard currentUserId={user.id} />
        </div>
      </div>
    </div>
  )
}
