"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { useCollaboration } from "@/hooks/use-collaboration"
import { ProblemService, type Problem } from "@/lib/problems"
import { CodeEditor } from "@/components/editor/code-editor"
import { TestResults } from "@/components/editor/test-results"
import { CollaborationPanel } from "@/components/editor/collaboration-panel"
import { SessionManager } from "@/components/collaboration/session-manager"
import { AIAssistant } from "@/components/ai/ai-assistant"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Users, Clock, CheckCircle, Share, UserPlus } from "lucide-react"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import type { ExecutionResult } from "@/lib/code-execution"

interface ProblemDetailPageProps {
  params: {
    id: string
  }
}

export default function ProblemDetailPage({ params }: ProblemDetailPageProps) {
  const { authState } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [problem, setProblem] = useState<Problem | null>(null)
  const [loading, setLoading] = useState(true)
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [currentCode, setCurrentCode] = useState<string>("")
  const [shareCopied, setShareCopied] = useState(false)
  const [inviteCopied, setInviteCopied] = useState(false)

  const problemService = ProblemService.getInstance()

  const {
    session,
    isConnected,
    isLoading: collaborationLoading,
    chatMessages,
    startCollaboration,
    joinCollaboration,
    leaveCollaboration,
    updateCode,
    updateCursor,
    sendMessage,
    inviteUser,
    getActiveCollaborators,
  } = useCollaboration(params.id, authState.user?.id || "", authState.user?.username || "")

  const sessionParam = searchParams.get("session") || null
  const startParam = searchParams.get("start")
  const joinOnceRef = useRef<string | null>(null)
  const startOnceRef = useRef(false)

  useEffect(() => {
    if (!authState.isAuthenticated && !authState.isLoading) {
      router.push("/auth")
      return
    }

    if (authState.isAuthenticated) {
      loadProblem()
    }
  }, [authState.isAuthenticated, authState.isLoading, params.id, router])

  useEffect(() => {
    if (!authState.isAuthenticated || !sessionParam) return
    if (joinOnceRef.current === sessionParam) return
    joinOnceRef.current = sessionParam
    joinCollaboration(sessionParam)
  }, [authState.isAuthenticated, sessionParam, joinCollaboration])

  useEffect(() => {
    if (!authState.isAuthenticated) return
    if (startOnceRef.current) return
    if (startParam === "1" && !isConnected) {
      startOnceRef.current = true
      startCollaboration()
    }
  }, [authState.isAuthenticated, isConnected, startParam, startCollaboration])

  const loadProblem = async () => {
    try {
      const problemData = await problemService.getProblemById(params.id)
      setProblem(problemData)
    } catch (error) {
      console.error("Failed to load problem:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleExecutionResult = (result: ExecutionResult) => {
    setExecutionResult(result)
    setIsRunning(false)
  }

  const handleRunTests = () => {
    setIsRunning(true)
  }

  const handleCodeChange = (language: string, code: string) => {
    setCurrentCode(code)
    if (isConnected) {
      updateCode(language, code)
    }
  }

  const handleCursorChange = (line: number, column: number) => {
    if (isConnected) {
      updateCursor({ line, column })
    }
  }

  const handleStartCollaboration = () => {
    startCollaboration()
  }

  const handleJoinCollaboration = (sessionId: string) => {
    joinCollaboration(sessionId)
  }

  const handleLeaveCollaboration = () => {
    leaveCollaboration()
  }

  const handleSendMessage = (message: string) => {
    sendMessage(message)
  }

  const handleInviteUser = async () => {
    const text = await inviteUser()
    return text
  }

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

  const getTestCases = () => {
    if (!problem) return []

    return problem.examples.map((example, index) => ({
      id: `test-${index + 1}`,
      input: example.input,
      expectedOutput: example.output,
    }))
  }

  const activeCollaborators = getActiveCollaborators()

  if (authState.isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!authState.isAuthenticated) {
    return null
  }

  if (!problem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Problem Not Found</h2>
          <p className="text-muted-foreground mb-4">The problem you're looking for doesn't exist.</p>
          <Button onClick={() => router.push("/problems")}>Back to Problems</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 sticky top-0 z-30 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-3 border-b">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.push("/problems")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Problems
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {isConnected && (
              <Button variant="destructive" size="sm" onClick={handleLeaveCollaboration}>
                <Users className="h-4 w-4 mr-2" />
                Leave Session
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              disabled={!isConnected || !session?.id || collaborationLoading}
              onClick={async () => {
                try {
                  const text = await handleInviteUser()
                  await navigator.clipboard.writeText(text)
                  setInviteCopied(true)
                  setTimeout(() => setInviteCopied(false), 2000)
                } catch (error) {
                  console.error("[v0] Failed to copy invite link:", error)
                }
              }}
              title={!isConnected ? "Start a session to invite" : "Copy invite link"}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              {inviteCopied ? "Invite Copied!" : "Invite"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                try {
                  const base = window.location.origin
                  const link =
                    isConnected && session?.id
                      ? `${base}/problems/${params.id}?session=${session.id}`
                      : `${base}/problems/${params.id}`
                  await navigator.clipboard.writeText(link)
                  setShareCopied(true)
                  setTimeout(() => setShareCopied(false), 2000)
                } catch (err) {
                  console.error("[v0] Failed to copy share link:", err)
                }
              }}
            >
              <Share className="h-4 w-4 mr-2" />
              {shareCopied ? "Copied!" : "Share"}
            </Button>
          </div>
        </div>

        <div
          className={`grid gap-6 ${isConnected ? "xl:grid-cols-4 lg:grid-cols-3" : "xl:grid-cols-3 lg:grid-cols-2"}`}
        >
          {/* Problem Description */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <h1 className="text-3xl font-bold">{problem.title}</h1>
                <Badge className={getDifficultyColor(problem.difficulty)}>{problem.difficulty}</Badge>
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>{problem.acceptanceRate.toFixed(1)}% acceptance</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{problem.totalSubmissions.toLocaleString()} submissions</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4" />
                  <span>{problem.totalAccepted.toLocaleString()} accepted</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                <Badge variant="outline">{problem.category}</Badge>
                {problem.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <SessionManager
              onStartSession={handleStartCollaboration}
              onJoinSession={handleJoinCollaboration}
              onInviteUser={handleInviteUser}
              isConnected={isConnected}
              isLoading={collaborationLoading}
              sessionId={session?.id}
              collaboratorCount={activeCollaborators.length}
            />

            <Card>
              <CardHeader>
                <CardTitle>Problem Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  {problem.description.split("\n").map((paragraph, index) => (
                    <p key={index} className="mb-4 last:mb-0">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Examples</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {problem.examples.map((example, index) => (
                  <div key={index} className="space-y-2">
                    <h4 className="font-semibold">Example {index + 1}:</h4>
                    <div className="bg-muted p-3 rounded-md font-mono text-sm">
                      <div>
                        <strong>Input:</strong> {example.input}
                      </div>
                      <div>
                        <strong>Output:</strong> {example.output}
                      </div>
                      {example.explanation && (
                        <div>
                          <strong>Explanation:</strong> {example.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Constraints</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-sm">
                  {problem.constraints.map((constraint, index) => (
                    <li key={index} className="font-mono">
                      • {constraint}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Code Editor */}
          <div className="space-y-6">
            <CodeEditor
              initialCode={session?.code || problem.starterCode}
              onCodeChange={handleCodeChange}
              onCursorChange={handleCursorChange}
              onExecutionResult={handleExecutionResult}
              isCollaborative={isConnected}
              collaborators={activeCollaborators}
              testCases={getTestCases()}
            />

            <TestResults executionResult={executionResult} isRunning={isRunning} onRunTests={handleRunTests} />
          </div>

          {/* AI Assistant */}
          <div className="space-y-6">
            <AIAssistant problemId={params.id} userCode={currentCode} />
          </div>

          {/* Collaboration Panel */}
          {isConnected && (
            <div className="space-y-6">
              <CollaborationPanel
                collaborators={activeCollaborators}
                chatMessages={chatMessages}
                onSendMessage={handleSendMessage}
                onInviteUser={handleInviteUser}
                currentUserId={authState.user?.id || ""}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
