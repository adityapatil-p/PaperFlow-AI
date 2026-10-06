import type { ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { WorkflowAnimation } from "@/components/auth/WorkflowAnimation"
import paperflowLogo from "@/assets/logo/ChatGPT Image Sep 8, 2026, 03_15_58 PM.png"

export function AuthBrand({ className = "" }: { className?: string }) {
  return <div className={`auth-brand ${className}`}>
    <img src={paperflowLogo} alt="PaperFlow" className="auth-brand-mark" />
    <span className="auth-brand-copy"><strong>PaperFlow</strong><small>AI-Powered Assessment</small></span>
  </div>
}

export function AuthLayout({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion() ?? false
  return (
    <main className="auth-page relative min-h-screen overflow-hidden bg-background px-5 py-6 sm:px-8 lg:px-12">
      <div className="auth-glow auth-glow-blue" aria-hidden="true" />
      <div className="auth-glow auth-glow-violet" aria-hidden="true" />
      <div className="auth-grid" aria-hidden="true" />
      <div className="relative mx-auto grid min-h-[calc(100svh-3rem)] w-full max-w-[1330px] items-center gap-8 lg:grid-cols-[1.08fr_.92fr] lg:gap-14">
        <motion.section initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .5 }} className="mx-auto w-full max-w-[620px] py-4 lg:mx-0 lg:py-0">
          <AuthBrand className="mb-[60px]" />
          <h1 className="max-w-xl text-4xl font-bold leading-[1.02] tracking-tight text-slate-900 sm:text-5xl lg:text-[54px]">From Content to<br /><span className="auth-title-accent">Question Papers</span></h1>
          <p className="mt-3 max-w-[470px] text-base leading-relaxed text-slate-600 sm:text-lg lg:mt-3 lg:text-[21px] lg:leading-[1.3]">Upload academic resources, organize questions, create blueprints and generate high-quality question papers with OBE alignment.</p>
          <div className="mt-3.5 lg:ml-[52px] lg:w-[calc(100%+2px)]"><WorkflowAnimation reducedMotion={reducedMotion} /></div>
        </motion.section>
        <motion.section initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .5, delay: reducedMotion ? 0 : .08 }} className="mx-auto w-full max-w-[560px] lg:mx-0 lg:translate-x-[15px] lg:translate-y-[46px] lg:justify-self-end">
          <div className="auth-card relative rounded-[24px] border border-white/90 bg-white/90 p-6 sm:p-10 lg:p-11">{children}</div>
        </motion.section>
      </div>
    </main>
  )
}
