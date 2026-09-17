import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Loader2, FileText } from "lucide-react"

import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/workspace/create-workspace/FormField"
import { FormSection } from "@/components/workspace/create-workspace/FormSection"

export function RegisterPage() {
  const navigate = useNavigate()
  const { register, error, clearError } = useAuth()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const isValid =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= 6

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid || submitting) return
    clearError()
    setSubmitting(true)
    try {
      await register(name.trim(), email.trim(), password)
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
            Create your PaperFlow account
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Start generating academic question papers
          </p>
        </div>

        <FormSection step="" title="" description="">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/[0.06] px-3 py-2.5 text-[13px] text-destructive">
                {error}
              </div>
            ) : null}

            <FormField label="Full name" required htmlFor="register-name">
              <Input
                id="register-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Prof. Sharma"
                autoComplete="name"
                autoFocus
              />
            </FormField>

            <FormField label="Email" required htmlFor="register-email">
              <Input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                autoComplete="email"
              />
            </FormField>

            <FormField label="Password" required htmlFor="register-password">
              <Input
                id="register-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                autoComplete="new-password"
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
              {submitting ? "Creating account…" : "Create account"}
            </Button>

            <p className="text-center text-[13px] text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </FormSection>
      </div>
    </div>
  )
}
