"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { LiveCursors } from "@/components/collaboration/live-cursors"
import { useCodeExecution } from "@/hooks/use-code-execution"
import { Play, RotateCcw, Save, Users, Maximize2, Minimize2, AlertTriangle, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Participant } from "@/lib/collaboration"

interface CodeEditorProps {
  initialCode: Record<string, string>
  onCodeChange?: (language: string, code: string) => void
  onExecutionResult?: (result: any) => void
  onCursorChange?: (line: number, column: number) => void
  isCollaborative?: boolean
  collaborators?: Participant[]
  testCases?: Array<{
    id: string
    input: string
    expectedOutput: string
  }>
}

const LANGUAGE_CONFIG = {
  javascript: {
    name: "JavaScript",
    extension: "js",
    keywords: ["function", "const", "let", "var", "if", "else", "for", "while", "return", "class", "import", "export"],
    comment: "//",
  },
  python: {
    name: "Python",
    extension: "py",
    keywords: ["def", "class", "if", "else", "elif", "for", "while", "return", "import", "from", "as", "try", "except"],
    comment: "#",
  },
  java: {
    name: "Java",
    extension: "java",
    keywords: ["public", "private", "class", "interface", "if", "else", "for", "while", "return", "import", "package"],
    comment: "//",
  },
  cpp: {
    name: "C++",
    extension: "cpp",
    keywords: ["#include", "using", "namespace", "int", "void", "if", "else", "for", "while", "return", "class"],
    comment: "//",
  },
}

