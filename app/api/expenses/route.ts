import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()

    const { error } = await supabase.from("expenses").insert({
      user_id: user.id,
      description: body.description,
      amount: Number.parseFloat(body.amount),
      date: body.date,
      category_id: body.category_id || null,
      payment_method: body.payment_method || null,
    })

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[v0] Expenses API error:", error)
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
