import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { formatCurrency } from "@/lib/utils/dates"

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"]

export default async function ReportsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch profile for currency
  const { data: profile } = await supabase.from("profiles").select("currency").eq("id", user.id).single()

  // Fetch all data
  const { data: incomeData } = await supabase.from("income").select("amount, date, category_id").eq("user_id", user.id)

  const { data: expensesData } = await supabase
    .from("expenses")
    .select("amount, date, category_id")
    .eq("user_id", user.id)

  const { data: categories } = await supabase.from("categories").select("*").eq("user_id", user.id)

  // Calculate category breakdown
  const expensesByCategory: { [key: string]: number } = {}
  const incomeByCategory: { [key: string]: number } = {}

  expensesData?.forEach((item: any) => {
    const category = categories?.find((c) => c.id === item.category_id)?.name || "Other"
    expensesByCategory[category] = (expensesByCategory[category] || 0) + Number.parseFloat(item.amount)
  })

  incomeData?.forEach((item: any) => {
    const category = categories?.find((c) => c.id === item.category_id)?.name || "Other"
    incomeByCategory[category] = (incomeByCategory[category] || 0) + Number.parseFloat(item.amount)
  })

  const expenseCategoryData = Object.entries(expensesByCategory).map(([name, value]) => ({
    name,
    value,
  }))

  const incomeCategoryData = Object.entries(incomeByCategory).map(([name, value]) => ({
    name,
    value,
  }))

  // Calculate monthly totals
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

  const monthlyChartData = Object.entries(monthlyData)
    .sort()
    .slice(-12)
    .map(([month, data]) => ({
      month: new Date(`${month}-01`).toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
      income: data.income,
      expenses: data.expenses,
    }))

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Reports</h1>
        <p className="text-muted-foreground mt-1">Detailed financial analysis and insights</p>
      </div>

      {/* 12-Month Trend */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle>12-Month Trend</CardTitle>
          <CardDescription>Income vs Expenses over the last year</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={monthlyChartData}>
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
              <Bar dataKey="income" fill="#10B981" name="Income" />
              <Bar dataKey="expenses" fill="#EF4444" name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Categories */}
        {expenseCategoryData.length > 0 && (
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Expense Breakdown</CardTitle>
              <CardDescription>Spending by category</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={expenseCategoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {expenseCategoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Income Categories */}
        {incomeCategoryData.length > 0 && (
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Income Breakdown</CardTitle>
              <CardDescription>Earnings by category</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={incomeCategoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${formatCurrency(value)}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {incomeCategoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
