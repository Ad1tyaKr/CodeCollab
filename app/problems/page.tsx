"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { ProblemService, type Problem, type ProblemStats } from "@/lib/problems"
import { ProblemCard } from "@/components/problems/problem-card"
import { ProblemFilters } from "@/components/problems/problem-filters"
import { ProblemStatsCard } from "@/components/problems/problem-stats"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft } from "lucide-react"

export default function ProblemsPage() {
  const { authState } = useAuth()
  const router = useRouter()
  const [problems, setProblems] = useState<Problem[]>([])
  const [stats, setStats] = useState<ProblemStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])

  const problemService = ProblemService.getInstance()

  useEffect(() => {
    if (!authState.isAuthenticated && !authState.isLoading) {
      router.push("/auth")
      return
    }

    if (authState.isAuthenticated) {
      loadInitialData()
    }
  }, [authState.isAuthenticated, authState.isLoading, router])

  const loadInitialData = async () => {
    try {
      const [problemsData, statsData] = await Promise.all([
        problemService.getProblems(),
        problemService.getProblemStats(),
      ])

      setProblems(problemsData)
      setStats(statsData)
      setCategories(problemService.getCategories())
      setTags(problemService.getAllTags())
    } catch (error) {
      console.error("Failed to load problems:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleFiltersChange = async (filters: {
    difficulty?: string
    category?: string
    tags?: string[]
    search?: string
  }) => {
    setLoading(true)
    try {
      const filteredProblems = await problemService.getProblems(filters)
      setProblems(filteredProblems)
    } catch (error) {
      console.error("Failed to filter problems:", error)
    } finally {
      setLoading(false)
    }
  }

  if (authState.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!authState.isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Problems</h1>
              <p className="text-muted-foreground">Solve coding challenges and improve your skills</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {stats && <ProblemStatsCard stats={stats} />}
            <ProblemFilters categories={categories} tags={tags} onFiltersChange={handleFiltersChange} />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-muted-foreground">
                    {problems.length} problem{problems.length !== 1 ? "s" : ""} found
                  </p>
                </div>

                <div className="grid gap-4">
                  {problems.map((problem) => (
                    <ProblemCard
                      key={problem.id}
                      problem={problem}
                      isSolved={false} // This would come from user's solved problems
                    />
                  ))}
                </div>

                {problems.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No problems found matching your criteria.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
