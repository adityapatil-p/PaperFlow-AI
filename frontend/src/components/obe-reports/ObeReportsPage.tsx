import { useMemo, useRef, useState } from "react"
import { motion, type Variants } from "framer-motion"

import { buildObeReport, exportObeReport } from "@/lib/obe-reports"
import { BloomCoverageChart, CoMappingChart, DifficultyDistributionChart, QuestionTypeChart } from "@/components/obe-reports/ObeCharts"
import { ObeReportsHero } from "@/components/obe-reports/ObeReportsHero"
import { ObeReportsToolbar } from "@/components/obe-reports/ObeReportsToolbar"
import { ObeSummaryCards } from "@/components/obe-reports/ObeSummaryCards"

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

export function ObeReportsPage() {
  const [exporting, setExporting] = useState(false)
  const exportTimerRef = useRef<number | null>(null)

  const report = useMemo(() => buildObeReport(), [])

  function handleExport() {
    if (exporting) return
    setExporting(true)
    if (exportTimerRef.current) window.clearTimeout(exportTimerRef.current)
    exportTimerRef.current = window.setTimeout(() => {
      exportObeReport(report)
      setExporting(false)
    }, 900)
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
    >
      <div className="hidden print:block">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          PaperFlow
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">OBE Report</h1>
        <p className="mt-1 text-[12px] text-muted-foreground">
          {report.timeframe} · Generated {report.generatedAt} ·{" "}
          {report.totalQuestions} questions · {report.subjects} subjects
        </p>
      </div>

      <div className="print:hidden">
        <motion.div variants={item}>
          <ObeReportsHero
            overallAttainment={report.overallAttainment}
            totalQuestions={report.totalQuestions}
          />
        </motion.div>
      </div>

      <div className="print:hidden">
        <motion.div variants={item}>
          <ObeReportsToolbar
            timeframe={report.timeframe}
            exporting={exporting}
            onExport={handleExport}
            onPrint={() => window.print()}
          />
        </motion.div>
      </div>

      <motion.div variants={item}>
        <ObeSummaryCards report={report} />
      </motion.div>

      <motion.div variants={item}>
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          <BloomCoverageChart report={report} />
          <CoMappingChart report={report} />
          <DifficultyDistributionChart report={report} />
          <QuestionTypeChart report={report} />
        </div>
      </motion.div>
    </motion.div>
  )
}
