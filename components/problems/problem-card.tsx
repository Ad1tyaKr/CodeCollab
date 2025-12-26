import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Problem } from "@/lib/problems"
import { Clock, CheckCircle, Users } from "lucide-react"
import Link from "next/link"

interface ProblemCardProps {
  problem: Problem
  isSolved?: boolean
}

export function ProblemCard({ problem, isSolved = false }: ProblemCardProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "Medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "Hard":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  return (
    <Link href={`/problems/${problem.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {isSolved && <CheckCircle className="h-4 w-4 text-green-600" />}
                <h3 className="font-semibold text-lg leading-tight">{problem.title}</h3>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={getDifficultyColor(problem.difficulty)}>{problem.difficulty}</Badge>
                <Badge variant="outline">{problem.category}</Badge>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{problem.description.split("\n")[0]}</p>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{problem.acceptanceRate.toFixed(1)}%</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{problem.totalSubmissions.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-1">
              {problem.tags.slice(0, 2).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {problem.tags.length > 2 && (
                <Badge variant="secondary" className="text-xs">
                  +{problem.tags.length - 2}
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
