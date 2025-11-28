import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { CheckCircle, AlertCircle } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 md:p-10 bg-gradient-to-br from-background to-secondary/10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <Card className="border-0 shadow-lg">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
              <CardTitle className="text-2xl">Account Created</CardTitle>
              <CardDescription>Check your email to verify your account</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                <div className="p-3 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg flex gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    Check your spam folder if you don&apos;t see the confirmation email.
                  </p>
                </div>

                <p className="text-sm text-muted-foreground">
                  We&apos;ve sent a confirmation link to your email address. Click the link to activate your account and
                  start managing your finances.
                </p>

                <div className="border-t pt-4">
                  <p className="text-xs text-muted-foreground mb-3 font-medium">Testing? Use the option below:</p>
                  <Button asChild className="w-full" variant="secondary">
                    <Link href="/auth/verify-email">Verify Email Now (Dev)</Link>
                  </Button>
                </div>

                <div className="flex gap-3">
                  <Button asChild variant="outline" className="flex-1 bg-transparent">
                    <Link href="/auth/login">Back to Login</Link>
                  </Button>
                  <Button asChild className="flex-1">
                    <Link href="/">Home</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
