"use client"

import type React from "react"
import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { Checkbox } from "@/components/ui/checkbox"

interface Category {
  id: string
  name: string
  color: string
}

export function IncomeForm({ categories }: { categories: Category[] }) {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [isRecurring, setIsRecurring] = useState(false)
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    categoryId: categories[0]?.id || "",
    source: "",
    frequency: "monthly" as "daily" | "weekly" | "monthly" | "quarterly" | "yearly",
    endDate: "",
  })

  const handleChange = useCallback((field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (!formData.amount || Number.parseFloat(formData.amount) <= 0) {
        toast({
          title: "Error",
          description: "Please enter a valid amount",
          variant: "destructive",
        })
        setIsLoading(false)
        return
      }

      const endpoint = isRecurring ? "/api/recurring" : "/api/income"

      const payload = isRecurring
        ? {
            type: "income",
            description: formData.description,
            amount: formData.amount,
            frequency: formData.frequency,
            start_date: formData.date,
            end_date: formData.endDate || null,
            category_id: formData.categoryId || null,
          }
        : {
            description: formData.description,
            amount: formData.amount,
            date: formData.date,
            category_id: formData.categoryId || null,
            source: formData.source || null,
          }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to add income")
      }

      toast({
        title: "Success",
        description: isRecurring ? `Recurring income set up for ${formData.frequency}` : "Income added successfully",
      })

      setFormData({
        description: "",
        amount: "",
        date: new Date().toISOString().split("T")[0],
        categoryId: categories[0]?.id || "",
        source: "",
        frequency: "monthly",
        endDate: "",
      })
      setIsRecurring(false)

      router.refresh()
    } catch (error: any) {
      console.error("[v0] Submit error:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to add income",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          placeholder="e.g., Monthly salary"
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount">Amount</Label>
        <Input
          id="amount"
          type="number"
          placeholder="0.00"
          step="0.01"
          value={formData.amount}
          onChange={(e) => handleChange("amount", e.target.value)}
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          value={formData.date}
          onChange={(e) => handleChange("date", e.target.value)}
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select
          value={formData.categoryId}
          onValueChange={(value) => handleChange("categoryId", value)}
          disabled={isLoading}
        >
          <SelectTrigger id="category">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="source">Source (Optional)</Label>
        <Input
          id="source"
          placeholder="e.g., Acme Corp"
          value={formData.source}
          onChange={(e) => handleChange("source", e.target.value)}
          disabled={isLoading || isRecurring}
        />
      </div>

      <div className="space-y-3 pt-2 border-t">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="recurring"
            checked={isRecurring}
            onCheckedChange={(checked: any) => setIsRecurring(checked)}
            disabled={isLoading}
          />
          <Label htmlFor="recurring" className="font-normal cursor-pointer">
            Make this recurring (automatic every month)?
          </Label>
        </div>

        {isRecurring && (
          <div className="space-y-3 bg-muted p-3 rounded-md">
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency</Label>
              <Select
                value={formData.frequency}
                onValueChange={(value: any) => handleChange("frequency", value)}
                disabled={isLoading}
              >
                <SelectTrigger id="frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date (Optional)</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => handleChange("endDate", e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Adding..." : isRecurring ? "Set Up Recurring Income" : "Add Income"}
      </Button>
    </form>
  )
}
