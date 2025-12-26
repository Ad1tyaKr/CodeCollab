"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Lightbulb, MessageSquare, Code, Zap, Loader2, ChevronDown, ChevronUp } from "lucide-react"
import type { AIResponse } from "@/lib/ai-assistant"

interface AIAssistantProps {
  problemId: string
  userCode?: string
  className?: string
}

export function AIAssistant({ problemId, userCode, className }: AIAssistantProps) {
  const [response, setResponse] = useState<AIResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("hints")
  const [collapsed, setCollapsed] = useState(false)

  const getHints = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/ai/hints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemId, userCode }),
      })
      if (!res.ok) throw new Error(`AI request failed: ${res.status}`)
      const aiResponse = (await res.json()) as AIResponse
      setResponse(aiResponse)
    } catch (error) {
      console.error("[v0] Failed to get AI hints:", error)
      // Provide a helpful local fallback if API fails
      setResponse({
        hints: [
          {
            id: "client-fallback-1",
            type: "hint",
            title: "Start with brute force",
            content: "Implement a simple solution first to verify correctness. Then profile and optimize hot spots.",
            difficulty: "beginner",
          },
          {
            id: "client-fallback-2",
            type: "explanation",
            title: "Reason about complexity",
            content: "Estimate time/space complexity. See if sorting, hashing, or two-pointer techniques can help.",
            difficulty: "intermediate",
          },
        ],
        codeReview: userCode
          ? {
              issues: [],
              suggestions: ["Add tests for edge cases and validate input assumptions."],
              optimizations: ["Consider precomputing or using a better data structure."],
            }
          : undefined,
      } as AIResponse)
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "advanced":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "hint":
        return <Lightbulb className="h-4 w-4" />
      case "explanation":
        return <MessageSquare className="h-4 w-4" />
      case "suggestion":
        return <Code className="h-4 w-4" />
      case "optimization":
        return <Zap className="h-4 w-4" />
      default:
        return <Lightbulb className="h-4 w-4" />
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-purple-600" />
            AI Assistant
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={collapsed ? "Expand AI Assistant" : "Collapse AI Assistant"}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </Button>
        </CardTitle>
        {!response && !collapsed && (
          <Button onClick={getHints} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Getting hints...
              </>
            ) : (
              "Get AI Hints"
            )}
          </Button>
        )}
      </CardHeader>

      {!collapsed && response && (
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="hints">Hints</TabsTrigger>
              <TabsTrigger value="review">Code Review</TabsTrigger>
            </TabsList>

            <TabsContent value="hints" className="mt-4">
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {response.hints.map((hint) => (
                    <Card key={hint.id} className="border-l-4 border-l-purple-500">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {getTypeIcon(hint.type)}
                            <h4 className="font-medium">{hint.title}</h4>
                          </div>
                          <Badge className={getDifficultyColor(hint.difficulty)}>{hint.difficulty}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <p className="text-sm text-muted-foreground mb-2">{hint.content}</p>
                        {hint.codeExample && (
                          <pre className="bg-muted p-3 rounded-md text-sm overflow-x-auto">
                            <code>{hint.codeExample}</code>
                          </pre>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="review" className="mt-4">
              {response.codeReview ? (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4">
                    {response.codeReview.issues.length > 0 && (
                      <Card className="border-l-4 border-l-red-500">
                        <CardHeader className="pb-2">
                          <h4 className="font-medium text-red-600">Issues Found</h4>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <ul className="space-y-1">
                            {response.codeReview.issues.map((issue, index) => (
                              <li key={index} className="text-sm text-muted-foreground">
                                • {issue}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}

                    {response.codeReview.suggestions.length > 0 && (
                      <Card className="border-l-4 border-l-yellow-500">
                        <CardHeader className="pb-2">
                          <h4 className="font-medium text-yellow-600">Suggestions</h4>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <ul className="space-y-1">
                            {response.codeReview.suggestions.map((suggestion, index) => (
                              <li key={index} className="text-sm text-muted-foreground">
                                • {suggestion}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}

                    {response.codeReview.optimizations.length > 0 && (
                      <Card className="border-l-4 border-l-green-500">
                        <CardHeader className="pb-2">
                          <h4 className="font-medium text-green-600">Optimizations</h4>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <ul className="space-y-1">
                            {response.codeReview.optimizations.map((optimization, index) => (
                              <li key={index} className="text-sm text-muted-foreground">
                                • {optimization}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Code className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Write some code to get AI-powered review and suggestions!</p>
                </div>
              )}
            </TabsContent>
          </Tabs>

          <Button onClick={getHints} disabled={loading} variant="outline" className="w-full mt-4 bg-transparent">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Refreshing...
              </>
            ) : (
              "Refresh Hints"
            )}
          </Button>
        </CardContent>
      )}
    </Card>
  )
}
