import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate } from "@/lib/utils/dates"
import Link from "next/link"
import { ArrowLeft, Download, Send } from "lucide-react"

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: invoice } = await supabase.from("invoices").select("*").eq("id", id).single()

  if (!invoice) {
    notFound()
  }

  const { data: items } = await supabase.from("invoice_items").select("*").eq("invoice_id", id)

  const statusColors = {
    draft: "secondary",
    sent: "outline",
    paid: "default",
    overdue: "destructive",
    cancelled: "secondary",
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost">
            <Link href="/dashboard/invoices">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{invoice.invoice_number}</h1>
            <Badge variant={statusColors[invoice.status] as any} className="mt-2">
              {invoice.status}
            </Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" />
            Export PDF
          </Button>
          <Button size="sm">
            <Send className="h-4 w-4" />
            Send Invoice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice Details */}
        <Card className="border-0 shadow-md lg:col-span-2">
          <CardHeader>
            <CardTitle>Invoice Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* From/To */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground mb-2">FROM</h3>
                <div className="space-y-1 text-sm">
                  <p className="font-medium">{invoice.description || "Your Company"}</p>
                  <p className="text-muted-foreground">{invoice.description}</p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground mb-2">TO</h3>
                <div className="space-y-1 text-sm">
                  <p className="font-medium">{invoice.client_name}</p>
                  {invoice.client_email && <p className="text-muted-foreground">{invoice.client_email}</p>}
                  {invoice.client_phone && <p className="text-muted-foreground">{invoice.client_phone}</p>}
                  {invoice.client_address && <p className="text-muted-foreground">{invoice.client_address}</p>}
                </div>
              </div>
            </div>

            {/* Dates */}
            <div className="border-t pt-6">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">ISSUE DATE</p>
                  <p className="text-sm font-medium">{formatDate(invoice.issue_date)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-semibold">DUE DATE</p>
                  <p className="text-sm font-medium">{formatDate(invoice.due_date)}</p>
                </div>
                {invoice.payment_date && (
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold">PAID DATE</p>
                    <p className="text-sm font-medium">{formatDate(invoice.payment_date)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Items Table */}
            <div className="border-t pt-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 font-semibold">Description</th>
                    <th className="text-right py-2 font-semibold">Qty</th>
                    <th className="text-right py-2 font-semibold">Unit Price</th>
                    <th className="text-right py-2 font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {items?.map((item: any) => (
                    <tr key={item.id} className="border-b">
                      <td className="py-3">{item.description}</td>
                      <td className="py-3 text-right">{item.quantity}</td>
                      <td className="py-3 text-right">{formatCurrency(item.unit_price)}</td>
                      <td className="py-3 text-right font-medium">{formatCurrency(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <div className="border-t pt-6">
                <p className="text-xs text-muted-foreground font-semibold mb-2">NOTES</p>
                <p className="text-sm">{invoice.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary Card */}
        <Card className="border-0 shadow-md h-fit">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(invoice.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax ({invoice.tax_rate}%)</span>
              <span>{formatCurrency(invoice.tax_amount)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-3">
              <span>Total</span>
              <span className="text-primary">{formatCurrency(invoice.total_amount)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
