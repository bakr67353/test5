"use client"

import { formatCurrency, formatDate } from "@/lib/utils/dates"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface RecurringItem {
  id: string
  description: string
  amount: number
  type: "income" | "expense"
  frequency: string
  next_due_date: string
  categories?: { name: string; color: string } | null
}

export function RecurringTable({ data }: { data: RecurringItem[] }) {
  const router = useRouter()
  const { toast } = useToast()

  const handleDeactivate = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("recurring_transactions").update({ is_active: false }).eq("id", id)

      if (error) throw error

      toast({
        title: "Success",
        description: "Recurring transaction deactivated",
      })

      router.refresh()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No recurring transactions yet</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4 font-semibold">Description</th>
            <th className="text-left py-3 px-4 font-semibold">Amount</th>
            <th className="text-left py-3 px-4 font-semibold">Frequency</th>
            <th className="text-left py-3 px-4 font-semibold">Next Due</th>
            <th className="text-left py-3 px-4 font-semibold">Category</th>
            <th className="text-right py-3 px-4 font-semibold">Action</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="border-b hover:bg-muted/50">
              <td className="py-3 px-4">{item.description}</td>
              <td className={`py-3 px-4 font-semibold ${item.type === "income" ? "text-green-600" : "text-red-600"}`}>
                {item.type === "income" ? "+" : "-"}
                {formatCurrency(item.amount)}
              </td>
              <td className="py-3 px-4 capitalize">{item.frequency}</td>
              <td className="py-3 px-4 text-muted-foreground">{formatDate(item.next_due_date)}</td>
              <td className="py-3 px-4">{item.categories?.name || "N/A"}</td>
              <td className="py-3 px-4 text-right">
                <Button variant="ghost" size="sm" onClick={() => handleDeactivate(item.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
