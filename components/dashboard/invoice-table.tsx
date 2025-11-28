"use client"

import { formatCurrency, formatDate } from "@/lib/utils/dates"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, Trash2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface InvoiceItem {
  id: string
  invoice_number: string
  client_name: string
  total_amount: number
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled"
  created_at: string
  due_date: string
}

const statusColors = {
  draft: "secondary",
  sent: "outline",
  paid: "default",
  overdue: "destructive",
  cancelled: "secondary",
}

export function InvoiceTable({ data }: { data: InvoiceItem[] }) {
  const router = useRouter()
  const { toast } = useToast()

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("invoices").delete().eq("id", id)

      if (error) throw error

      toast({
        title: "Success",
        description: "Invoice deleted successfully",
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
        <p className="text-muted-foreground">No invoices yet</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4 font-semibold">Invoice</th>
            <th className="text-left py-3 px-4 font-semibold">Client</th>
            <th className="text-left py-3 px-4 font-semibold">Amount</th>
            <th className="text-left py-3 px-4 font-semibold">Status</th>
            <th className="text-left py-3 px-4 font-semibold">Due Date</th>
            <th className="text-right py-3 px-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="border-b hover:bg-muted/50">
              <td className="py-3 px-4 font-medium">{item.invoice_number}</td>
              <td className="py-3 px-4">{item.client_name}</td>
              <td className="py-3 px-4 font-semibold">{formatCurrency(item.total_amount)}</td>
              <td className="py-3 px-4">
                <Badge variant={statusColors[item.status] as any}>{item.status}</Badge>
              </td>
              <td className="py-3 px-4 text-muted-foreground">{formatDate(item.due_date)}</td>
              <td className="py-3 px-4 text-right flex gap-2 justify-end">
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/dashboard/invoices/${item.id}`}>
                    <Eye className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}>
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
