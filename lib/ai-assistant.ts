export interface AIHint {
  id: string
  type: "hint" | "explanation" | "suggestion" | "optimization"
  title: string
  content: string
  codeExample?: string
  difficulty: "beginner" | "intermediate" | "advanced"
}

export interface AIResponse {
  hints: AIHint[]
  explanation?: string
  codeReview?: {
    issues: string[]
    suggestions: string[]
    optimizations: string[]
  }
}

class MockAIService {
  private problemHints: Record<string, AIHint[]> = {
    "1": [
      {
        id: "hint-1",
        type: "hint",
        title: "Think about the data structure",
        content: "Consider using a hash map to store numbers you've seen and their indices.",
        difficulty: "beginner",
      },
      {
        id: "hint-2",
        type: "explanation",
        title: "Two-pass vs One-pass approach",
        content:
          "You can solve this in one pass by checking if the complement (target - current number) exists in your hash map.",
        codeExample: `const complement = target - nums[i];
if (map.has(complement)) {
  return [map.get(complement), i];
}`,
        difficulty: "intermediate",
      },
      {
        id: "hint-3",
        type: "optimization",
        title: "Time Complexity",
        content:
          "This approach gives you O(n) time complexity and O(n) space complexity, which is optimal for this problem.",
        difficulty: "advanced",
      },
    ],
  }

  async getHints(problemId: string, userCode?: string): Promise<AIResponse> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const hints = this.problemHints[problemId] || [
      {
        id: "generic-hint",
        type: "hint",
        title: "Break down the problem",
        content: "Start by understanding the input and expected output. Think about edge cases.",
        difficulty: "beginner",
      },
    ]

    let codeReview
    if (userCode && userCode.length > 50) {
      codeReview = this.analyzeCode(userCode)
    }

    return { hints, codeReview }
  }

  async explainConcept(concept: string): Promise<string> {
    await new Promise((resolve) => setTimeout(resolve, 800))

    const explanations: Record<string, string> = {
      "hash-map":
        "A hash map (or hash table) is a data structure that stores key-value pairs. It provides O(1) average time complexity for insertions, deletions, and lookups.",
      "two-pointers":
        "The two-pointers technique uses two pointers that move through the data structure in a coordinated way to solve problems efficiently.",
      "sliding-window":
        "Sliding window is a technique where you maintain a window of elements and slide it through the array to find optimal solutions.",
      "dynamic-programming":
        "Dynamic programming breaks down complex problems into simpler subproblems and stores their solutions to avoid redundant calculations.",
    }

    return (
      explanations[concept.toLowerCase()] ||
      "This is a fundamental computer science concept that helps solve algorithmic problems efficiently."
    )
  }

  private analyzeCode(code: string) {
    const issues = []
    const suggestions = []
    const optimizations = []

    if (!code.includes("return")) {
      issues.push("Missing return statement")
    }

    if (code.includes("for") && code.includes("for")) {
      suggestions.push("Consider if nested loops are necessary - might impact time complexity")
    }

    if (code.includes("console.log")) {
      suggestions.push("Remove console.log statements before submission")
    }

    if (code.length < 100) {
      optimizations.push("Code looks concise - good job!")
    }

    return { issues, suggestions, optimizations }
  }
}

export const aiService = new MockAIService()
