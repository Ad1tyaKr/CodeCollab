export interface ExecutionResult {
  success: boolean
  output?: string
  error?: string
  executionTime: number
  memory?: number
  testResults?: TestResult[]
}

export interface TestResult {
  id: string
  input: string
  expectedOutput: string
  actualOutput: string
  passed: boolean
  executionTime: number
  error?: string
}

export interface CodeExecutionRequest {
  language: string
  code: string
  testCases?: Array<{
    id: string
    input: string
    expectedOutput: string
  }>
  timeLimit?: number
  memoryLimit?: number
}

export class CodeExecutionEngine {
  private static instance: CodeExecutionEngine

  static getInstance(): CodeExecutionEngine {
    if (!CodeExecutionEngine.instance) {
      CodeExecutionEngine.instance = new CodeExecutionEngine()
    }
    return CodeExecutionEngine.instance
  }

  async executeCode(request: CodeExecutionRequest): Promise<ExecutionResult> {
    const startTime = Date.now()

    try {
      // Validate the request
      if (!this.isValidLanguage(request.language)) {
        return {
          success: false,
          error: `Unsupported language: ${request.language}`,
          executionTime: 0,
        }
      }

      // Simulate code execution with different scenarios
      const executionTime = Math.random() * 1000 + 100 // 100-1100ms
      await new Promise((resolve) => setTimeout(resolve, Math.min(executionTime, 500))) // Cap simulation time

      // Mock different execution outcomes
      const scenario = this.getExecutionScenario(request.code)

      switch (scenario) {
        case "syntax_error":
          return {
            success: false,
            error: "SyntaxError: Unexpected token '}' at line 5",
            executionTime: Math.round(executionTime),
          }

        case "runtime_error":
          return {
            success: false,
            error: "ReferenceError: nums is not defined at line 3",
            executionTime: Math.round(executionTime),
          }

        case "timeout":
          return {
            success: false,
            error: "Time Limit Exceeded: Code execution took longer than 2000ms",
            executionTime: request.timeLimit || 2000,
          }

        case "success":
        default:
          if (request.testCases) {
            const testResults = await this.runTestCases(request, executionTime)
            const allPassed = testResults.every((result) => result.passed)

            return {
              success: allPassed,
              output: allPassed ? "All test cases passed!" : "Some test cases failed",
              executionTime: Math.round(executionTime),
              testResults,
            }
          } else {
            return {
              success: true,
              output: this.generateMockOutput(request.language, request.code),
              executionTime: Math.round(executionTime),
            }
          }
      }
    } catch (error) {
      return {
        success: false,
        error: `Execution failed: ${error instanceof Error ? error.message : "Unknown error"}`,
        executionTime: Date.now() - startTime,
      }
    }
  }

  private async runTestCases(request: CodeExecutionRequest, baseExecutionTime: number): Promise<TestResult[]> {
    if (!request.testCases) return []

    const results: TestResult[] = []

    for (const testCase of request.testCases) {
      const testExecutionTime = baseExecutionTime + Math.random() * 50 - 25 // Vary by ±25ms

      // Mock test case execution
      const passed = this.shouldTestCasePass(request.code, testCase.input)
      const actualOutput = passed ? testCase.expectedOutput : this.generateWrongOutput(testCase.expectedOutput)

      results.push({
        id: testCase.id,
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput,
        passed,
        executionTime: Math.round(Math.max(testExecutionTime, 1)),
        error: passed ? undefined : "Output does not match expected result",
      })
    }

    return results
  }

  private isValidLanguage(language: string): boolean {
    const supportedLanguages = ["javascript", "python", "java", "cpp"]
    return supportedLanguages.includes(language.toLowerCase())
  }

  private getExecutionScenario(code: string): string {
    // Simple heuristics to determine execution scenario
    if (code.includes("syntax error") || code.includes("invalid syntax")) {
      return "syntax_error"
    }
    if (code.includes("undefined variable") || code.includes("not defined")) {
      return "runtime_error"
    }
    if (code.includes("infinite loop") || code.includes("while(true)")) {
      return "timeout"
    }
    return "success"
  }

  private shouldTestCasePass(code: string, input: string): boolean {
    // Mock logic to determine if test case should pass
    // In a real implementation, this would actually execute the code

    // Simple heuristic: if code looks reasonable and doesn't have obvious issues
    const hasBasicStructure = code.includes("function") || code.includes("def") || code.includes("public")
    const hasReturn = code.includes("return")
    const hasLogic = code.includes("for") || code.includes("while") || code.includes("if")

    // Randomly fail some test cases to simulate real scenarios
    const randomFactor = Math.random()

    return hasBasicStructure && hasReturn && (hasLogic || randomFactor > 0.3)
  }

  private generateWrongOutput(expectedOutput: string): string {
    // Generate plausible wrong outputs for failed test cases
    if (expectedOutput.startsWith("[") && expectedOutput.endsWith("]")) {
      // Array output - return different indices
      return expectedOutput === "[0,1]" ? "[1,0]" : "[0,2]"
    }
    if (!isNaN(Number(expectedOutput))) {
      // Numeric output - return different number
      const num = Number(expectedOutput)
      return (num + 1).toString()
    }
    if (expectedOutput === "true") return "false"
    if (expectedOutput === "false") return "true"

    return `"${expectedOutput}_wrong"`
  }

  private generateMockOutput(language: string, code: string): string {
    // Generate realistic output based on language and code content
    if (code.includes("console.log") || code.includes("print")) {
      return "Hello, World!\n42\nExecution completed successfully"
    }

    switch (language.toLowerCase()) {
      case "javascript":
        return "undefined\n> Code executed successfully"
      case "python":
        return "Code executed successfully\n> Process finished with exit code 0"
      case "java":
        return "Compilation successful\nExecution completed\n> Process finished with exit code 0"
      case "cpp":
        return "Compilation successful\nExecution completed\n> Process finished with exit code 0"
      default:
        return "Code executed successfully"
    }
  }

  async validateCode(language: string, code: string): Promise<{ isValid: boolean; errors: string[] }> {
    const errors: string[] = []

    // Basic validation rules
    if (!code.trim()) {
      errors.push("Code cannot be empty")
    }

    if (code.length > 10000) {
      errors.push("Code is too long (maximum 10,000 characters)")
    }

    // Language-specific validation
    switch (language.toLowerCase()) {
      case "javascript":
        if (!code.includes("function") && !code.includes("=>")) {
          errors.push("JavaScript code should contain a function")
        }
        break
      case "python":
        if (!code.includes("def ")) {
          errors.push("Python code should contain a function definition")
        }
        break
      case "java":
        if (!code.includes("public ") || !code.includes("class")) {
          errors.push("Java code should contain a public class")
        }
        break
      case "cpp":
        if (!code.includes("#include")) {
          errors.push("C++ code should include necessary headers")
        }
        break
    }

    // Security checks
    const dangerousPatterns = [
      "eval(",
      "exec(",
      "system(",
      "import os",
      "import subprocess",
      "Runtime.getRuntime()",
      "ProcessBuilder",
      "__import__",
    ]

    for (const pattern of dangerousPatterns) {
      if (code.includes(pattern)) {
        errors.push(`Potentially dangerous code detected: ${pattern}`)
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }
}
