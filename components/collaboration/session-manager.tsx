"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Users, Plus, Link, Copy, Check } from "lucide-react"

interface SessionManagerProps {
  onStartSession: () => void
  onJoinSession: (sessionId: string) => void
  onInviteUser: () => Promise<{ success: boolean; link: string | null }>
  isConnected: boolean
  isLoading: boolean
  sessionId?: string
  collaboratorCount: number
}

export function SessionManager({
  onStartSession,
  onJoinSession,
  onInviteUser,
  isConnected,
  isLoading,
  sessionId,
  collaboratorCount,
}: SessionManagerProps) {
  const [joinSessionId, setJoinSessionId] = useState("")
  const [inviteLink, setInviteLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [showJoinDialog, setShowJoinDialog] = useState(false)
  const [showInviteDialog, setShowInviteDialog] = useState(false)

  const handleJoinSession = () => {
    if (joinSessionId.trim()) {
      onJoinSession(joinSessionId.trim())
      setJoinSessionId("")
      setShowJoinDialog(false)
    }
  }

  const handleInviteUser = async () => {
    const result = await onInviteUser()
    if (result.success && result.link) {
      setInviteLink(result.link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } else if (result.link) {
      setInviteLink(result.link)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy to clipboard:", error)
    }
  }

  if (isConnected && sessionId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-accent" />
              Active Session
            </div>
            <Badge variant="secondary">
              {collaboratorCount + 1} participant{collaboratorCount !== 0 ? "s" : ""}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
            <div className="flex-1">
              <div className="text-sm font-medium">Session ID</div>
              <div className="text-xs text-muted-foreground font-mono">{sessionId}</div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => copyToClipboard(sessionId)}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>

          <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
            <DialogTrigger asChild>
              <Button className="w-full" onClick={handleInviteUser}>
                <Link className="h-4 w-4 mr-2" />
                Invite Collaborators
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite Collaborators</DialogTitle>
                <DialogDescription>
                  Share this link with others to invite them to your coding session.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {inviteLink && (
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <div className="flex-1 text-sm font-mono break-all">{inviteLink}</div>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(inviteLink)}>
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                )}
                {copied && (
                  <Alert>
                    <Check className="h-4 w-4" />
                    <AlertDescription>Invite link copied to clipboard!</AlertDescription>
                  </Alert>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Collaboration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">
          Start a new session or join an existing one to collaborate with others.
        </div>

        <Button className="w-full" onClick={onStartSession} disabled={isLoading}>
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
              Starting Session...
            </>
          ) : (
            <>
              <Plus className="h-4 w-4 mr-2" />
              Start New Session
            </>
          )}
        </Button>

        <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full bg-transparent">
              <Link className="h-4 w-4 mr-2" />
              Join Session
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Join Collaboration Session</DialogTitle>
              <DialogDescription>Enter the session ID to join an existing collaboration session.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sessionId">Session ID</Label>
                <Input
                  id="sessionId"
                  placeholder="Enter session ID..."
                  value={joinSessionId}
                  onChange={(e) => setJoinSessionId(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleJoinSession()}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleJoinSession} disabled={!joinSessionId.trim() || isLoading} className="flex-1">
                  {isLoading ? "Joining..." : "Join Session"}
                </Button>
                <Button variant="outline" onClick={() => setShowJoinDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
