"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Users, MessageCircle, Send, Video, Mic, MicOff, VideoOff, UserPlus } from "lucide-react"
import { useLocalMedia } from "@/hooks/use-local-media" // import local media hook

interface Collaborator {
  id: string
  name: string
  avatar?: string
  color: string
  isActive: boolean
  cursor?: { line: number; column: number }
}

interface ChatMessage {
  id: string
  userId: string
  userName: string
  message: string
  timestamp: Date
}

interface CollaborationPanelProps {
  collaborators: Collaborator[]
  chatMessages: ChatMessage[]
  onSendMessage?: (message: string) => void
  onInviteUser?: () => void
  currentUserId: string
}

export function CollaborationPanel({
  collaborators,
  chatMessages,
  onSendMessage,
  onInviteUser,
  currentUserId,
}: CollaborationPanelProps) {
  const [message, setMessage] = useState("")
  const { videoRef, micEnabled, cameraEnabled, error, toggleMic, toggleCamera } = useLocalMedia()

  const handleSendMessage = () => {
    if (message.trim() && onSendMessage) {
      onSendMessage(message.trim())
      setMessage("")
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Collaboration
          </div>
          <Button variant="outline" size="sm" onClick={onInviteUser}>
            <UserPlus className="h-4 w-4 mr-2" />
            Invite
          </Button>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col space-y-4">
        {/* Collaborators List */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Active Collaborators ({collaborators.length})</h4>
          <div className="space-y-2">
            {collaborators.map((collaborator) => (
              <div key={collaborator.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                <div className="relative">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs text-white" style={{ backgroundColor: collaborator.color }}>
                      {collaborator.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {collaborator.isActive && (
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{collaborator.name}</span>
                    {collaborator.id === currentUserId && (
                      <Badge variant="secondary" className="text-xs">
                        You
                      </Badge>
                    )}
                  </div>
                  {collaborator.cursor && (
                    <div className="text-xs text-muted-foreground">
                      Line {collaborator.cursor.line}, Col {collaborator.cursor.column}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Voice/Video Controls + Preview */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Button
              variant={micEnabled ? "outline" : "destructive"}
              size="sm"
              onClick={() => toggleMic(!micEnabled)}
              aria-pressed={micEnabled}
              aria-label={micEnabled ? "Mute microphone" : "Unmute microphone"}
              title={micEnabled ? "Mute microphone" : "Unmute microphone"}
            >
              {micEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            </Button>
            <Button
              variant={cameraEnabled ? "outline" : "destructive"}
              size="sm"
              onClick={() => toggleCamera(!cameraEnabled)}
              aria-pressed={cameraEnabled}
              aria-label={cameraEnabled ? "Turn camera off" : "Turn camera on"}
              title={cameraEnabled ? "Turn camera off" : "Turn camera on"}
            >
              {cameraEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
            </Button>
          </div>
          {/* Local preview (camera only) */}
          <div className="rounded-md overflow-hidden bg-muted">
            <video
              ref={videoRef}
              className="w-full h-36 object-cover"
              muted
              playsInline
              autoPlay
              aria-label="Local camera preview"
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <Separator />

        {/* Chat */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center gap-2 mb-3">
            <MessageCircle className="h-4 w-4" />
            <h4 className="text-sm font-medium">Chat</h4>
          </div>

          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-3">
              {chatMessages.map((msg) => (
                <div key={msg.id} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">{msg.userName}</span>
                    <span className="text-xs text-muted-foreground">
                      {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <div className="text-sm bg-muted p-2 rounded-lg">{msg.message}</div>
                </div>
              ))}
              {chatMessages.length === 0 && (
                <div className="text-center text-muted-foreground text-sm py-4">
                  No messages yet. Start the conversation!
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="flex gap-2 mt-3">
            <Input
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
            />
            <Button size="sm" onClick={handleSendMessage} disabled={!message.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
