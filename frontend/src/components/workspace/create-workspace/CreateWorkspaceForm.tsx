import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Loader2, Sparkles } from "lucide-react"

import { INITIAL_BASIC_INFO, type BasicInfo } from "@/lib/create-workspace"
import { useSimulatedUploads } from "@/hooks/use-simulated-upload"
import { useWorkspace } from "@/contexts/WorkspaceContext"
import { Button } from "@/components/ui/button"
import { BasicInformationSection } from "@/components/workspace/create-workspace/BasicInformationSection"
import { PapersUploadSection } from "@/components/workspace/create-workspace/PapersUploadSection"
import { SyllabusUploadSection } from "@/components/workspace/create-workspace/SyllabusUploadSection"
import { WorkspaceCreated } from "@/components/workspace/create-workspace/WorkspaceCreated"
import { WorkspaceSummaryCard } from "@/components/workspace/create-workspace/WorkspaceSummaryCard"

type Phase = "editing" | "creating" | "success"

export function CreateWorkspaceForm() {
  const navigate = useNavigate()
  const { createWorkspace } = useWorkspace()
  const [basicInfo, setBasicInfo] = useState<BasicInfo>(INITIAL_BASIC_INFO)
  const [phase, setPhase] = useState<Phase>("editing")
  const [error, setError] = useState<string | null>(null)
  const syllabusUpload = useSimulatedUploads()
  const papersUpload = useSimulatedUploads()

  const isValid = basicInfo.subjectName.trim().length > 0
  const isCreating = phase === "creating"

  function updateBasic(key: keyof BasicInfo, next: string) {
    setBasicInfo((current) => ({ ...current, [key]: next }))
  }

  async function handleCreate() {
    if (!isValid || isCreating) return
    setPhase("creating")
    setError(null)
    try {
      await createWorkspace({
        name: basicInfo.subjectName.trim(),
        subject: basicInfo.subjectName.trim(),
        course: basicInfo.courseCode.trim(),
        branch: basicInfo.department,
        semester: basicInfo.semester,
        examType: basicInfo.examPattern,
        totalMarks: parseInt(basicInfo.maximumMarks) || 0,
      })
      setPhase("success")
    } catch {
      setPhase("editing")
      // error is set in workspace context
    }
  }

  if (phase === "success") {
    return (
      <WorkspaceCreated
        workspaceName={basicInfo.subjectName.trim()}
        onContinue={() => navigate("/workspace")}
      />
    )
  }

  return (
    <div className="mt-10 grid items-start gap-8 sm:mt-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
      <div className="min-w-0 space-y-6 sm:space-y-7">
        {error ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/[0.06] px-3 py-2.5 text-[13px] text-destructive">
            {error}
          </div>
        ) : null}

        <BasicInformationSection value={basicInfo} onChange={updateBasic} />
        <SyllabusUploadSection upload={syllabusUpload} />
        <PapersUploadSection upload={papersUpload} />

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            disabled={isCreating}
            onClick={() => navigate("/workspace")}
            className="order-first w-full px-8 sm:order-none sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="lg"
            disabled={!isValid || isCreating}
            onClick={handleCreate}
            className="w-full gap-2 px-8 shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/35 disabled:shadow-none sm:w-auto"
          >
            {isCreating ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="size-4" aria-hidden="true" />
            )}
            {isCreating ? "Creating workspace…" : "Create Workspace"}
          </Button>
        </div>
      </div>

      <WorkspaceSummaryCard
        basicInfo={basicInfo}
        syllabus={syllabusUpload.files[0] ?? null}
        papers={papersUpload.files}
        className="lg:sticky lg:top-6"
      />
    </div>
  )
}
