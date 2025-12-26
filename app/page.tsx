"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Code2, Users, Trophy, Zap } from "lucide-react"
import { ThemeToggle } from "@/components/ui/theme-toggle"

export default function HomePage() {
  const { authState } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (authState.isAuthenticated) {
      router.push("/dashboard")
    }
  }, [authState.isAuthenticated, router])

  if (authState.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
          <div className="flex items-center space-x-2">
            <Code2 className="h-8 w-8 text-accent" />
            <span className="text-2xl font-bold">CodeCollab</span>
          </div>
          <Button onClick={() => router.push("/auth")}>Get Started</Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h1 className="text-5xl font-bold mb-6 text-balance">
            Code Together, <span className="text-accent">Learn Together</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 text-pretty">
            The ultimate collaborative coding platform where developers solve challenges together, share knowledge, and
            grow their skills in real-time.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => router.push("/auth")}>
              Start Coding Now
            </Button>
            <Button size="lg" variant="outline">
              View Problems
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose CodeCollab?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Users className="h-12 w-12 text-accent mb-4" />
                <CardTitle>Real-time Collaboration</CardTitle>
                <CardDescription>
                  Code together with other developers in real-time. Share ideas, debug together, and learn from each
                  other.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Trophy className="h-12 w-12 text-accent mb-4" />
                <CardTitle>Gamified Learning</CardTitle>
                <CardDescription>
                  Earn points, unlock achievements, and climb the leaderboard as you solve coding challenges and help
                  others.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Zap className="h-12 w-12 text-accent mb-4" />
                <CardTitle>AI-Powered Assistance</CardTitle>
                <CardDescription>
                  Get intelligent hints, code suggestions, and explanations powered by advanced AI to accelerate your
                  learning.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-2xl">
          <h2 className="text-3xl font-bold mb-6">Ready to Level Up Your Coding Skills?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of developers who are already collaborating and learning together on CodeCollab.
          </p>
          <Button size="lg" onClick={() => router.push("/auth")}>
            Join the Community
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>&copy; 2024 CodeCollab. Built for developers, by developers.</p>
        </div>
      </footer>
    </div>
  )
}
