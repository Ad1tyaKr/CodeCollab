"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle, XCircle, Clock, Play, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ExecutionResult } from "@/lib/code-execution"

interface TestResultsProps {
  executionResult?: ExecutionResult | null
  isRunning?: boolean
  onRunTests?: () => void
}

export function TestResults({ executionResult, isRunning = false, onRunTests }: TestResultsProps) {
  const [selectedTab, setSelectedTab] = useState("results")
  const [consoleOutput, setConsoleOutput] = useState<string[]>([])

  useEffect(() => {
    if (executionResult) {
      const newOutput = []

      if (executionResult.success) {
        newOutput.push("✓ Code compiled successfully")
        if (executionResult.testResults) {
          const passedCount = executionResult.testResults.filter((t) => t.passed).length
          const totalCount = executionResult.testResults.length
          newOutput.push(`✓ ${passedCount}/${totalCount} test cases passed`)
          if (passedCount < totalCount) {
            newOutput.push(`✗ ${totalCount - passedCount} test cases failed`)
          }
        }
        if (executionResult.output) {
          newOutput.push(`Output: ${executionResult.output}`)
        }
      } else {
        newOutput.push("✗ Execution failed")
        if (executionResult.error) {
          newOutput.push(`Error: ${executionResult.error}`)
        }
      }

      newOutput.push(`Execution time: ${executionResult.executionTime}ms`)
      setConsoleOutput(newOutput)
    }
  }, [executionResult])

  const getStatusIcon = (passed: boolean, error?: string) => {
    if (error) return <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
    return passed ? (
      <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
    ) : (
      <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
    )
  }

  const getStatusColor = (passed: boolean, error?: string) => {
    if (error) return "text-orange-600 dark:text-orange-400"
    return passed ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
  }

  const testResults = executionResult?.testResults || []
  const passedCount = testResults.filter((tc) => tc.passed).length
  const totalCount = testResults.length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            Test Results
            {isRunning && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>}
          </CardTitle>
          <div className="flex items-center gap-2">
            {totalCount > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <Badge variant={passedCount === totalCount ? "default" : "secondary"}>
                  {passedCount}/{totalCount} passed
                </Badge>
              </div>
            )}
            <Button variant="outline" size="sm" onClick={onRunTests} disabled={isRunning}>
              <Play className="h-4 w-4 mr-2" />
              {isRunning ? "Running..." : "Run Tests"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!executionResult && !isRunning ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Run your code to see test results</p>
          </div>
        ) : (
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="results">Test Cases</TabsTrigger>
              <TabsTrigger value="console">Console Output</TabsTrigger>
            </TabsList>

            <TabsContent value="results" className="mt-4 space-y-3">
              {isRunning ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                  <p className="text-muted-foreground">Running test cases...</p>
                </div>
              ) : testResults.length > 0 ? (
                testResults.map((testResult, index) => (
                  <div
                    key={testResult.id}
                    className={cn(
                      "rounded-lg p-4 space-y-3",
                      testResult.passed &&
                        "border border-green-400 bg-green-100 text-green-900 dark:border-green-800 dark:bg-green-950 dark:text-green-200",
                      !testResult.passed &&
                        !testResult.error &&
                        "border border-red-400 bg-red-100 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200",
                      testResult.error &&
                        "border border-orange-400 bg-orange-100 text-orange-900 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-200",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(testResult.passed, testResult.error)}
                        <span className="font-medium">Test Case {index + 1}</span>
                        <Badge
                          variant="outline"
                          className={cn("text-xs border-current", getStatusColor(testResult.passed, testResult.error))}
                        >
                          {testResult.error ? "ERROR" : testResult.passed ? "PASSED" : "FAILED"}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">{testResult.executionTime}ms</div>
                    </div>

                    <div className="grid gap-3 text-sm">
                      <div>
                        <div className="font-medium mb-1">Input:</div>
                        <div className="bg-muted p-2 rounded font-mono text-xs">{testResult.input}</div>
                      </div>

                      <div>
                        <div className="font-medium mb-1">Expected Output:</div>
                        <div className="bg-muted p-2 rounded font-mono text-xs">{testResult.expectedOutput}</div>
                      </div>

                      <div>
                        <div className="font-medium mb-1">Your Output:</div>
                        <div
                          className={cn(
                            "p-2 rounded font-mono text-xs",
                            testResult.passed
                              ? "bg-green-200 text-green-900 dark:bg-green-900 dark:text-green-100"
                              : "bg-red-200 text-red-900 dark:bg-red-900 dark:text-red-100",
                          )}
                        >
                          {testResult.actualOutput}
                        </div>
                      </div>

                      {testResult.error && (
                        <div>
                          <div className="font-medium mb-1 text-orange-700 dark:text-orange-300">Error:</div>
                          <div className="bg-orange-100 text-orange-900 dark:bg-orange-900 dark:text-orange-100 p-2 rounded font-mono text-xs">
                            {testResult.error}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : executionResult && !executionResult.success ? (
                <div className="border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                    <span className="font-medium">Execution Failed</span>
                  </div>
                  <div className="text-sm text-red-700 dark:text-red-300">{executionResult.error}</div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No test cases available</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="console" className="mt-4">
              <div className="bg-muted text-foreground p-4 rounded-lg font-mono text-sm min-h-[200px]">
                <div className="mb-2 text-muted-foreground">Console Output:</div>
                {isRunning ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-3 w-3 border-b border-primary"></div>
                    <span className="text-muted-foreground">Running tests...</span>
                  </div>
                ) : (
                  <div className="text-muted-foreground space-y-1">
                    {consoleOutput.length > 0
                      ? consoleOutput.map((line, index) => <div key={index}>{line}</div>)
                      : "No output yet. Run your code to see results."}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  )
}
