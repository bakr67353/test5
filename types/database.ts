export interface Profile {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  company_name: string | null
  phone: string | null
  language: string
  timezone: string
  currency: string
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  user_id: string
  name: string
  type: "income" | "expense"
  color: string
  icon: string | null
  created_at: string
}

export interface Income {
  id: string
  user_id: string
  category_id: string | null
  description: string
  amount: number
  date: string
  source: string | null
  notes: string | null
  is_recurring: boolean
  recurring_id: string | null
  created_at: string
  updated_at: string
}

export interface Expense {
  id: string
  user_id: string
  category_id: string | null
  description: string
  amount: number
  date: string
  payment_method: string | null
  notes: string | null
  receipt_url: string | null
  is_recurring: boolean
  recurring_id: string | null
  created_at: string
  updated_at: string
}

export interface RecurringTransaction {
  id: string
  user_id: string
  type: "income" | "expense"
  category_id: string | null
  description: string
  amount: number
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "yearly"
  start_date: string
  end_date: string | null
  next_due_date: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: string
  user_id: string
  invoice_number: string
  client_name: string
  client_email: string | null
  client_phone: string | null
  client_address: string | null
  description: string | null
  amount: number
  tax_rate: number
  tax_amount: number
  total_amount: number
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled"
  issue_date: string
  due_date: string
  payment_date: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface InvoiceItem {
  id: string
  invoice_id: string
  description: string
  quantity: number
  unit_price: number
  amount: number
}
