import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { useAuth } from "@/contexts/AuthContext"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/workspace/create-workspace/FormField"
import { AuthBrand, AuthLayout } from "@/components/auth/AuthLayout"
import { cn } from "@/lib/utils"

const googleMark = <svg className="size-5" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.1 5.1 0 0 1-2.2 3.31v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09a6.96 6.96 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>

type GoogleCredentialResponse = { credential?: string }
type GoogleIdentityClient = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string
        callback: (response: GoogleCredentialResponse) => void
      }) => void
      renderButton: (
        parent: HTMLElement,
        options: {
          theme: "outline"
          size: "large"
          text: "continue_with"
          shape: "rectangular"
          width: number
        },
      ) => void
    }
  }
}

declare global {
  interface Window {
    google?: GoogleIdentityClient
  }
}

const GOOGLE_SCRIPT_ID = "google-identity-services"
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

type GoogleIdentityState = {
  clientId: string | null
  credentialHandler: ((credential: string) => void) | null
  errorHandler: ((message: string) => void) | null
}

declare global {
  interface Window {
    __paperflowGoogleIdentity?: GoogleIdentityState
  }
}

function getGoogleIdentityState(): GoogleIdentityState {
  if (!window.__paperflowGoogleIdentity) {
    window.__paperflowGoogleIdentity = {
      clientId: null,
      credentialHandler: null,
      errorHandler: null,
    }
  }
  return window.__paperflowGoogleIdentity
}

