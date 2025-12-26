export interface CollaborationSession {
  id: string
  problemId: string
  participants: Participant[]
  code: Record<string, string>
  createdAt: Date
  updatedAt: Date
}

export interface Participant {
  id: string
  name: string
  avatar?: string
  color: string
  isActive: boolean
  cursor?: CursorPosition
  lastSeen: Date
}

export interface CursorPosition {
  line: number
  column: number
  selection?: {
    startLine: number
    startColumn: number
    endLine: number
    endColumn: number
  }
}

export interface ChatMessage {
  id: string
  sessionId: string
  userId: string
  userName: string
  message: string
  timestamp: Date
  type: "message" | "system"
}

export interface CollaborationEvent {
  type: "code_change" | "cursor_move" | "chat_message" | "user_join" | "user_leave" | "language_change"
  sessionId: string
  userId: string
  data: any
  timestamp: Date
}

// Mock WebSocket implementation for demonstration
export class CollaborationService {
  private static instance: CollaborationService
  private sessions: Map<string, CollaborationSession> = new Map()
  private eventListeners: Map<string, ((event: CollaborationEvent) => void)[]> = new Map()
  private mockWebSocket = true

  static getInstance(): CollaborationService {
    if (!CollaborationService.instance) {
      CollaborationService.instance = new CollaborationService()
    }
    return CollaborationService.instance
  }

  async createSession(problemId: string, userId: string, userName: string): Promise<CollaborationSession> {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const session: CollaborationSession = {
      id: sessionId,
      problemId,
      participants: [
        {
          id: userId,
          name: userName,
          color: this.generateUserColor(userId),
          isActive: true,
          lastSeen: new Date(),
        },
      ],
      code: {
        javascript: "",
        python: "",
        java: "",
        cpp: "",
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    this.sessions.set(sessionId, session)
    return session
  }

  async joinSession(sessionId: string, userId: string, userName: string): Promise<CollaborationSession | null> {
    const session = this.sessions.get(sessionId)
    if (!session) return null

    // Check if user is already in session
    const existingParticipant = session.participants.find((p) => p.id === userId)
    if (existingParticipant) {
      existingParticipant.isActive = true
      existingParticipant.lastSeen = new Date()
    } else {
      session.participants.push({
        id: userId,
        name: userName,
        color: this.generateUserColor(userId),
        isActive: true,
        lastSeen: new Date(),
      })
    }

    session.updatedAt = new Date()
    this.sessions.set(sessionId, session)

    // Emit user join event
    this.emitEvent({
      type: "user_join",
      sessionId,
      userId,
      data: { userName },
      timestamp: new Date(),
    })

    return session
  }

  async leaveSession(sessionId: string, userId: string): Promise<void> {
    const session = this.sessions.get(sessionId)
    if (!session) return

    const participant = session.participants.find((p) => p.id === userId)
    if (participant) {
      participant.isActive = false
      participant.lastSeen = new Date()
    }

    session.updatedAt = new Date()
    this.sessions.set(sessionId, session)

    // Emit user leave event
    this.emitEvent({
      type: "user_leave",
      sessionId,
      userId,
      data: {},
      timestamp: new Date(),
    })
  }

  async updateCode(sessionId: string, userId: string, language: string, code: string): Promise<void> {
    const session = this.sessions.get(sessionId)
    if (!session) return

    session.code[language] = code
    session.updatedAt = new Date()
    this.sessions.set(sessionId, session)

    // Emit code change event
    this.emitEvent({
      type: "code_change",
      sessionId,
      userId,
      data: { language, code },
      timestamp: new Date(),
    })
  }

  async updateCursor(sessionId: string, userId: string, cursor: CursorPosition): Promise<void> {
    const session = this.sessions.get(sessionId)
    if (!session) return

    const participant = session.participants.find((p) => p.id === userId)
    if (participant) {
      participant.cursor = cursor
      participant.lastSeen = new Date()
    }

    session.updatedAt = new Date()
    this.sessions.set(sessionId, session)

    // Emit cursor move event
    this.emitEvent({
      type: "cursor_move",
      sessionId,
      userId,
      data: { cursor },
      timestamp: new Date(),
    })
  }

  async sendChatMessage(sessionId: string, userId: string, userName: string, message: string): Promise<ChatMessage> {
    const chatMessage: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      sessionId,
      userId,
      userName,
      message,
      timestamp: new Date(),
      type: "message",
    }

    // Emit chat message event
    this.emitEvent({
      type: "chat_message",
      sessionId,
      userId,
      data: { chatMessage },
      timestamp: new Date(),
    })

    return chatMessage
  }

  addEventListener(sessionId: string, callback: (event: CollaborationEvent) => void): void {
    if (!this.eventListeners.has(sessionId)) {
      this.eventListeners.set(sessionId, [])
    }
    this.eventListeners.get(sessionId)!.push(callback)
  }

  removeEventListener(sessionId: string, callback: (event: CollaborationEvent) => void): void {
    const listeners = this.eventListeners.get(sessionId)
    if (listeners) {
      const index = listeners.indexOf(callback)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  private emitEvent(event: CollaborationEvent): void {
    const listeners = this.eventListeners.get(event.sessionId)
    if (listeners) {
      // Simulate network delay
      setTimeout(
        () => {
          listeners.forEach((callback) => callback(event))
        },
        Math.random() * 100 + 50,
      ) // 50-150ms delay
    }
  }

  private generateUserColor(userId: string): string {
    const colors = [
      "#3b82f6", // blue
      "#10b981", // emerald
      "#f59e0b", // amber
      "#ef4444", // red
      "#8b5cf6", // violet
      "#06b6d4", // cyan
      "#84cc16", // lime
      "#f97316", // orange
      "#ec4899", // pink
      "#6366f1", // indigo
    ]

    // Generate consistent color based on userId
    let hash = 0
    for (let i = 0; i < userId.length; i++) {
      hash = ((hash << 5) - hash + userId.charCodeAt(i)) & 0xffffffff
    }

    return colors[Math.abs(hash) % colors.length]
  }

  getSession(sessionId: string): CollaborationSession | null {
    return this.sessions.get(sessionId) || null
  }

  async getActiveSessions(userId: string): Promise<CollaborationSession[]> {
    const sessions = Array.from(this.sessions.values())
    return sessions.filter((session) => session.participants.some((p) => p.id === userId && p.isActive))
  }
}
