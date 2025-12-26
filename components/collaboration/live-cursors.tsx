"use client"

import type React from "react"

import { useEffect, useState } from "react"
import type { Participant } from "@/lib/collaboration"

interface LiveCursorsProps {
  collaborators: Participant[]
  textareaRef: React.RefObject<HTMLTextAreaElement>
}

interface CursorIndicator {
  id: string
  name: string
  color: string
  top: number
  left: number
  visible: boolean
}

export function LiveCursors({ collaborators, textareaRef }: LiveCursorsProps) {
  const [cursors, setCursors] = useState<CursorIndicator[]>([])

  useEffect(() => {
    if (!textareaRef.current) return

    const textarea = textareaRef.current
    const computedStyle = window.getComputedStyle(textarea)
    const fontSize = Number.parseFloat(computedStyle.fontSize)
    const lineHeight = Number.parseFloat(computedStyle.lineHeight) || fontSize * 1.5

    const newCursors: CursorIndicator[] = collaborators
      .filter((collaborator) => collaborator.cursor && collaborator.isActive)
      .map((collaborator) => {
        const cursor = collaborator.cursor!
        const textBeforeCursor =
          textarea.value.split("\n").slice(0, cursor.line).join("\n") +
            (cursor.line > 0 ? "\n" : "") +
            textarea.value.split("\n")[cursor.line]?.substring(0, cursor.column) || ""

        // Create a temporary element to measure text dimensions
        const measurer = document.createElement("div")
        measurer.style.position = "absolute"
        measurer.style.visibility = "hidden"
        measurer.style.whiteSpace = "pre"
        measurer.style.font = computedStyle.font
        measurer.style.fontSize = computedStyle.fontSize
        measurer.style.fontFamily = computedStyle.fontFamily
        measurer.style.lineHeight = computedStyle.lineHeight
        measurer.style.padding = computedStyle.padding
        measurer.style.border = computedStyle.border
        measurer.textContent = textBeforeCursor

        document.body.appendChild(measurer)

        const textRect = measurer.getBoundingClientRect()
        const textareaRect = textarea.getBoundingClientRect()

        document.body.removeChild(measurer)

        // Calculate cursor position relative to textarea
        const lines = textBeforeCursor.split("\n")
        const currentLineText = lines[lines.length - 1] || ""

        // Simple approximation for cursor position
        const charWidth = fontSize * 0.6 // Approximate character width for monospace
        const left = currentLineText.length * charWidth + Number.parseInt(computedStyle.paddingLeft)
        const top = cursor.line * lineHeight + Number.parseInt(computedStyle.paddingTop)

        return {
          id: collaborator.id,
          name: collaborator.name,
          color: collaborator.color,
          left: Math.max(0, left),
          top: Math.max(0, top),
          visible: true,
        }
      })

    setCursors(newCursors)
  }, [collaborators, textareaRef])

  if (!textareaRef.current) return null

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {cursors.map((cursor) => (
        <div
          key={cursor.id}
          className="absolute transition-all duration-150 ease-out"
          style={{
            left: cursor.left,
            top: cursor.top,
            opacity: cursor.visible ? 1 : 0,
          }}
        >
          {/* Cursor line */}
          <div className="w-0.5 h-5 animate-pulse" style={{ backgroundColor: cursor.color }} />

          {/* User label */}
          <div
            className="absolute -top-6 left-0 px-2 py-1 text-xs text-white rounded whitespace-nowrap shadow-lg"
            style={{ backgroundColor: cursor.color }}
          >
            {cursor.name}
          </div>
        </div>
      ))}
    </div>
  )
}
