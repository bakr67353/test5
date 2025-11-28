import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import Link from "next/link"
import { Plus, ArrowUpRight, ArrowDownLeft } from "lucide-react"
import { formatCurrency } from "@/lib/utils/dates"

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"]

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  // Fetch all income
  const { data: incomeData } = await supabase
    .from("income")
    .select("*, category_id, created_at")
    .eq("user_id", user.id)
    .order("date", { ascending: false })

  // Fetch all expenses
  const { data: expensesData } = await supabase
    .from("expenses")
    .select("*, category_id, created_at")
    .eq("user_id", user.id)
    .order("date", { ascending: false })

  const totalIncome = incomeData?.reduce((sum, item) => sum + Number.parseFloat(item.amount as any), 0) || 0
  const totalExpenses = expensesData?.reduce((sum, item) => sum + Number.parseFloat(item.amount as any), 0) || 0
  const balance = totalIncome - totalExpenses

  // Calculate monthly data
  const monthlyData: { [key: string]: { income: number; expenses: number } } = {}

  incomeData?.forEach((item: any) => {
    const date = new Date(item.date)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    if (!monthlyData[monthKey]) monthlyData[monthKey] = { income: 0, expenses: 0 }
    monthlyData[monthKey].income += Number.parseFloat(item.amount)
  })

  expensesData?.forEach((item: any) => {
    const date = new Date(item.date)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    if (!monthlyData[monthKey]) monthlyData[monthKey] = { income: 0, expenses: 0 }
    monthlyData[monthKey].expenses += Number.parseFloat(item.amount)
  })

  const chartData = Object.entries(monthlyData)
    .sort()
    .slice(-6)
    .map(([month, data]) => ({
      month: new Date(`${month}-01`).toLocaleDateString("en-US", { month: "short" }),
      income: data.income,
      expenses: data.expenses,
    }))

  // Recent transactions
  const recentTransactions = [
    ...(incomeData?.slice(0, 3).map((item: any) => ({
      ...item,
      type: "income",
    })) || []),
    ...(expensesData?.slice(0, 2).map((item: any) => ({
      ...item,
      type: "expense",
    })) || []),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome back, {profile?.first_name || "User"}!</h1>
          <p className="text-muted-foreground mt-1">Here&apos;s your financial overview</p>
        </div>
        <div className="flex gap-3">
          <Button asChild>
            <Link href="/dashboard/income">
              <Plus className="h-4 w-4" />
              Add Income
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/expenses">
              <Plus className="h-4 w-4" />
              Add Expense
            </Link>
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-md bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ArrowUpRight className="h-4 w-4 text-green-600" />
              Total Income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {formatCurrency(totalIncome, profile?.currency || "USD")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <ArrowDownLeft className="h-4 w-4 text-red-600" />
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {formatCurrency(totalExpenses, profile?.currency || "USD")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-3xl font-bold ${balance >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCurrency(balance, profile?.currency || "USD")}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Net balance</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expenses Over Time */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Income vs Expenses</CardTitle>
            <CardDescription>Last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                  }}
                  formatter={(value) => formatCurrency(value as number)}
                />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2} name="Income" />
                <Line type="monotone" dataKey="expenses" stroke="#EF4444" strokeWidth={2} name="Expenses" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Your latest activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction: any) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between pb-3 border-b last:border-0 last:pb-0"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-sm text-foreground">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">{new Date(transaction.date).toLocaleDateString()}</p>
                    </div>
                    <div
                      className={`text-sm font-semibold ${transaction.type === "income" ? "text-green-600" : "text-red-600"}`}
                    >
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(Number.parseFloat(transaction.amount as any))}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No transactions yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
