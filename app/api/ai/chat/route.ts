export const maxDuration = 5

type UIMessageType = { id?: string; role: "user" | "assistant" | "system"; content: string }

export async function POST(req: Request) {
  try {
    const { messages = [] }: { messages?: UIMessageType[] } = await req.json().catch(() => ({ messages: [] }))
    const lastUser = [...messages].reverse().find((m) => m.role === "user")

    const reply = lastUser?.content?.trim()
      ? `I can’t access external AI right now, but here’s a tip based on your last message: focus on inputs, outputs, and constraints; implement a correct brute-force first, then optimize with the right data structure.`
      : `AI is offline. Start by restating the problem, list edge cases, and implement a baseline solution before optimizing.`

    const response = {
      messages: [
        {
          id: `assistant-local-${Date.now()}`,
          role: "assistant",
          content: reply,
        },
      ],
    }

    return new Response(JSON.stringify(response), {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      status: 200,
    })
  } catch {
    const response = {
      messages: [
        {
          id: `assistant-fallback-${Date.now()}`,
          role: "assistant",
          content:
            "AI is currently unavailable. Break the task into steps, write tests for edge cases, and try a simple solution first.",
        },
      ],
    }
    return new Response(JSON.stringify(response), {
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      status: 200,
    })
  }
}
