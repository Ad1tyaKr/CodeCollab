"use client"

import { useState, useEffect, useCallback, useRef } from "react"
// import {
//   CollaborationService,
//   type CollaborationSession,
//   type CollaborationEvent,
//   type ChatMessage,
//   type CursorPosition,
// } from "@/lib/collaboration"
import type { CollaborationSession, ChatMessage, CursorPosition, Participant } from "@/lib/collaboration"
import { createBrowserClient } from "@supabase/ssr"
import type { RealtimeChannel } from "@supabase/supabase-js"

function generateUserColor(userId: string) {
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
  let hash = 0
  for (let i = 0; i < userId.length; i++) hash = ((hash << 5) - hash + userId.charCodeAt(i)) & 0xffffffff
  return colors[Math.abs(hash) % colors.length]
}

export function useCollaboration(problemId: string, userId: string, userName: string) {
  const [session, setSession] = useState<CollaborationSession | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const supabaseRef = useRef(
    createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }),
  )
  const channelRef = useRef<RealtimeChannel | null>(null)

  const sessionRef = useRef<CollaborationSession | null>(null)
  useEffect(() => {
    sessionRef.current = session
  }, [session])

  const syncPresenceToParticipants = useCallback(() => {
    const ch = channelRef.current
    if (!ch || !sessionRef.current) return
    const presence = ch.presenceState() as Record<string, Array<{ id: string; name: string; color: string }>>
    const participants: Participant[] = Object.entries(presence).flatMap(([key, metas]) =>
      metas.map((m) => ({
        id: key,
        name: m.name,
        color: m.color || generateUserColor(key),
        isActive: true,
        lastSeen: new Date(),
      })),
    )
    const updated = { ...sessionRef.current, participants, updatedAt: new Date() }
    setSession(updated)
  }, [])

  const onCodeChange = useCallback(
    (payload: { userId: string; language: string; code: string }) => {
      if (!sessionRef.current) return
      if (payload.userId === userId) return // ignore self
      const updated = { ...sessionRef.current }
      updated.code[payload.language] = payload.code
      updated.updatedAt = new Date()
      setSession(updated)
    },
    [userId],
  )

  const onCursorMove = useCallback(
    (payload: { userId: string; cursor: CursorPosition }) => {
      if (!sessionRef.current) return
      if (payload.userId === userId) return // ignore self
      const updated = { ...sessionRef.current }
      const p = updated.participants.find((pp) => pp.id === payload.userId)
      if (p) p.cursor = payload.cursor
      updated.updatedAt = new Date()
      setSession(updated)
    },
    [userId],
  )

  const onChatMessage = useCallback((payload: ChatMessage) => {
    setChatMessages((prev) => [...prev, payload])
  }, [])

  const setupChannel = useCallback(
    async (sessionId: string) => {
      const supabase = supabaseRef.current
      // Remove previous
      if (channelRef.current) {
        try {
          await supabase.removeChannel(channelRef.current)
        } catch {}
        channelRef.current = null
      }

      const channel = supabase.channel(`collab:${sessionId}`, {
        config: { presence: { key: userId } },
      })

      // presence
      channel.on("presence", { event: "sync" }, syncPresenceToParticipants)

      // broadcast events
      channel.on("broadcast", { event: "code_change" }, ({ payload }) => onCodeChange(payload))
      channel.on("broadcast", { event: "cursor_move" }, ({ payload }) => onCursorMove(payload))
      channel.on("broadcast", { event: "chat_message" }, ({ payload }) => onChatMessage(payload))

      try {
        const status = await channel.subscribe((status) => {
          if (status === "SUBSCRIBED") {
            try {
              channel.track({ id: userId, name: userName, color: generateUserColor(userId) })
              setIsConnected(true)
            } catch (err) {
              console.log("[v0] presence track error:", (err as Error)?.message)
            }
          }
        })
        channelRef.current = channel
        return status
      } catch (err) {
        console.log("[v0] channel subscribe error:", (err as Error)?.message)
        throw err
      }
    },
    [onCodeChange, onCursorMove, onChatMessage, syncPresenceToParticipants, userId, userName],
  )

  const startCollaboration = useCallback(async () => {
    setIsLoading(true)
    try {
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
      // initialize local session model
      const initial: CollaborationSession = {
        id: sessionId,
        problemId,
        participants: [],
        code: { javascript: "", python: "", java: "", cpp: "" },
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      setSession(initial)
      await setupChannel(sessionId)
      // initial sync handled by presence sync
    } catch (e) {
      console.error("[v0] startCollaboration error:", e)
    } finally {
      setIsLoading(false)
    }
  }, [problemId, setupChannel])

  const joinCollaboration = useCallback(
    async (sessionId: string) => {
      setIsLoading(true)
      try {
        const base: CollaborationSession = {
          id: sessionId,
          problemId,
          participants: [],
          code: { javascript: "", python: "", java: "", cpp: "" },
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        setSession(base)
        await setupChannel(sessionId)
      } catch (e) {
        console.error("[v0] joinCollaboration error:", e)
      } finally {
        setIsLoading(false)
      }
    },
    [problemId, setupChannel],
  )

  const leaveCollaboration = useCallback(async () => {
    const ch = channelRef.current
    const supabase = supabaseRef.current
    if (ch) {
      try {
        await ch.untrack()
      } catch {}
      try {
        await supabase.removeChannel(ch)
      } catch {}
      channelRef.current = null
    }
    setSession(null)
    setIsConnected(false)
    setChatMessages([])
  }, [])

  const updateCode = useCallback(
    async (language: string, code: string) => {
      const ch = channelRef.current
      if (!ch || !sessionRef.current) return
      await ch.send({
        type: "broadcast",
        event: "code_change",
        payload: { userId, language, code },
      })
    },
    [userId],
  )

  const updateCursor = useCallback(
    async (cursor: CursorPosition) => {
      const ch = channelRef.current
      if (!ch || !sessionRef.current) return
      await ch.send({
        type: "broadcast",
        event: "cursor_move",
        payload: { userId, cursor },
      })
    },
    [userId],
  )

  const sendMessage = useCallback(
    async (message: string) => {
      const ch = channelRef.current
      if (!ch || !sessionRef.current) return
      const chatMessage: ChatMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        sessionId: sessionRef.current.id,
        userId,
        userName,
        message,
        timestamp: new Date(),
        type: "message",
      }
      // local append
      setChatMessages((prev) => [...prev, chatMessage])
      await ch.send({
        type: "broadcast",
        event: "chat_message",
        payload: chatMessage,
      })
    },
    [userId, userName],
  )

  const getActiveCollaborators = useCallback(() => {
    if (!session) return []
    return session.participants.filter((p) => p.isActive && p.id !== userId)
  }, [session, userId])

  const inviteUser = useCallback(async () => {
    if (sessionRef.current) {
      const inviteLink = `${window.location.origin}/problems/${problemId}?session=${sessionRef.current.id}`
      try {
        await navigator.clipboard.writeText(inviteLink)
        return { success: true, link: inviteLink }
      } catch {
        return { success: false, link: inviteLink }
      }
    }
    return { success: false, link: null }
  }, [problemId])

  useEffect(() => {
    return () => {
      if (channelRef.current) {
        const supabase = supabaseRef.current
        const ch = channelRef.current
        ch.untrack().catch(() => {})
        supabase.removeChannel(ch).catch(() => {})
        channelRef.current = null
      }
    }
  }, [])

  return {
    session,
    isConnected,
    isLoading,
    chatMessages,
    startCollaboration,
    joinCollaboration,
    leaveCollaboration,
    updateCode,
    updateCursor,
    sendMessage,
    inviteUser,
    getActiveCollaborators,
  }
}
