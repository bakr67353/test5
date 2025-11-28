"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface Profile {
  id: string
  company_name: string | null
  email: string
  phone: string | null
}

interface InvoiceItem {
  description: string
  quantity: string
  unitPrice: string
}

export function InvoiceForm({ profile }: { profile: Profile | null }) {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([{ description: "", quantity: "1", unitPrice: "" }])
  const [formData, setFormData] = useState({
    clientName: "",
    clientEmail: "",
    clientPhone: "",
    clientAddress: "",
    description: "",
    taxRate: "0",
    notes: "",
  })

  const calculateTotal = () => {
    const subtotal = invoiceItems.reduce((sum, item) => {
      const qty = Number.parseFloat(item.quantity) || 0
      const price = Number.parseFloat(item.unitPrice) || 0
      return sum + qty * price
    }, 0)
    const tax = subtotal * (Number.parseFloat(formData.taxRate) / 100)
    return { subtotal, tax, total: subtotal + tax }
  }

  const totals = calculateTotal()

  const handleAddItem = () => {
    setInvoiceItems([...invoiceItems, { description: "", quantity: "1", unitPrice: "" }])
  }

  const handleRemoveItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index))
  }

  const handleItemChange = (index: number, field: string, value: string) => {
    const newItems = [...invoiceItems]
    newItems[index] = { ...newItems[index], [field]: value }
    setInvoiceItems(newItems)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()

      // Generate invoice number
      const invoiceNumber = `INV-${Date.now()}`

      const { data: invoiceData, error: invoiceError } = await supabase
        .from("invoices")
        .insert({
          invoice_number: invoiceNumber,
          client_name: formData.clientName,
          client_email: formData.clientEmail || null,
          client_phone: formData.clientPhone || null,
          client_address: formData.clientAddress || null,
          description: formData.description || null,
          amount: totals.subtotal,
          tax_rate: Number.parseFloat(formData.taxRate),
          tax_amount: totals.tax,
          total_amount: totals.total,
          status: "draft",
          issue_date: new Date().toISOString().split("T")[0],
          due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        })
        .select()
        .single()

      if (invoiceError) throw invoiceError

      // Add invoice items
      const itemsToInsert = invoiceItems
        .filter((item) => item.description && item.unitPrice)
        .map((item) => ({
          invoice_id: invoiceData.id,
          description: item.description,
          quantity: Number.parseFloat(item.quantity),
          unit_price: Number.parseFloat(item.unitPrice),
          amount: Number.parseFloat(item.quantity) * Number.parseFloat(item.unitPrice),
        }))

      if (itemsToInsert.length > 0) {
        const { error: itemsError } = await supabase.from("invoice_items").insert(itemsToInsert)

        if (itemsError) throw itemsError
      }

      toast({
        title: "Success",
        description: "Invoice created successfully",
      })

      router.push(`/dashboard/invoices/${invoiceData.id}`)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Client Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Client Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="clientName">Client Name *</Label>
            <Input
              id="clientName"
              placeholder="Client name"
              value={formData.clientName}
              onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
              required
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="clientEmail">Email</Label>
            <Input
              id="clientEmail"
              type="email"
              placeholder="client@example.com"
              value={formData.clientEmail}
              onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="clientPhone">Phone</Label>
            <Input
              id="clientPhone"
              placeholder="+1 (555) 000-0000"
              value={formData.clientPhone}
              onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="clientAddress">Address</Label>
            <Input
              id="clientAddress"
              placeholder="123 Main St, City, State"
              value={formData.clientAddress}
              onChange={(e) => setFormData({ ...formData, clientAddress: e.target.value })}
              disabled={isLoading}
            />
          </div>
        </div>
      </div>

      {/* Invoice Items */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Invoice Items</h3>
        <div className="space-y-3">
          {invoiceItems.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-2">
              <Input
                placeholder="Description"
                value={item.description}
                onChange={(e) => handleItemChange(index, "description", e.target.value)}
                className="col-span-5"
                disabled={isLoading}
              />
              <Input
                type="number"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                className="col-span-2"
                disabled={isLoading}
              />
              <Input
                type="number"
                placeholder="Price"
                step="0.01"
                value={item.unitPrice}
                onChange={(e) => handleItemChange(index, "unitPrice", e.target.value)}
                className="col-span-3"
                disabled={isLoading}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleRemoveItem(index)}
                disabled={invoiceItems.length === 1 || isLoading}
                className="col-span-2"
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" onClick={handleAddItem} disabled={isLoading}>
          Add Item
        </Button>
      </div>

      {/* Tax & Notes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="taxRate">Tax Rate (%)</Label>
          <Input
            id="taxRate"
            type="number"
            placeholder="0"
            step="0.01"
            value={formData.taxRate}
            onChange={(e) => setFormData({ ...formData, taxRate: e.target.value })}
            disabled={isLoading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description (Optional)</Label>
          <Input
            id="description"
            placeholder="What is this invoice for?"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (Optional)</Label>
        <Textarea
          id="notes"
          placeholder="Payment terms, thank you message, etc."
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          disabled={isLoading}
          rows={3}
        />
      </div>

      {/* Totals Summary */}
      <div className="bg-muted/50 p-4 rounded-lg space-y-2">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span className="font-semibold">${totals.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Tax ({formData.taxRate}%):</span>
          <span className="font-semibold">${totals.tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-lg border-t pt-2">
          <span>Total:</span>
          <span className="font-bold">${totals.total.toFixed(2)}</span>
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Creating..." : "Create Invoice"}
      </Button>
    </form>
  )
}
