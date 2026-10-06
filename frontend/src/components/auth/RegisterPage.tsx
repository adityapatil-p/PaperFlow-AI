import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, UserRound } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { useAuth } from "@/contexts/AuthContext"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/workspace/create-workspace/FormField"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { cn } from "@/lib/utils"

export function RegisterPage() {
  const navigate = useNavigate()
  const { register, error, clearError } = useAuth()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const reducedMotion = useReducedMotion() ?? false
  const isValid = name.trim().length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && password.length >= 6

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!isValid || submitting) return
    clearError(); setSubmitting(true)
    try { await register(name.trim(), email.trim(), password); navigate("/workspace", { replace: true }) }
    catch { /* AuthContext exposes the API error. */ }
    finally { setSubmitting(false) }
  }
  return <AuthLayout>
    <header className="mb-6">
      <h2 className="text-[30px] font-bold tracking-tight text-slate-900 sm:text-[34px]">Create your account</h2>
      <p className="mt-1.5 text-base text-slate-500">Start generating academic question papers</p>
    </header>
    <AnimatePresence initial={false}>{error && <motion.div role="alert" initial={reducedMotion ? false : { opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-4 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">{error}</motion.div>}</AnimatePresence>
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Full name" required htmlFor="register-name"><div className="auth-input-wrap"><UserRound className="size-5" aria-hidden="true"/><Input id="register-name" value={name} onChange={e => { setName(e.target.value); clearError() }} placeholder="Your full name" autoComplete="name" autoFocus className="auth-input"/></div></FormField>
      <FormField label="Email address" required htmlFor="register-email"><div className="auth-input-wrap"><Mail className="size-5" aria-hidden="true"/><Input id="register-email" type="email" value={email} onChange={e => { setEmail(e.target.value); clearError() }} placeholder="you@college.edu" autoComplete="email" className="auth-input"/></div></FormField>
      <FormField label="Password" required htmlFor="register-password"><div className="auth-input-wrap"><Lock className="size-5" aria-hidden="true"/><Input id="register-password" type={showPassword ? "text" : "password"} value={password} onChange={e => { setPassword(e.target.value); clearError() }} placeholder="At least 6 characters" autoComplete="new-password" className="auth-input pr-10"/><button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 text-slate-400 hover:text-slate-700" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="size-5"/> : <Eye className="size-5"/>}</button></div></FormField>
      <motion.button whileHover={isValid && !submitting ? { y: -1 } : undefined} whileTap={isValid && !submitting ? { scale: .99 } : undefined} type="submit" disabled={!isValid || submitting} className={cn("mt-2 flex h-[52px] w-full items-center justify-center gap-3 rounded-xl text-base font-semibold text-white transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2", isValid ? "bg-gradient-to-r from-primary to-[#6554f5] shadow-[0_6px_16px_rgb(109_93_246/0.25)] hover:shadow-[0_8px_22px_rgb(109_93_246/0.32)]" : "cursor-not-allowed bg-primary/45")}>{submitting ? <><Loader2 className="size-5 animate-spin"/>Creating account…</> : <>Create account<ArrowRight className="size-5"/></>}</motion.button>
      <p className="pt-2 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link></p>
    </form>
  </AuthLayout>
}
