export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString()
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount)
}

export function getNextRecurringDate(
  currentDate: Date,
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "yearly",
): Date {
  const next = new Date(currentDate)
  switch (frequency) {
    case "daily":
      next.setDate(next.getDate() + 1)
      break
    case "weekly":
      next.setDate(next.getDate() + 7)
      break
    case "monthly":
      next.setMonth(next.getMonth() + 1)
      break
    case "quarterly":
      next.setMonth(next.getMonth() + 3)
      break
    case "yearly":
      next.setFullYear(next.getFullYear() + 1)
      break
  }
  return next
}
