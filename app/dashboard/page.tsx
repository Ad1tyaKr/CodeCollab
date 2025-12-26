"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { ProblemService, type ProblemStats } from "@/lib/problems"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ProblemStatsCard } from "@/components/problems/problem-stats"
import { Code2, LogOut, Settings, Trophy, Users, Zap, User } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ThemeToggle } from "@/components/ui/theme-toggle"

export default function DashboardPage() {
  const { authState, signOut } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<ProblemStats | null>(null)
  const [showStartCollab, setShowStartCollab] = useState(false)
  const [targetProblemId, setTargetProblemId] = useState("")

  const problemService = ProblemService.getInstance()

  useEffect(() => {
    if (!authState.isAuthenticated && !authState.isLoading) {
      router.push("/auth")
      return
    }

    if (authState.isAuthenticated) {
      loadStats()
    }
  }, [authState.isAuthenticated, authState.isLoading, router])

  const loadStats = async () => {
    try {
      const statsData = await problemService.getProblemStats()
      setStats(statsData)
    } catch (error) {
      console.error("Failed to load stats:", error)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push("/")
  }

  if (authState.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!authState.isAuthenticated || !authState.user) {
    return null
  }

  const user = authState.user

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 z-40 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Code2 className="h-8 w-8 text-accent" />
            <span className="text-2xl font-bold">CodeCollab</span>
          </div>
          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => router.push("/profile")}>
              <User className="h-4 w-4 mr-2" />
              Profile
            </Button>
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg">{user.username.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold">Welcome back, {user.username}!</h1>
              <p className="text-muted-foreground">Ready to solve some problems?</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="text-sm">
              Level {user.level}
            </Badge>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Trophy className="h-4 w-4" />
              {user.points} points
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Zap className="h-4 w-4" />
              {user.solvedProblems} problems solved
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Stats */}
          <div className="lg:col-span-1">{stats && <ProblemStatsCard stats={stats} />}</div>

          {/* Quick Actions */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-4">
                <Button className="h-20 flex-col gap-2" onClick={() => router.push("/problems")}>
                  <Code2 className="h-6 w-6" />
                  Browse Problems
                </Button>
                <Dialog open={showStartCollab} onOpenChange={setShowStartCollab}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-20 flex-col gap-2 bg-transparent">
                      <Users className="h-6 w-6" />
                      Start Collaboration
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Start a Collaboration Session</DialogTitle>
                      <DialogDescription>
                        Choose a problem to collaborate on. We’ll auto-start a session.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="problem-id">Problem ID</Label>
                        <Input
                          id="problem-id"
                          placeholder="e.g. 1"
                          value={targetProblemId}
                          onChange={(e) => setTargetProblemId(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && targetProblemId.trim()) {
                              router.push(`/problems/${targetProblemId.trim()}?start=1`)
                              setShowStartCollab(false)
                            }
                          }}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          className="flex-1"
                          onClick={() => {
                            if (!targetProblemId.trim()) return
                            router.push(`/problems/${targetProblemId.trim()}?start=1`)
                            setShowStartCollab(false)
                          }}
                        >
                          Continue
                        </Button>
                        <Button variant="outline" onClick={() => setShowStartCollab(false)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="font-medium">Solved "Two Sum"</p>
                      <p className="text-sm text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="font-medium">Collaborated on "Valid Parentheses"</p>
                      <p className="text-sm text-muted-foreground">1 day ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="h-2 w-2 bg-purple-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="font-medium">Earned "Problem Solver" badge</p>
                      <p className="text-sm text-muted-foreground">3 days ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
