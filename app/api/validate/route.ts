import { type NextRequest, NextResponse } from "next/server"
import { CodeExecutionEngine } from "@/lib/code-execution"

export async function POST(request: NextRequest) {
  try {
    const { language, code } = await request.json()

    if (!language || !code) {
      return NextResponse.json({ error: "Missing required fields: language and code" }, { status: 400 })
    }

    const executionEngine = CodeExecutionEngine.getInstance()
    const validation = await executionEngine.validateCode(language, code)

    return NextResponse.json(validation)
  } catch (error) {
    console.error("Code validation error:", error)
    return NextResponse.json({ error: "Internal server error during code validation" }, { status: 500 })
  }
}
