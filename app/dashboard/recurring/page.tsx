import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RecurringForm } from "@/components/dashboard/recurring-form"
import { RecurringTable } from "@/components/dashboard/recurring-table"

export default async function RecurringPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: recurring } = await supabase
    .from("recurring_transactions")
    .select("*, categories:category_id(name, color)")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .order("next_due_date", { ascending: true })

  const { data: incomeCategories } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", user.id)
    .eq("type", "income")

  const { data: expenseCategories } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", user.id)
    .eq("type", "expense")

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Recurring Transactions</h1>
        <p className="text-muted-foreground mt-1">Manage your recurring income and expenses</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <Card className="border-0 shadow-md lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Add Recurring</CardTitle>
          </CardHeader>
          <CardContent>
            <RecurringForm incomeCategories={incomeCategories || []} expenseCategories={expenseCategories || []} />
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="border-0 shadow-md lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Active Recurring</CardTitle>
            <CardDescription>All your recurring transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <RecurringTable data={recurring || []} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
