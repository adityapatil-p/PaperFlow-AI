import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { User, Mail, Shield, Key, Save, Loader2, AlertCircle, CheckCircle, LogOut } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { apiUpdateProfile, apiChangePassword } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function LabelWithIcon({ icon: Icon, children, className }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 text-sm font-medium text-foreground", className)}>
      <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      {children}
    </div>
  )
}

export function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [profileName, setProfileName] = useState("")
  const [profileEmail, setProfileEmail] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [profileSaving, setProfileSaving] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [profileSuccess, setProfileSuccess] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  const [unsavedChanges, setUnsavedChanges] = useState(false)

  useEffect(() => {
    if (user) {
      setProfileName(user.name)
      setProfileEmail(user.email)
    }
  }, [user])

  useEffect(() => {
    setUnsavedChanges(profileName !== user?.name || profileEmail !== user?.email)
  }, [profileName, profileEmail, user])

  const handleProfileSave = async () => {
    if (!user) return
    setProfileError(null)
    setProfileSuccess(false)
    setProfileSaving(true)

    try {
      const { user: updatedUser } = await apiUpdateProfile(profileName.trim(), profileEmail.trim())
      setProfileName(updatedUser.name)
      setProfileEmail(updatedUser.email)
      setProfileSuccess(true)
      setUnsavedChanges(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update profile"
      setProfileError(message)
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordSave = async () => {
    setPasswordError(null)
    setPasswordSuccess(false)
    setPasswordSaving(true)

    try {
      await apiChangePassword(currentPassword, newPassword, confirmPassword)
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setPasswordSuccess(true)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to change password"
      setPasswordError(message)
    } finally {
      setPasswordSaving(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate("/login", { replace: true })
  }

  if (!user) return null

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your account settings and preferences</p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </Button>
      </header>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar className="size-20 ring-1 ring-border/60">
                  <AvatarFallback className="bg-primary/10 text-primary text-2xl font-semibold">
                    {initials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <CardTitle className="text-lg">{user.name}</CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <Mail className="size-3.5" aria-hidden="true" />
                    {user.email}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={(e) => { e.preventDefault(); handleProfileSave(); }} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <LabelWithIcon icon={User}>Full Name</LabelWithIcon>
                    <Input
                      id="name"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      disabled={profileSaving}
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="space-y-2">
                    <LabelWithIcon icon={Mail}>Email Address</LabelWithIcon>
                    <Input
                      id="email"
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      disabled={profileSaving}
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <LabelWithIcon icon={Shield}>Role</LabelWithIcon>
                  <Input
                    id="role"
                    value={user.role}
                    disabled
                    className="bg-muted/50"
                  />
                </div>

                {profileError && (
                  <div className="flex items-center gap-2 rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                    <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                    {profileError}
                  </div>
                )}

                {profileSuccess && (
                  <div className="flex items-center gap-2 rounded-md bg-success/10 border border-success/20 p-3 text-sm text-success">
                    <CheckCircle className="size-4 shrink-0" aria-hidden="true" />
                    Profile updated successfully
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">
                  <Button
                    type="submit"
                    disabled={profileSaving || !unsavedChanges}
                    className="gap-2"
                  >
                    {profileSaving ? (
                      <>
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="size-4" aria-hidden="true" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>View your account details and metadata</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <dt className="text-sm font-medium text-muted-foreground">User ID</dt>
                  <dd className="font-mono text-sm text-foreground break-all">{user.id}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-medium text-muted-foreground">Role</dt>
                  <dd className="text-sm text-foreground capitalize">{user.role}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-medium text-muted-foreground">Account Created</dt>
                  <dd className="text-sm text-foreground">{new Date(user.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-medium text-muted-foreground">Last Updated</dt>
                  <dd className="text-sm text-foreground">{new Date(user.updatedAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card className="border-destructive/30">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2">
                <AlertCircle className="size-4" aria-hidden="true" />
                Danger Zone
              </CardTitle>
              <CardDescription>Irreversible actions</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="destructive" onClick={handleLogout} className="gap-2">
                <LogOut className="size-4" aria-hidden="true" />
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Update your password to keep your account secure</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={(e) => { e.preventDefault(); handlePasswordSave(); }} className="space-y-4">
                <div className="space-y-2">
                  <LabelWithIcon icon={Key}>Current Password</LabelWithIcon>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    disabled={passwordSaving}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                  />
                </div>

                <div className="space-y-2">
                  <LabelWithIcon icon={Key}>New Password</LabelWithIcon>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={passwordSaving}
                    placeholder="Enter new password (min 6 characters)"
                    autoComplete="new-password"
                  />
                </div>

                <div className="space-y-2">
                  <LabelWithIcon icon={Key}>Confirm New Password</LabelWithIcon>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={passwordSaving}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                  />
                </div>

                {passwordError && (
                  <div className="flex items-center gap-2 rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                    <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                    {passwordError}
                  </div>
                )}

                {passwordSuccess && (
                  <div className="flex items-center gap-2 rounded-md bg-success/10 border border-success/20 p-3 text-sm text-success">
                    <CheckCircle className="size-4 shrink-0" aria-hidden="true" />
                    Password changed successfully
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">
                  <Button
                    type="submit"
                    disabled={passwordSaving || !currentPassword || !newPassword || !confirmPassword}
                    className="gap-2"
                  >
                    {passwordSaving ? (
                      <>
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Key className="size-4" aria-hidden="true" />
                        Update Password
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}