export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  category: "solving" | "collaboration" | "streak" | "special"
  requirement: number
  points: number
  rarity: "common" | "rare" | "epic" | "legendary"
  unlockedAt?: Date
}

export interface UserStats {
  totalProblems: number
  solvedProblems: number
  easyCount: number
  mediumCount: number
  hardCount: number
  currentStreak: number
  longestStreak: number
  collaborationSessions: number
  totalCodeLines: number
  averageTime: number
  favoriteLanguage: string
}

export interface LeaderboardEntry {
  rank: number
  user: {
    id: string
    username: string
    avatar?: string
  }
  points: number
  level: number
  solvedProblems: number
  streak: number
}

export interface UserProgress {
  currentLevel: number
  currentXP: number
  xpToNextLevel: number
  totalXP: number
}

class GamificationService {
  private static instance: GamificationService

  static getInstance(): GamificationService {
    if (!GamificationService.instance) {
      GamificationService.instance = new GamificationService()
    }
    return GamificationService.instance
  }

  private achievements: Achievement[] = [
    {
      id: "first-solve",
      title: "First Steps",
      description: "Solve your first problem",
      icon: "🎯",
      category: "solving",
      requirement: 1,
      points: 50,
      rarity: "common",
    },
    {
      id: "problem-solver",
      title: "Problem Solver",
      description: "Solve 10 problems",
      icon: "🧩",
      category: "solving",
      requirement: 10,
      points: 200,
      rarity: "common",
    },
    {
      id: "coding-master",
      title: "Coding Master",
      description: "Solve 50 problems",
      icon: "👑",
      category: "solving",
      requirement: 50,
      points: 1000,
      rarity: "rare",
    },
    {
      id: "algorithm-expert",
      title: "Algorithm Expert",
      description: "Solve 100 problems",
      icon: "🏆",
      category: "solving",
      requirement: 100,
      points: 2500,
      rarity: "epic",
    },
    {
      id: "streak-starter",
      title: "Streak Starter",
      description: "Maintain a 7-day solving streak",
      icon: "🔥",
      category: "streak",
      requirement: 7,
      points: 300,
      rarity: "common",
    },
    {
      id: "streak-master",
      title: "Streak Master",
      description: "Maintain a 30-day solving streak",
      icon: "⚡",
      category: "streak",
      requirement: 30,
      points: 1500,
      rarity: "epic",
    },
    {
      id: "team-player",
      title: "Team Player",
      description: "Complete 5 collaborative sessions",
      icon: "🤝",
      category: "collaboration",
      requirement: 5,
      points: 400,
      rarity: "common",
    },
    {
      id: "collaboration-expert",
      title: "Collaboration Expert",
      description: "Complete 25 collaborative sessions",
      icon: "👥",
      category: "collaboration",
      requirement: 25,
      points: 1200,
      rarity: "rare",
    },
    {
      id: "speed-demon",
      title: "Speed Demon",
      description: "Solve a problem in under 5 minutes",
      icon: "💨",
      category: "special",
      requirement: 1,
      points: 500,
      rarity: "rare",
    },
    {
      id: "perfectionist",
      title: "Perfectionist",
      description: "Solve 10 problems without any failed attempts",
      icon: "✨",
      category: "special",
      requirement: 10,
      points: 800,
      rarity: "epic",
    },
  ]

  async getUserStats(userId: string): Promise<UserStats> {
    // Mock implementation - in real app, fetch from database
    await new Promise((resolve) => setTimeout(resolve, 500))

    return {
      totalProblems: 150,
      solvedProblems: 42,
      easyCount: 20,
      mediumCount: 18,
      hardCount: 4,
      currentStreak: 5,
      longestStreak: 12,
      collaborationSessions: 8,
      totalCodeLines: 2847,
      averageTime: 18.5,
      favoriteLanguage: "JavaScript",
    }
  }

  async getUserAchievements(userId: string): Promise<Achievement[]> {
    await new Promise((resolve) => setTimeout(resolve, 300))

    // Mock unlocked achievements based on user progress
    const unlockedAchievements = this.achievements
      .filter((achievement) => {
        // Simulate some achievements being unlocked
        return ["first-solve", "problem-solver", "streak-starter", "team-player"].includes(achievement.id)
      })
      .map((achievement) => ({
        ...achievement,
        unlockedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      }))

    return unlockedAchievements
  }

