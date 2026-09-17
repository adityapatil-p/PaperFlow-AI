import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Loader2, FileText } from "lucide-react"

import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/workspace/create-workspace/FormField"
import { FormSection } from "@/components/workspace/create-workspace/FormSection"

export function LoginPage() {
  const navigate = useNavigate()
  const { login, error, clearError } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const isValid = email.trim().length > 0 && password.length >= 6

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid || submitting) return
    clearError()
    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate("/workspace", { replace: true })
    } catch {
      // error is set in context
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex items-center justify-center gap-2">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary/10">
              <FileText className="size-6 text-primary" />
            </span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Welcome back to PaperFlow
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign in to manage your question papers
          </p>
        </div>

        <FormSection step="" title="" description="">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/[0.06] px-3 py-2.5 text-[13px] text-destructive">
                {error}
              </div>
            ) : null}

            <FormField label="Email" required htmlFor="login-email">
              <Input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                autoComplete="email"
                autoFocus
              />
            </FormField>

            <FormField label="Password" required htmlFor="login-password">
              <Input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                autoComplete="current-password"
              />
            </FormField>

            <Button
              type="submit"
              className="w-full"
              disabled={!isValid || submitting}
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : null}
              {submitting ? "Signing in…" : "Sign in"}
            </Button>

            <p className="text-center text-[13px] text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link to="/register" className="font-medium text-primary hover:underline">
                Create one
              </Link>
            </p>
          </form>
        </FormSection>
      </div>
    </div>
  )
}
