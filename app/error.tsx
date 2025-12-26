"use client"

import { useEffect } from "react"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.log("[v0] route error:", error?.message, error?.stack)
  }, [error])

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-muted-foreground">We couldn&apos;t load this page. You can try again or go back.</p>
      <div className="flex items-center gap-3">
        <button className="inline-flex rounded-md bg-primary px-4 py-2 text-primary-foreground" onClick={() => reset()}>
          Try again
        </button>
        <a className="inline-flex rounded-md border px-4 py-2" href="/">
          Go home
        </a>
      </div>
    </div>
  )
}