export function CodeEditor({
  initialCode,
  onCodeChange,
  onExecutionResult,
  onCursorChange,
  isCollaborative = false,
  collaborators = [],
  testCases = [],
}: CodeEditorProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<string>("javascript")
  const [code, setCode] = useState<Record<string, string>>(initialCode)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fontSize, setFontSize] = useState(14)
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { executeCode, validateCode, isExecuting } = useCodeExecution()

  useEffect(() => {
    setCode(initialCode)
  }, [initialCode])

  useEffect(() => {
    const currentCode = code[selectedLanguage] || ""
    if (currentCode.trim()) {
      const debounceTimer = setTimeout(async () => {
        const validation = await validateCode(selectedLanguage, currentCode)
        setValidationErrors(validation.errors || [])
      }, 1000)

      return () => clearTimeout(debounceTimer)
    } else {
      setValidationErrors([])
    }
  }, [code, selectedLanguage, validateCode])

  const handleCursorChange = () => {
    if (textareaRef.current && onCursorChange) {
      const textarea = textareaRef.current
      const cursorPosition = textarea.selectionStart
      const textBeforeCursor = textarea.value.substring(0, cursorPosition)
      const lines = textBeforeCursor.split("\n")
      const line = lines.length - 1
      const column = lines[lines.length - 1].length

      onCursorChange(line, column)
    }
  }

  const handleCodeChange = (value: string) => {
    const newCode = { ...code, [selectedLanguage]: value }
    setCode(newCode)
    onCodeChange?.(selectedLanguage, value)
  }

  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language)
  }

  const handleRunCode = async () => {
    const currentCode = code[selectedLanguage] || ""

    const result = await executeCode({
      language: selectedLanguage,
      code: currentCode,
      testCases: testCases.length > 0 ? testCases : undefined,
      timeLimit: 2000,
      memoryLimit: 128,
    })

    onExecutionResult?.(result)
  }

  const handleSubmitCode = async () => {
    const currentCode = code[selectedLanguage] || ""

    const result = await executeCode({
      language: selectedLanguage,
      code: currentCode,
      testCases,
      timeLimit: 5000,
      memoryLimit: 256,
    })

    onExecutionResult?.(result)
  }

  const handleReset = () => {
    const resetCode = { ...code, [selectedLanguage]: initialCode[selectedLanguage] || "" }
    setCode(resetCode)
    onCodeChange?.(selectedLanguage, initialCode[selectedLanguage] || "")
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  const insertTab = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault()
      const textarea = e.currentTarget
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const value = textarea.value
      const newValue = value.substring(0, start) + "    " + value.substring(end)

      handleCodeChange(newValue)

      // Set cursor position after the tab
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 4
        handleCursorChange()
      }, 0)
    }
  }

  const currentLanguageConfig = LANGUAGE_CONFIG[selectedLanguage as keyof typeof LANGUAGE_CONFIG]

  return (
    <Card className={cn("relative", isFullscreen && "fixed inset-4 z-50 h-[calc(100vh-2rem)]")}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            Code Editor
            {isCollaborative && (
              <Badge variant="secondary" className="text-xs">
                <Users className="h-3 w-3 mr-1" />
                Collaborative
              </Badge>
            )}
            {validationErrors.length === 0 && code[selectedLanguage]?.trim() && (
              <Badge variant="outline" className="text-xs text-green-600">
                <CheckCircle className="h-3 w-3 mr-1" />
                Valid
              </Badge>
            )}
            {validationErrors.length > 0 && (
              <Badge variant="outline" className="text-xs text-red-600">
                <AlertTriangle className="h-3 w-3 mr-1" />
                {validationErrors.length} Error{validationErrors.length > 1 ? "s" : ""}
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            {isCollaborative && collaborators.length > 0 && (
              <div className="flex items-center gap-1">
                {collaborators.slice(0, 3).map((collaborator) => (
                  <div
                    key={collaborator.id}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium text-white"
                    style={{ backgroundColor: collaborator.color }}
                    title={collaborator.name}
                  >
                    {collaborator.name.charAt(0).toUpperCase()}
                  </div>
                ))}
                {collaborators.length > 3 && (
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs">
                    +{collaborators.length - 3}
                  </div>
                )}
              </div>
            )}
            <Button variant="ghost" size="sm" onClick={toggleFullscreen}>
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {validationErrors.length > 0 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                {validationErrors.map((error, index) => (
                  <div key={index} className="text-sm">
                    • {error}
                  </div>
                ))}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Editor Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(LANGUAGE_CONFIG).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={fontSize.toString()} onValueChange={(value) => setFontSize(Number.parseInt(value))}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="12">12px</SelectItem>
                <SelectItem value="14">14px</SelectItem>
                <SelectItem value="16">16px</SelectItem>
                <SelectItem value="18">18px</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
            <Button variant="ghost" size="sm" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button variant="ghost" size="sm">
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </div>
        </div>

        {/* Code Editor */}
        <div className="relative">
          <div className="absolute top-2 right-2 text-xs text-muted-foreground bg-background px-2 py-1 rounded border z-10">
            {currentLanguageConfig?.name} • {code[selectedLanguage]?.split("\n").length || 1} lines
          </div>

          {isCollaborative && <LiveCursors collaborators={collaborators} textareaRef={textareaRef} />}

          <textarea
            ref={textareaRef}
            value={code[selectedLanguage] || ""}
            onChange={(e) => handleCodeChange(e.target.value)}
            onKeyDown={insertTab}
            onSelect={handleCursorChange}
            onClick={handleCursorChange}
            onKeyUp={handleCursorChange}
            className={cn(
              "w-full min-h-[400px] p-4 font-mono border rounded-md resize-none",
              "bg-muted/30 focus:bg-background transition-colors",
              "focus:outline-none focus:ring-2 focus:ring-ring",
              isFullscreen && "min-h-[60vh]",
            )}
            style={{ fontSize: `${fontSize}px`, lineHeight: 1.5 }}
            placeholder={`Write your ${currentLanguageConfig?.name} code here...`}
            spellCheck={false}
          />
        </div>

        <Separator />

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleRunCode} disabled={isExecuting || validationErrors.length > 0}>
              {isExecuting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  Running...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Run Code
                </>
              )}
            </Button>
            <Button onClick={handleSubmitCode} disabled={isExecuting || validationErrors.length > 0}>
              {isExecuting ? "Submitting..." : "Submit Solution"}
            </Button>
          </div>

          <div className="text-sm text-muted-foreground">Press Tab for indentation • Ctrl+S to save</div>
        </div>
      </CardContent>
    </Card>
  )
}
