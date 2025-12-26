"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Search, X } from "lucide-react"

interface ProblemFiltersProps {
  categories: string[]
  tags: string[]
  onFiltersChange: (filters: {
    difficulty?: string
    category?: string
    tags?: string[]
    search?: string
  }) => void
}

export function ProblemFilters({ categories, tags, onFiltersChange }: ProblemFiltersProps) {
  const [search, setSearch] = useState("")
  const [difficulty, setDifficulty] = useState<string>("")
  const [category, setCategory] = useState<string>("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  const handleSearchChange = (value: string) => {
    setSearch(value)
    updateFilters({ search: value })
  }

  const handleDifficultyChange = (value: string) => {
    const newDifficulty = value === "all" ? "" : value
    setDifficulty(newDifficulty)
    updateFilters({ difficulty: newDifficulty })
  }

  const handleCategoryChange = (value: string) => {
    const newCategory = value === "all" ? "" : value
    setCategory(newCategory)
    updateFilters({ category: newCategory })
  }

  const handleTagToggle = (tag: string) => {
    const newTags = selectedTags.includes(tag) ? selectedTags.filter((t) => t !== tag) : [...selectedTags, tag]

    setSelectedTags(newTags)
    updateFilters({ tags: newTags })
  }

  const updateFilters = (
    newFilters: Partial<{
      difficulty: string
      category: string
      tags: string[]
      search: string
    }>,
  ) => {
    onFiltersChange({
      difficulty: newFilters.difficulty ?? difficulty,
      category: newFilters.category ?? category,
      tags: newFilters.tags ?? selectedTags,
      search: newFilters.search ?? search,
    })
  }

  const clearAllFilters = () => {
    setSearch("")
    setDifficulty("")
    setCategory("")
    setSelectedTags([])
    onFiltersChange({})
  }

  const hasActiveFilters = search || difficulty || category || selectedTags.length > 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filters</CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearAllFilters}>
              Clear All
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Search Problems</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search by title, description, or tags..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Difficulty */}
        <div className="space-y-2">
          <Label>Difficulty</Label>
          <Select value={difficulty || "all"} onValueChange={handleDifficultyChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Difficulties</SelectItem>
              <SelectItem value="Easy">Easy</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={category || "all"} onValueChange={handleCategoryChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <Label>Tags</Label>
          <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant={selectedTags.includes(tag) ? "default" : "outline"}
                className="cursor-pointer hover:bg-accent"
                onClick={() => handleTagToggle(tag)}
              >
                {tag}
                {selectedTags.includes(tag) && <X className="ml-1 h-3 w-3" />}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
