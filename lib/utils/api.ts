export async function handleApiError(error: any): Promise<never> {
  console.error("API Error:", error)
  throw new Error(error.message || "An error occurred")
}
