import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { ProblemStats } from "@/lib/problems"
import { Trophy, Target, CheckCircle } from "lucide-react"

interface ProblemStatsProps {
  stats: ProblemStats
}

export function ProblemStatsCard({ stats }: ProblemStatsProps) {
  const solvedPercentage = stats.totalProblems > 0 ? (stats.solvedProblems / stats.totalProblems) * 100 : 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-accent" />
          Your Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Problems Solved</span>
            <span className="font-medium">
              {stats.solvedProblems} / {stats.totalProblems}
            </span>
          </div>
          <Progress value={solvedPercentage} className="h-2" />
        </div>

        <div className="grid grid-cols-3 gap-4 pt-2">
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <CheckCircle className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-green-600">{stats.easyCount}</div>
            <div className="text-xs text-muted-foreground">Easy</div>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <Target className="h-4 w-4 text-yellow-600" />
            </div>
            <div className="text-2xl font-bold text-yellow-600">{stats.mediumCount}</div>
            <div className="text-xs text-muted-foreground">Medium</div>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <Trophy className="h-4 w-4 text-red-600" />
            </div>
            <div className="text-2xl font-bold text-red-600">{stats.hardCount}</div>
            <div className="text-xs text-muted-foreground">Hard</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
