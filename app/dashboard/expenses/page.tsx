import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ExpenseForm } from "@/components/dashboard/expense-form"
import { ExpenseTable } from "@/components/dashboard/expense-table"

export default async function ExpensesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: expenses } = await supabase
    .from("expenses")
    .select("*, categories:category_id(name, color, icon)")
    .eq("user_id", user.id)
    .order("date", { ascending: false })

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", user.id)
    .eq("type", "expense")

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Expenses</h1>
        <p className="text-muted-foreground mt-1">Track all your spending</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <Card className="border-0 shadow-md lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Add Expense</CardTitle>
          </CardHeader>
          <CardContent>
            <ExpenseForm categories={categories || []} />
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="border-0 shadow-md lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Expense History</CardTitle>
            <CardDescription>All your expense entries</CardDescription>
          </CardHeader>
          <CardContent>
            <ExpenseTable data={expenses || []} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
