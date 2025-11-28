"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { Copy, Check } from "lucide-react"

export default function CreateSpecificAccountPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [email, setEmail] = useState("abobakr1_1@outlook.com")
  const [password, setPassword] = useState("12345678")
  const [created, setCreated] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCreate = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/create-test-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to create account")
      }

      console.log("[v0] Account created:", data)
      setCreated(true)
    } catch (err: unknown) {
      console.error("[v0] Account creation failed:", err)
      setError(err instanceof Error ? err.message : "Unknown error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-background to-secondary/10">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground">Finance Manager</h1>
            <p className="text-sm text-muted-foreground mt-2">Create Specific Test Account</p>
          </div>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">New Account</CardTitle>
              <CardDescription>Create account with specific credentials</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                {created ? (
                  <>
                    <div className="p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                      <p className="text-sm font-medium text-green-800 dark:text-green-200">
                        Account Created Successfully!
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <Label className="text-xs text-muted-foreground">Email</Label>
                        <div className="flex gap-2 mt-1">
                          <Input value={email} readOnly className="text-sm" />
                          <Button size="sm" variant="outline" onClick={() => copyToClipboard(email, "email")}>
                            {copied === "email" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>

                      <div>
                        <Label className="text-xs text-muted-foreground">Password</Label>
                        <div className="flex gap-2 mt-1">
                          <Input value={password} readOnly type="password" className="text-sm" />
                          <Button size="sm" variant="outline" onClick={() => copyToClipboard(password, "password")}>
                            {copied === "password" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                    </div>

                    <Button asChild className="w-full">
                      <Link href="/auth/login">Go to Login</Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                      <div>
                        <Label htmlFor="password">Password</Label>
                        <Input
                          id="password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    {error && <p className="text-sm text-destructive">{error}</p>}

                    <Button onClick={handleCreate} disabled={isLoading} className="w-full">
                      {isLoading ? "Creating..." : "Create Account"}
                    </Button>
                  </>
                )}

                <div className="text-center">
                  <Link href="/auth/login" className="text-xs text-primary hover:underline">
                    Back to Login
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
