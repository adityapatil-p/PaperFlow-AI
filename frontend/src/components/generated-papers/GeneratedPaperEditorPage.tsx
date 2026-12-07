import { useEffect, useState, useCallback } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { usePrompt } from "@/hooks/use-prompt"
import { Loader2, AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PaperEditor } from "@/components/generate-paper/PaperEditor"
import { apiGetGeneratedPaper, apiUpdateGeneratedPaper, type GeneratedPaperData } from "@/lib/api"
import { apiPaperToGeneratedPaper, type GeneratedPaper, type PaperSet } from "@/lib/generated-papers"
import { downloadPaper } from "@/lib/generate-paper"

export function GeneratedPaperEditorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [paper, setPaper] = useState<GeneratedPaper | null>(null)
  const [originalPaper, setOriginalPaper] = useState<GeneratedPaper | null>(null)
  const [apiPaper, setApiPaper] = useState<GeneratedPaperData | null>(null)
  const [setValue, setSetValue] = useState<PaperSet>("A")
  const [loading, setLoading] = useState(true)
  const [isSetLoading, setSetLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(null)
  const [error, setError] = useState<string | null>(null)

  const isDirty = Boolean(paper && originalPaper && JSON.stringify(paper) !== JSON.stringify(originalPaper))

  // Prompt before leaving with unsaved changes
  usePrompt(
    isDirty,
    "You have unsaved changes. Are you sure you want to leave?"
  )

  const loadPaperForSet = useCallback(async (paperId: string, set: PaperSet) => {
    let cancelled = false
    try {
      setSetLoading(true)
      const response = await apiGetGeneratedPaper(paperId)
      if (cancelled) return
      setApiPaper(response.paper)
      const generated = apiPaperToGeneratedPaper(response.paper, set)
      const cloned = structuredClone(generated)
      setPaper(cloned)
      setOriginalPaper(cloned)
      setError(null)
      if (!cancelled) setLoading(false)
    } catch (err) {
      if (cancelled) return
      const message = err instanceof Error ? err.message : "Failed to load paper"
      setError(message)
      if (!cancelled) setLoading(false)
    } finally {
      if (!cancelled) setSetLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!id) return
    loadPaperForSet(id, setValue)
    return () => { }
  }, [id, loadPaperForSet])

  function handleSetChange(nextSet: PaperSet) {
    if (!id) return
    setSetValue(nextSet)
    loadPaperForSet(id, nextSet)
  }

  function handleChange(updated: GeneratedPaper) {
    setPaper(updated)
  }

  function handleDownload(format: "pdf" | "docx") {
    if (!paper || downloading) return
    setDownloading(format)
    window.setTimeout(() => {
      downloadPaper(paper, format)
      setDownloading(null)
    }, 900)
  }

  async function handleSave() {
    if (!paper || !id || saving) return
    setSaving(true)
    try {
      await apiUpdateGeneratedPaper(id, {
        totalMarks: paper.metadata.maximumMarks,
        questionGroups: paper.questionGroups,
        questions: paper.questionGroups.flatMap((g: any) =>
          g.questions.flatMap((q: any) =>
            q.subQuestions.map((sq: any) => ({
              ...(sq.sourceQuestionId && /^[a-f\d]{24}$/i.test(sq.sourceQuestionId)
                ? { questionId: sq.sourceQuestionId }
                : {}),
              text: sq.text,
              marks: sq.marks,
              unit: g.unit,
              bloomLevel: sq.bloomLevel ?? "understand",
              courseOutcome: sq.co ?? "",
            }))
          )
        ),
      })
      setOriginalPaper(structuredClone(paper))
    } catch (err) {
      console.error("Failed to save paper", err)
      setError("Failed to save changes. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  function handleGenerateAnother() {
    navigate("/workspace/generate-paper")
  }

  function handleBack() {
    navigate("/workspace/generated-papers")
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
          <span className="ml-3 text-sm text-muted-foreground">Loading paper...</span>
        </div>
      </div>
    )
  }

  if (error && !paper) {
    return (
      <div className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="flex flex-col items-center rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <AlertTriangle className="size-12 text-destructive" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-foreground">Unable to Load Paper</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={handleBack} className="mt-4">
            <ArrowLeft className="size-4 mr-2" aria-hidden="true" />
            Back to Papers
          </Button>
        </div>
      </div>
    )
  }

  if (!paper) return null

  return (
    <div className="mx-auto w-full max-w-[1120px] space-y-7 px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Edit Generated Paper</h1>
          <p className="mt-1 text-sm text-muted-foreground">Set {setValue} · {apiPaper?.totalMarks} marks</p>
        </div>
        <Button variant="outline" onClick={handleBack}>
          <ArrowLeft className="size-4 mr-2" aria-hidden="true" />
          Back
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground">Set:</span>
        <select
          value={setValue}
          onChange={(e) => handleSetChange(e.target.value as PaperSet)}
          disabled={isSetLoading}
          className="rounded-md border border-input bg-background px-3 py-1.5 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <option value="A">Set A</option>
          <option value="B">Set B</option>
          <option value="C">Set C</option>
        </select>
        {isSetLoading && <RefreshCw className="size-4 animate-spin text-primary" aria-hidden="true" />}
      </div>

      <PaperEditor
        paper={paper}
        originalPaper={originalPaper ?? undefined}
        onChange={handleChange}
        onDownload={handleDownload}
        onGenerateAnother={handleGenerateAnother}
        onSave={handleSave}
        paperId={id ?? undefined}
        downloading={downloading}
      />
    </div>
  )
}