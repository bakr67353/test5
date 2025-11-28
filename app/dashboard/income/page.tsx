import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { IncomeForm } from "@/components/dashboard/income-form"
import { IncomeTable } from "@/components/dashboard/income-table"

export default async function IncomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: income } = await supabase
    .from("income")
    .select("*, categories:category_id(name, color, icon)")
    .eq("user_id", user.id)
    .order("date", { ascending: false })

  const { data: categories } = await supabase.from("categories").select("*").eq("user_id", user.id).eq("type", "income")

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Income</h1>
        <p className="text-muted-foreground mt-1">Track all your income sources</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <Card className="border-0 shadow-md lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Add Income</CardTitle>
          </CardHeader>
          <CardContent>
            <IncomeForm categories={categories || []} />
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="border-0 shadow-md lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Income History</CardTitle>
            <CardDescription>All your income entries</CardDescription>
          </CardHeader>
          <CardContent>
            <IncomeTable data={income || []} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
