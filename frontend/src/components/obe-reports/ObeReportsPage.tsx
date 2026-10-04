import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { motion, type Variants } from "framer-motion"
import { GraduationCap, FileText, Loader2, Target, Layers, BarChart3, Grid } from "lucide-react"

import { buildObeReport, exportObeReport, type ObeQuestion, type ObeReport } from "@/lib/obe-reports"
import { BloomCoverageChart, CoMappingChart, DifficultyDistributionChart, QuestionTypeChart, UnitDistributionChart, CoBloomMatrix } from "@/components/obe-reports/ObeCharts"
import { ObeReportsHero } from "@/components/obe-reports/ObeReportsHero"
import { ObeReportsToolbar } from "@/components/obe-reports/ObeReportsToolbar"
import { ObeSummaryCards } from "@/components/obe-reports/ObeSummaryCards"
import { DataQualityPanel } from "@/components/obe-reports/DataQualityPanel"
import { SubjectSelector } from "@/components/obe-reports/SubjectSelector"
import { AnalysisSourceSelector } from "@/components/obe-reports/AnalysisSourceSelector"
import { GeneratedPaperSelector } from "@/components/obe-reports/GeneratedPaperSelector"
import { apiGetObeQuestions, apiGetObeGeneratedPapers, type ObeQuestionData } from "@/lib/api"
import { getSubjectById, ALL_SUBJECTS } from "@/lib/academic-subjects"
import { AlertCircle, CheckCircle2, Info } from "lucide-react"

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

function mapApiQuestionToObe(q: ObeQuestionData): ObeQuestion {
  return {
    id: q._id,
    subject: q.subjectId,
    unit: q.unit ?? "",
    co: q.courseOutcome ?? "Unmapped",
    bloom: (q.bloomLevel?.toLowerCase() as ObeQuestion["bloom"]) ?? "unclassified",
    difficulty: "medium",
    type: (q.questionType?.toLowerCase().replace(/\s+/g, "-") as ObeQuestion["type"]) ?? "short-answer",
    marks: Number(q.marks ?? 0),
    status: q.reviewStatus === "Approved" && q.extractionStatus === "Verified" ? "ready" : "draft",
    confidence: 85,
  }
}

type AnalysisSource = "question-bank" | "generated-paper"

