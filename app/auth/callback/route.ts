import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") || "/dashboard"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      console.log("[v0] Email verified successfully, redirecting to dashboard")
      // Redirect to dashboard on successful confirmation
      return NextResponse.redirect(new URL(next, request.url))
    } else {
      console.log("[v0] Email verification failed:", error.message)
    }
  }

  // Redirect to login with error message
  return NextResponse.redirect(new URL("/auth/login?error=Email verification failed. Please try again.", request.url))
}
