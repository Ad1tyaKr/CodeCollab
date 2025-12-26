import { aiService } from "@/lib/ai-assistant"
import { z } from "zod"

export const maxDuration = 5

// Shape aligned with lib/ai-assistant.ts
const aiHintSchema = z.object({
  id: z.string(),
  type: z.enum(["hint", "explanation", "suggestion", "optimization"]),
  title: z.string(),
  content: z.string(),
  codeExample: z.string().optional(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
})

const aiResponseSchema = z.object({
  hints: z.array(aiHintSchema).min(1),
  explanation: z.string().optional(),
  codeReview: z
    .object({
      issues: z.array(z.string()).default([]),
      suggestions: z.array(z.string()).default([]),
      optimizations: z.array(z.string()).default([]),
    })
    .optional(),
})

export async function POST(req: Request) {
  try {
    const { problemId, userCode }: { problemId: string; userCode?: string } = await req.json()

    const data = await aiService.getHints(problemId, userCode)
    return new Response(JSON.stringify(data), {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      status: 200,
    })
  } catch (error) {
    // Provide a minimal local fallback if anything goes wrong
    const fallback = {
      hints: [
        {
          id: "fallback-min-1",
          type: "hint",
          title: "Decompose the problem",
          content: "Clarify inputs/outputs and list edge cases. Start with a brute-force approach, then optimize.",
          difficulty: "beginner",
        },
      ],
    }
    return new Response(JSON.stringify(fallback), {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      status: 200,
    })
  }
}