export function ObeReportsPage() {
  const [subjectId, setSubjectId] = useState<string>("")
  const [analysisSource, setAnalysisSource] = useState<AnalysisSource>("question-bank")
  const [generatedPaperId, setGeneratedPaperId] = useState<string>("")
  const [generatedPapers, setGeneratedPapers] = useState<Array<{ id: string; title: string }>>([])
  const [questions, setQuestions] = useState<ObeQuestionData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const [report, setReport] = useState<ObeReport | null>(null)
  const exportTimerRef = useRef<number | null>(null)

  const subjectOptions = useMemo(() => ALL_SUBJECTS.map(s => ({ value: s.id, label: s.name })), [])
  const selectedSubject = useMemo(() => subjectId ? getSubjectById(subjectId) : null, [subjectId])

  const fetchQuestions = useCallback(async () => {
    if (!subjectId) return
    setLoading(true)
    setError(null)
    try {
      const data = await apiGetObeQuestions(subjectId)
      setQuestions(data.questions)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch questions")
      setQuestions([])
    } finally {
      setLoading(false)
    }
  }, [subjectId])

  const fetchGeneratedPapers = useCallback(async () => {
    if (!subjectId) return
    try {
      const data = await apiGetObeGeneratedPapers(subjectId)
      setGeneratedPapers(data.papers.map(p => ({ id: p.id, title: p.title })))
    } catch {
      setGeneratedPapers([])
    }
  }, [subjectId])

  useEffect(() => {
    fetchQuestions()
    fetchGeneratedPapers()
  }, [fetchQuestions, fetchGeneratedPapers])

  useEffect(() => {
    if (analysisSource === "question-bank") {
      const obeQuestions = questions.map(mapApiQuestionToObe)
      const newReport = buildObeReport(obeQuestions, { subjectId, analysisSource: "question-bank" })
      setReport(newReport)
      setGeneratedPaperId("")
    }
  }, [questions, subjectId, analysisSource])

  useEffect(() => {
    if (analysisSource === "generated-paper" && generatedPaperId) {
      const paper = generatedPapers.find(p => p.id === generatedPaperId)
      if (paper) {
        setError("Generated paper OBE analysis requires additional data mapping not yet implemented. Showing question bank analysis instead.")
        const obeQuestions = questions.map(mapApiQuestionToObe)
        const newReport = buildObeReport(obeQuestions, { subjectId, analysisSource: "question-bank", generatedPaperId, generatedPaperTitle: paper.title })
        setReport(newReport)
      }
    }
  }, [generatedPaperId, generatedPapers, questions, subjectId, analysisSource])

  function handleExport() {
    if (exporting || !report) return
    setExporting(true)
    if (exportTimerRef.current) window.clearTimeout(exportTimerRef.current)
    exportTimerRef.current = window.setTimeout(() => {
      exportObeReport(report)
      setExporting(false)
    }, 900)
  }

  const hasNoSubject = !subjectId

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12"
    >
      <motion.div variants={item}>
        <ObeReportsHero
          overallAttainment={report?.dataQuality.approvedVerified ? Math.round((report.dataQuality.approvedVerified / report.totalQuestions) * 100) : 0}
          totalQuestions={report?.totalQuestions ?? 0}
          subjectName={report?.subjectName ?? null}
        />
      </motion.div>

      <motion.div variants={item}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <SubjectSelector
            value={subjectId}
            onChange={setSubjectId}
            options={subjectOptions}
            placeholder="Select a subject"
          />
          <AnalysisSourceSelector
            value={analysisSource}
            onChange={setAnalysisSource}
            disabled={!subjectId}
          />
        </div>
      </motion.div>

      {subjectId && analysisSource === "generated-paper" && (
        <motion.div variants={item}>
          <GeneratedPaperSelector
            value={generatedPaperId}
            onChange={setGeneratedPaperId}
            papers={generatedPapers}
            placeholder="Select a generated paper"
            disabled={generatedPapers.length === 0}
          />
        </motion.div>
      )}

      {error && (
        <motion.div variants={item} className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 flex items-start gap-3 text-sm text-destructive">
          <AlertCircle className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>{error}</div>
        </motion.div>
      )}

      {hasNoSubject ? (
        <motion.div variants={item}>
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              <GraduationCap className="size-6" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-base font-semibold tracking-tight text-foreground">
              Select a Subject to Begin
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Choose a subject from the selector above to generate OBE reports based on approved and verified questions.
            </p>
          </div>
        </motion.div>
      ) : loading ? (
        <motion.div variants={item}>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
            <span className="ml-3 text-sm text-muted-foreground">Loading OBE data...</span>
          </div>
        </motion.div>
      ) : report && !report.hasRealData ? (
        <motion.div variants={item}>
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-start gap-3">
              <Info className="size-5 shrink-0 mt-0.5 text-primary" aria-hidden="true" />
              <div>
                <h4 className="font-medium text-foreground">No OBE Data Available</h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  No approved and verified questions found for {selectedSubject?.name ?? "this subject"}.
                  Add questions to the Question Bank and approve/verify them to generate OBE reports.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      ) : report ? (
        <>
          <motion.div variants={item}>
            <ObeReportsToolbar
              timeframe={report.timeframe}
              exporting={exporting}
              onExport={handleExport}
              onPrint={() => window.print()}
            />
          </motion.div>

          <motion.div variants={item}>
            <ObeSummaryCards report={report} />
          </motion.div>

          <motion.div variants={item}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Target className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">CO Coverage</h3>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">Marks-based coverage across Course Outcomes.</p>
                  </div>
                </div>
                <div className="mt-5">
                  <CoMappingChart report={report} />
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Layers className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">Bloom Distribution</h3>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">Marks-based distribution across cognitive levels.</p>
                  </div>
                </div>
                <div className="mt-5">
                  <BloomCoverageChart report={report} />
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <BarChart3 className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">Unit Distribution</h3>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">Marks-based distribution across units.</p>
                  </div>
                </div>
                <div className="mt-5">
                  <UnitDistributionChart report={report} />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div variants={item}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6 sm:col-span-2">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Grid className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">CO × Bloom Matrix (Marks)</h3>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">Marks distribution across COs and Bloom levels.</p>
                  </div>
                </div>
                <div className="mt-5">
                  <CoBloomMatrix report={report} />
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <FileText className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">Question Types</h3>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">Breakdown of question formats.</p>
                  </div>
                </div>
                <div className="mt-5">
                  <QuestionTypeChart report={report} />
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">Difficulty Distribution</h3>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">Projected mix of easy, medium and hard questions.</p>
                  </div>
                </div>
                <div className="mt-5">
                  <DifficultyDistributionChart report={report} />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div variants={item}>
            <DataQualityPanel report={report} />
          </motion.div>

          <motion.div variants={item}>
            <StudentAttainmentPanel />
          </motion.div>
        </>
      ) : null}
    </motion.div>
  )
}

function StudentAttainmentPanel() {
  return (
    <div className="rounded-2xl border border-warning/30 bg-warning/5 p-5 shadow-clay-sm">
      <div className="flex items-start gap-3">
        <GraduationCap className="size-5 shrink-0 mt-0.5 text-warning" aria-hidden="true" />
        <div>
          <h3 className="text-base font-semibold tracking-tight text-warning flex items-center gap-2">
            Student CO Attainment
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Not Available — Student attainment is not available because no student assessment data is connected.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            This section will show actual student performance against Course Outcomes when student results are integrated.
          </p>
        </div>
      </div>
    </div>
  )
}