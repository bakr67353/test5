import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ProfileForm } from "@/components/dashboard/profile-form"
import { PreferencesForm } from "@/components/dashboard/preferences-form"

export default async function SettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your profile and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Update your personal details</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm profile={profile} userEmail={user.email || ""} />
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>Customize your app experience</CardDescription>
          </CardHeader>
          <CardContent>
            <PreferencesForm profile={profile} />
          </CardContent>
        </Card>
      </div>

      {/* Account Management */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle>Account Management</CardTitle>
          <CardDescription>Manage your account settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium text-sm mb-2">Email Address</h4>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="text-xs text-muted-foreground mt-1">Contact support to change your email address</p>
          </div>
          <div className="border-t pt-4">
            <h4 className="font-medium text-sm mb-2">Password</h4>
            <p className="text-sm text-muted-foreground">
              Use the password reset feature if you need to change your password
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
