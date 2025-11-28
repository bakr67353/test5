import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
    }

    const supabase = await createClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Use regular sign-up instead of admin client
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (signUpError) {
      console.error("[v0] Failed to create user:", signUpError)
      return NextResponse.json({ error: signUpError.message }, { status: 400 })
    }

    // Auto-confirm the user in the database
    const { error: updateError } = await supabase.auth.admin.updateUserById(signUpData.user?.id || "", {
      email_confirm: true,
    })

    if (updateError && updateError.message !== "not_admin") {
      console.error("[v0] Failed to confirm email:", updateError)
    }

    console.log("[v0] User created successfully:", email)
    return NextResponse.json({ success: true, user: signUpData.user }, { status: 201 })
  } catch (error) {
    console.error("[v0] Error in create-test-user:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 },
    )
  }
}
