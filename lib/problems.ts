export interface Problem {
  id: string
  title: string
  description: string
  difficulty: "Easy" | "Medium" | "Hard"
  category: string
  tags: string[]
  examples: Example[]
  constraints: string[]
  starterCode: Record<string, string> // language -> code
  solution?: string
  acceptanceRate: number
  totalSubmissions: number
  totalAccepted: number
  createdAt: Date
  updatedAt: Date
}

export interface Example {
  input: string
  output: string
  explanation?: string
}

export interface ProblemStats {
  totalProblems: number
  solvedProblems: number
  easyCount: number
  mediumCount: number
  hardCount: number
}

// Mock problems data
export const mockProblems: Problem[] = [
  {
    id: "1",
    title: "Two Sum",
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    difficulty: "Easy",
    category: "Array",
    tags: ["Array", "Hash Table"],
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1].",
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1,2]",
      },
    ],
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i] <= 10^9",
      "-10^9 <= target <= 10^9",
      "Only one valid answer exists.",
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {
    // Your code here
}`,
      python: `def two_sum(nums, target):
    # Your code here
    pass`,
      java: `public int[] twoSum(int[] nums, int target) {
    // Your code here
}`,
    },
    acceptanceRate: 49.5,
    totalSubmissions: 8234567,
    totalAccepted: 4076151,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    title: "Add Two Numbers",
    description: `You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.

You may assume the two numbers do not contain any leading zero, except the number 0 itself.`,
    difficulty: "Medium",
    category: "Linked List",
    tags: ["Linked List", "Math", "Recursion"],
    examples: [
      {
        input: "l1 = [2,4,3], l2 = [5,6,4]",
        output: "[7,0,8]",
        explanation: "342 + 465 = 807.",
      },
    ],
    constraints: [
      "The number of nodes in each linked list is in the range [1, 100].",
      "0 <= Node.val <= 9",
      "It is guaranteed that the list represents a number that does not have leading zeros.",
    ],
    starterCode: {
      javascript: `function addTwoNumbers(l1, l2) {
    // Your code here
}`,
      python: `def add_two_numbers(l1, l2):
    # Your code here
    pass`,
      java: `public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
    // Your code here
}`,
    },
    acceptanceRate: 38.2,
    totalSubmissions: 5432109,
    totalAccepted: 2075076,
    createdAt: new Date("2024-01-02"),
    updatedAt: new Date("2024-01-02"),
  },
  {
    id: "3",
    title: "Longest Substring Without Repeating Characters",
    description: `Given a string s, find the length of the longest substring without repeating characters.`,
    difficulty: "Medium",
    category: "String",
    tags: ["Hash Table", "String", "Sliding Window"],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation: 'The answer is "abc", with the length of 3.',
      },
      {
        input: 's = "bbbbb"',
        output: "1",
        explanation: 'The answer is "b", with the length of 1.',
      },
    ],
    constraints: ["0 <= s.length <= 5 * 10^4", "s consists of English letters, digits, symbols and spaces."],
    starterCode: {
      javascript: `function lengthOfLongestSubstring(s) {
    // Your code here
}`,
      python: `def length_of_longest_substring(s):
    # Your code here
    pass`,
      java: `public int lengthOfLongestSubstring(String s) {
    // Your code here
}`,
    },
    acceptanceRate: 33.8,
    totalSubmissions: 6789012,
    totalAccepted: 2294678,
    createdAt: new Date("2024-01-03"),
    updatedAt: new Date("2024-01-03"),
  },
  {
    id: "4",
    title: "Median of Two Sorted Arrays",
    description: `Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.

The overall run time complexity should be O(log (m+n)).`,
    difficulty: "Hard",
    category: "Array",
    tags: ["Array", "Binary Search", "Divide and Conquer"],
    examples: [
      {
        input: "nums1 = [1,3], nums2 = [2]",
        output: "2.00000",
        explanation: "merged array = [1,2,3] and median is 2.",
      },
    ],
    constraints: ["nums1.length == m", "nums2.length == n", "0 <= m <= 1000", "0 <= n <= 1000", "1 <= m + n <= 2000"],
    starterCode: {
      javascript: `function findMedianSortedArrays(nums1, nums2) {
    // Your code here
}`,
      python: `def find_median_sorted_arrays(nums1, nums2):
    # Your code here
    pass`,
      java: `public double findMedianSortedArrays(int[] nums1, int[] nums2) {
    // Your code here
}`,
    },
    acceptanceRate: 35.4,
    totalSubmissions: 2345678,
    totalAccepted: 830450,
    createdAt: new Date("2024-01-04"),
    updatedAt: new Date("2024-01-04"),
  },
  {
    id: "5",
    title: "Valid Parentheses",
    description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: "Easy",
    category: "Stack",
    tags: ["String", "Stack"],
    examples: [
      {
        input: 's = "()"',
        output: "true",
      },
      {
        input: 's = "()[]{}"',
        output: "true",
      },
      {
        input: 's = "(]"',
        output: "false",
      },
    ],
    constraints: ["1 <= s.length <= 10^4", "s consists of parentheses only '()[]{}'."],
    starterCode: {
      javascript: `function isValid(s) {
    // Your code here
}`,
      python: `def is_valid(s):
    # Your code here
    pass`,
      java: `public boolean isValid(String s) {
    // Your code here
}`,
    },
    acceptanceRate: 40.1,
    totalSubmissions: 4567890,
    totalAccepted: 1831825,
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-05"),
  },
]

export class ProblemService {
  private static instance: ProblemService

  static getInstance(): ProblemService {
    if (!ProblemService.instance) {
      ProblemService.instance = new ProblemService()
    }
    return ProblemService.instance
  }

  async getProblems(filters?: {
    difficulty?: string
    category?: string
    tags?: string[]
    search?: string
  }): Promise<Problem[]> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 300))

    let filteredProblems = [...mockProblems]

    if (filters?.difficulty) {
      filteredProblems = filteredProblems.filter((p) => p.difficulty === filters.difficulty)
    }

    if (filters?.category) {
      filteredProblems = filteredProblems.filter((p) => p.category === filters.category)
    }

    if (filters?.tags && filters.tags.length > 0) {
      filteredProblems = filteredProblems.filter((p) => filters.tags!.some((tag) => p.tags.includes(tag)))
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase()
      filteredProblems = filteredProblems.filter(
        (p) =>
          p.title.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower) ||
          p.tags.some((tag) => tag.toLowerCase().includes(searchLower)),
      )
    }

    return filteredProblems
  }

  async getProblemById(id: string): Promise<Problem | null> {
    await new Promise((resolve) => setTimeout(resolve, 200))
    return mockProblems.find((p) => p.id === id) || null
  }

  async getProblemStats(): Promise<ProblemStats> {
    await new Promise((resolve) => setTimeout(resolve, 100))

    return {
      totalProblems: mockProblems.length,
      solvedProblems: 0, // This would come from user's solved problems
      easyCount: mockProblems.filter((p) => p.difficulty === "Easy").length,
      mediumCount: mockProblems.filter((p) => p.difficulty === "Medium").length,
      hardCount: mockProblems.filter((p) => p.difficulty === "Hard").length,
    }
  }

  getCategories(): string[] {
    return [...new Set(mockProblems.map((p) => p.category))].sort()
  }

  getAllTags(): string[] {
    const allTags = mockProblems.flatMap((p) => p.tags)
    return [...new Set(allTags)].sort()
  }
}
