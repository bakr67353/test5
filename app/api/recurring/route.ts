import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"
import { getNextRecurringDate } from "@/lib/utils/dates"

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
    const startDate = new Date(body.start_date)
    const nextDueDate = getNextRecurringDate(startDate, body.frequency)

    const { error } = await supabase.from("recurring_transactions").insert({
      user_id: user.id,
      type: body.type,
      description: body.description,
      amount: Number.parseFloat(body.amount),
      frequency: body.frequency,
      start_date: body.start_date,
      end_date: body.end_date || null,
      next_due_date: nextDueDate.toISOString().split("T")[0],
      category_id: body.category_id || null,
      is_active: true,
    })

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("[v0] Recurring API error:", error)
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