  async getLeaderboard(type: "points" | "problems" | "streak" = "points"): Promise<LeaderboardEntry[]> {
    await new Promise((resolve) => setTimeout(resolve, 600))

    // Mock leaderboard data
    const mockData: LeaderboardEntry[] = [
      {
        rank: 1,
        user: { id: "1", username: "alex_coder", avatar: undefined },
        points: 3250,
        level: 12,
        solvedProblems: 89,
        streak: 15,
      },
      {
        rank: 2,
        user: { id: "2", username: "sarah_dev", avatar: undefined },
        points: 2890,
        level: 10,
        solvedProblems: 78,
        streak: 8,
      },
      {
        rank: 3,
        user: { id: "3", username: "mike_algo", avatar: undefined },
        points: 2650,
        level: 9,
        solvedProblems: 72,
        streak: 12,
      },
      {
        rank: 4,
        user: { id: "4", username: "john_coder", avatar: undefined },
        points: 1250,
        level: 5,
        solvedProblems: 42,
        streak: 5,
      },
      {
        rank: 5,
        user: { id: "5", username: "emma_js", avatar: undefined },
        points: 980,
        level: 4,
        solvedProblems: 35,
        streak: 3,
      },
    ]

    return mockData
      .sort((a, b) => {
        switch (type) {
          case "problems":
            return b.solvedProblems - a.solvedProblems
          case "streak":
            return b.streak - a.streak
          default:
            return b.points - a.points
        }
      })
      .map((entry, index) => ({ ...entry, rank: index + 1 }))
  }

  calculateUserProgress(points: number): UserProgress {
    // XP required for each level increases exponentially
    const getXPForLevel = (level: number) => Math.floor(100 * Math.pow(1.5, level - 1))

    let currentLevel = 1
    let totalXPUsed = 0

    while (totalXPUsed + getXPForLevel(currentLevel) <= points) {
      totalXPUsed += getXPForLevel(currentLevel)
      currentLevel++
    }

    const currentXP = points - totalXPUsed
    const xpToNextLevel = getXPForLevel(currentLevel) - currentXP

    return {
      currentLevel,
      currentXP,
      xpToNextLevel,
      totalXP: points,
    }
  }

  getRarityColor(rarity: Achievement["rarity"]): string {
    switch (rarity) {
      case "common":
        return "text-gray-600 bg-gray-100 dark:text-gray-300 dark:bg-gray-800"
      case "rare":
        return "text-blue-600 bg-blue-100 dark:text-blue-300 dark:bg-blue-900"
      case "epic":
        return "text-purple-600 bg-purple-100 dark:text-purple-300 dark:bg-purple-900"
      case "legendary":
        return "text-yellow-600 bg-yellow-100 dark:text-yellow-300 dark:bg-yellow-900"
      default:
        return "text-gray-600 bg-gray-100 dark:text-gray-300 dark:bg-gray-800"
    }
  }

  async checkForNewAchievements(userId: string, stats: UserStats): Promise<Achievement[]> {
    // Check if user has unlocked any new achievements
    const newAchievements: Achievement[] = []

    for (const achievement of this.achievements) {
      const isUnlocked = await this.isAchievementUnlocked(userId, achievement.id)
      if (!isUnlocked && this.meetsRequirement(achievement, stats)) {
        newAchievements.push({
          ...achievement,
          unlockedAt: new Date(),
        })
      }
    }

    return newAchievements
  }

  private async isAchievementUnlocked(userId: string, achievementId: string): Promise<boolean> {
    // Mock check - in real app, query database
    const unlockedAchievements = await this.getUserAchievements(userId)
    return unlockedAchievements.some((a) => a.id === achievementId)
  }

  private meetsRequirement(achievement: Achievement, stats: UserStats): boolean {
    switch (achievement.id) {
      case "first-solve":
        return stats.solvedProblems >= 1
      case "problem-solver":
        return stats.solvedProblems >= 10
      case "coding-master":
        return stats.solvedProblems >= 50
      case "algorithm-expert":
        return stats.solvedProblems >= 100
      case "streak-starter":
        return stats.currentStreak >= 7
      case "streak-master":
        return stats.longestStreak >= 30
      case "team-player":
        return stats.collaborationSessions >= 5
      case "collaboration-expert":
        return stats.collaborationSessions >= 25
      default:
        return false
    }
  }
}

export const gamificationService = GamificationService.getInstance()
