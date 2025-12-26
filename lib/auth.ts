export interface User {
  id: string
  email: string
  username: string
  avatar?: string
  level: number
  points: number
  solvedProblems: number
  createdAt: Date
}

export interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

// Mock user data for demonstration
const mockUsers: User[] = [
  {
    id: "1",
    email: "john@example.com",
    username: "john_coder",
    level: 5,
    points: 1250,
    solvedProblems: 42,
    createdAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    email: "sarah@example.com",
    username: "sarah_dev",
    level: 8,
    points: 2100,
    solvedProblems: 78,
    createdAt: new Date("2023-11-20"),
  },
]

export class AuthService {
  private static instance: AuthService
  private currentUser: User | null = null

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  async signIn(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
    // Mock authentication - in real app, this would call an API
    await new Promise((resolve) => setTimeout(resolve, 1000)) // Simulate API delay

    const user = mockUsers.find((u) => u.email === email)
    if (user && password === "password") {
      this.currentUser = user
      localStorage.setItem("auth_user", JSON.stringify(user))
      return { user, error: null }
    }

    return { user: null, error: "Invalid credentials" }
  }

  async signUp(
    email: string,
    username: string,
    password: string,
  ): Promise<{ user: User | null; error: string | null }> {
    // Mock registration
    await new Promise((resolve) => setTimeout(resolve, 1000))

    if (mockUsers.find((u) => u.email === email)) {
      return { user: null, error: "Email already exists" }
    }

    const newUser: User = {
      id: Date.now().toString(),
      email,
      username,
      level: 1,
      points: 0,
      solvedProblems: 0,
      createdAt: new Date(),
    }

    mockUsers.push(newUser)
    this.currentUser = newUser
    localStorage.setItem("auth_user", JSON.stringify(newUser))

    return { user: newUser, error: null }
  }

  async signOut(): Promise<void> {
    this.currentUser = null
    localStorage.removeItem("auth_user")
  }

  getCurrentUser(): User | null {
    if (this.currentUser) return this.currentUser

    // Try to restore from localStorage
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("auth_user")
      if (stored) {
        this.currentUser = JSON.parse(stored)
        return this.currentUser
      }
    }

    return null
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null
  }
}