export function LoginPage() {
  const navigate = useNavigate()
  const { login, loginWithGoogle, error, clearError } = useAuth()
  const googleButtonRef = useRef<HTMLDivElement>(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [googleSubmitting, setGoogleSubmitting] = useState(false)
  const [googleReady, setGoogleReady] = useState(false)
  const [googleError, setGoogleError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const reducedMotion = useReducedMotion() ?? false
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && password.length >= 6

  const handleGoogleCredential = useCallback(async (credential: string) => {
    clearError()
    setGoogleError(null)
    setGoogleSubmitting(true)
    try {
      await loginWithGoogle(credential)
      navigate("/workspace", { replace: true })
    } catch {
      // AuthContext exposes the API error.
    } finally {
      setGoogleSubmitting(false)
    }
  }, [clearError, loginWithGoogle, navigate])

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      setGoogleError("Google sign-in is not configured.")
      return
    }

    let active = true
    const container = googleButtonRef.current
    if (!container) return

    const credentialHandler = (credential: string) => {
      if (active) void handleGoogleCredential(credential)
    }
    const errorHandler = (message: string) => {
      if (active) setGoogleError(message)
    }
    const identityState = getGoogleIdentityState()
    identityState.credentialHandler = credentialHandler
    identityState.errorHandler = errorHandler

    const renderGoogleButton = () => {
      if (!active) return
      if (!window.google?.accounts?.id) {
        setGoogleError("Google sign-in could not be initialized.")
        return
      }

      if (identityState.clientId && identityState.clientId !== GOOGLE_CLIENT_ID) {
        setGoogleError("Google sign-in was initialized with a different client.")
        return
      }

      if (!identityState.clientId) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            if (!response.credential) {
              identityState.errorHandler?.("Google did not return a sign-in credential.")
              return
            }
            identityState.credentialHandler?.(response.credential)
          },
        })
        identityState.clientId = GOOGLE_CLIENT_ID
      }
      container.replaceChildren()
      window.google.accounts.id.renderButton(container, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: Math.min(container.clientWidth || 320, 400),
      })
      setGoogleReady(true)
    }

    const handleScriptError = () => {
      if (active) setGoogleError("Google sign-in could not be loaded.")
    }

    if (window.google) {
      renderGoogleButton()
      return () => {
        active = false
        if (identityState.credentialHandler === credentialHandler) identityState.credentialHandler = null
        if (identityState.errorHandler === errorHandler) identityState.errorHandler = null
        container.replaceChildren()
      }
    }

    let script = document.getElementById(GOOGLE_SCRIPT_ID) as HTMLScriptElement | null
    const shouldAppend = !script
    if (!script) {
      script = document.createElement("script")
      script.id = GOOGLE_SCRIPT_ID
      script.src = "https://accounts.google.com/gsi/client"
      script.async = true
      script.defer = true
    }
    script.addEventListener("load", renderGoogleButton)
    script.addEventListener("error", handleScriptError)
    if (shouldAppend) document.head.appendChild(script)

    return () => {
      active = false
      if (identityState.credentialHandler === credentialHandler) identityState.credentialHandler = null
      if (identityState.errorHandler === errorHandler) identityState.errorHandler = null
      container.replaceChildren()
      script?.removeEventListener("load", renderGoogleButton)
      script?.removeEventListener("error", handleScriptError)
    }
  }, [handleGoogleCredential])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!isValid || submitting) return
    clearError(); setSubmitting(true)
    try { await login(email.trim(), password); navigate("/workspace", { replace: true }) }
    catch { /* AuthContext exposes the API error. */ }
    finally { setSubmitting(false) }
  }

  const displayedError = error || googleError

  return <AuthLayout>
    <AuthBrand className="mb-8 auth-card-brand" />
    <header className="mb-8">
      <h2 className="text-[30px] font-bold tracking-tight text-slate-900 sm:text-[34px]">Welcome back</h2>
      <p className="mt-1.5 text-base text-slate-500">Sign in to your PaperFlow workspace</p>
    </header>
    <AnimatePresence initial={false}>
      {displayedError && <motion.div role="alert" initial={reducedMotion ? false : { opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-5 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">{displayedError}</motion.div>}
    </AnimatePresence>
    <form onSubmit={handleSubmit} className="space-y-6">
      <FormField label="Email address" required htmlFor="login-email"><div className="auth-input-wrap"><Mail className="size-5" aria-hidden="true"/><Input id="login-email" type="email" value={email} onChange={e => { setEmail(e.target.value); clearError() }} placeholder="you@college.edu" autoComplete="email" autoFocus className="auth-input" /></div></FormField>
      <FormField label="Password" required htmlFor="login-password"><div className="auth-input-wrap"><Lock className="size-5" aria-hidden="true"/><Input id="login-password" type={showPassword ? "text" : "password"} value={password} onChange={e => { setPassword(e.target.value); clearError() }} placeholder="Enter your password" autoComplete="current-password" className="auth-input pr-10"/><button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 text-slate-400 hover:text-slate-700" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="size-5"/> : <Eye className="size-5"/>}</button></div></FormField>
      <div className="flex items-center justify-between text-sm">
        <label className="flex cursor-pointer items-center gap-2 text-slate-500"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="size-4 rounded border-slate-300 accent-primary focus:ring-primary"/>Remember me</label>
      </div>
      <motion.button whileHover={isValid && !submitting ? { y: -1 } : undefined} whileTap={isValid && !submitting ? { scale: .99 } : undefined} type="submit" disabled={!isValid || submitting} className={cn("flex h-[52px] w-full items-center justify-center gap-3 rounded-xl text-base font-semibold text-white transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2", isValid ? "bg-gradient-to-r from-primary to-[#6554f5] shadow-[0_6px_16px_rgb(109_93_246/0.25)] hover:shadow-[0_8px_22px_rgb(109_93_246/0.32)]" : "cursor-not-allowed bg-primary/45")}>{submitting ? <><Loader2 className="size-5 animate-spin"/>Signing in…</> : <>Sign In<ArrowRight className="size-5"/></>}</motion.button>
      <div className="auth-divider"><span>or continue with</span></div>
      <div
        data-testid="google-signin-button-container"
        className="relative min-h-[52px] w-full"
      >
        <div
          ref={googleButtonRef}
          className={cn("absolute inset-0 flex w-full items-center justify-center", !googleReady && "invisible")}
        />
        <div
          aria-hidden="true"
          className={cn(
            "flex h-[52px] w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-[15px] font-semibold text-slate-800",
            googleReady && "invisible",
          )}
        >
          {googleSubmitting ? <><Loader2 className="size-4 animate-spin" />Signing in with Google…</> : <>{googleMark}Continue with Google</>}
        </div>
      </div>
      {googleSubmitting && <p role="status" className="text-center text-sm text-slate-500">Signing in with Google…</p>}
      <p className="pt-1 text-center text-sm text-slate-500">Don&apos;t have an account? <Link to="/register" className="font-semibold text-primary hover:underline">Create one</Link></p>
    </form>
  </AuthLayout>
}
