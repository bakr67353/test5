"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Copy, Check } from "lucide-react"

export default function TestAccountPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [testEmail, setTestEmail] = useState("")
  const [testPassword, setTestPassword] = useState("")
  const [copied, setCopied] = useState<string | null>(null)
  const router = useRouter()

  const createTestAccount = async () => {
    setIsLoading(true)
    const email = `test.user.${Date.now()}@example.com`
    const password = "TestPassword123!"

    try {
      const supabase = createClient()

      // Sign up
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            first_name: "Test",
            last_name: "User",
          },
        },
      })

      if (signUpError) throw signUpError

      // Immediately sign in to verify the email
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) throw signInError

      setTestEmail(email)
      setTestPassword(password)
    } catch (error: unknown) {
      console.error("[v0] Test account creation failed:", error)
      alert(`Failed to create test account: ${error instanceof Error ? error.message : "Unknown error"}`)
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
            <p className="text-sm text-muted-foreground mt-2">Quick Test Account</p>
          </div>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">Create Test Account</CardTitle>
              <CardDescription>Generate a test account instantly</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                {testEmail ? (
                  <>
                    <div className="p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                      <p className="text-sm font-medium text-green-800 dark:text-green-200">Account Created!</p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <Label className="text-xs text-muted-foreground">Email</Label>
                        <div className="flex gap-2 mt-1">
                          <Input value={testEmail} readOnly className="text-sm" />
                          <Button size="sm" variant="outline" onClick={() => copyToClipboard(testEmail, "email")}>
                            {copied === "email" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>

                      <div>
                        <Label className="text-xs text-muted-foreground">Password</Label>
                        <div className="flex gap-2 mt-1">
                          <Input value={testPassword} readOnly type="password" className="text-sm" />
                          <Button size="sm" variant="outline" onClick={() => copyToClipboard(testPassword, "password")}>
                            {copied === "password" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                    </div>

                    <Button asChild className="w-full">
                      <Link href="/auth/login">Go to Login</Link>
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => {
                        setTestEmail("")
                        setTestPassword("")
                      }}
                    >
                      Create Another
                    </Button>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-muted-foreground">
                      Click the button below to instantly create a verified test account with random credentials.
                    </p>
                    <Button onClick={createTestAccount} disabled={isLoading} className="w-full">
                      {isLoading ? "Creating..." : "Create Test Account"}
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
