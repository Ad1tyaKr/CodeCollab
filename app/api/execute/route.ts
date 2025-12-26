import { type NextRequest, NextResponse } from "next/server"
import { CodeExecutionEngine, type CodeExecutionRequest } from "@/lib/code-execution"

export async function POST(request: NextRequest) {
  try {
    const body: CodeExecutionRequest = await request.json()

    // Validate required fields
    if (!body.language || !body.code) {
      return NextResponse.json({ error: "Missing required fields: language and code" }, { status: 400 })
    }

    const executionEngine = CodeExecutionEngine.getInstance()

    // Validate code before execution
    const validation = await executionEngine.validateCode(body.language, body.code)
    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          error: `Code validation failed: ${validation.errors.join(", ")}`,
          executionTime: 0,
        },
        { status: 400 },
      )
    }

    // Execute the code
    const result = await executionEngine.executeCode(body)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Code execution error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error during code execution",
        executionTime: 0,
      },
      { status: 500 },
    )
  }
}
