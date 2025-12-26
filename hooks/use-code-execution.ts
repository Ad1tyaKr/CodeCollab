"use client"

import { useState, useCallback } from "react"
import type { CodeExecutionRequest, ExecutionResult } from "@/lib/code-execution"

export function useCodeExecution() {
  const [isExecuting, setIsExecuting] = useState(false)
  const [lastResult, setLastResult] = useState<ExecutionResult | null>(null)

  const executeCode = useCallback(async (request: CodeExecutionRequest): Promise<ExecutionResult> => {
    setIsExecuting(true)

    try {
      const response = await fetch("/api/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      })

      const result: ExecutionResult = await response.json()
      setLastResult(result)

      return result
    } catch (error) {
      const errorResult: ExecutionResult = {
        success: false,
        error: `Network error: ${error instanceof Error ? error.message : "Unknown error"}`,
        executionTime: 0,
      }

      setLastResult(errorResult)
      return errorResult
    } finally {
      setIsExecuting(false)
    }
  }, [])

  const validateCode = useCallback(async (language: string, code: string) => {
    try {
      const response = await fetch("/api/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ language, code }),
      })

      return await response.json()
    } catch (error) {
      return {
        isValid: false,
        errors: [`Network error: ${error instanceof Error ? error.message : "Unknown error"}`],
      }
    }
  }, [])

  return {
    executeCode,
    validateCode,
    isExecuting,
    lastResult,
  }
}
