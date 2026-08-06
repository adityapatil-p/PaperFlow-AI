import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  FileType,
  FileType2,
  Loader2,
  Upload,
  type LucideIcon,
} from "lucide-react"

import importIllustration from "@/assets/images/illustrations/question-import.svg"
import {
  QUESTION_IMPORT_ACCEPT,
  QUESTION_IMPORT_MAX_MB,
  SUBJECT_OPTIONS,
  getUnitsForSubject,
  type Question,
} from "@/lib/question-bank"
import { getFileExtension } from "@/lib/create-workspace"
import { useSimulatedUploads } from "@/hooks/use-simulated-upload"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { DropZone } from "@/components/workspace/create-workspace/DropZone"
import { FileUploadCard } from "@/components/workspace/create-workspace/FileUploadCard"

const FORMATS: { icon: LucideIcon; label: string; extensions: string; className: string }[] = [
  { icon: FileSpreadsheet, label: "CSV", extensions: ".csv", className: "bg-success/10 text-success" },
  { icon: FileType2, label: "Excel", extensions: ".xlsx · .xls", className: "bg-success/10 text-success" },
  { icon: FileText, label: "PDF", extensions: ".pdf", className: "bg-destructive/10 text-destructive" },
  { icon: FileType, label: "Word", extensions: ".docx", className: "bg-primary/10 text-primary" },
]

function today() {
  return new Date().toISOString().slice(0, 10)
}

export function QuestionImport({
  open,
  onOpenChange,
  onImport,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (questions: Question[]) => void
}) {
  const upload = useSimulatedUploads()

  const completedFiles = upload.files.filter((file) => file.status === "complete")

  function closeImport() {
    upload.set([])
    onOpenChange(false)
  }

  function handleImport() {
    if (completedFiles.length === 0) return
    const date = today()
    const defaultSubject = SUBJECT_OPTIONS[0].value
    const defaultUnit = getUnitsForSubject(defaultSubject)[0]

    const questions: Question[] = completedFiles.map((file) => ({
      id: crypto.randomUUID(),
      text: `Imported question · ${file.name}`,
      modelAnswer: "",
      subject: defaultSubject,
      unit: defaultUnit,
      bloomLevel: "understand",
      difficulty: "medium",
      marks: 2,
      type: "short-answer",
      status: "draft",
      verificationStatus: "pending",
      co: "",
      keywords: ["imported", getFileExtension(file.name)],
      source: file.name,
      createdAt: date,
      updatedAt: date,
      usageCount: 0,
      teacherNotes: "",
      usageHistory: [],
      recentEdits: [{ id: crypto.randomUUID(), action: "Imported from file", date }],
    }))

    onImport(questions)
    closeImport()
  }

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!next) closeImport()
      }}
      title="Import Questions"
      description="Upload question files and add them to your repository."
      panelClassName="max-w-2xl"
      footer={
        <>
          <Button type="button" variant="secondary" onClick={closeImport}>
            Cancel
          </Button>
          <Button type="button" onClick={handleImport} disabled={completedFiles.length === 0}>
            <Upload className="size-4" aria-hidden="true" />
            Import {completedFiles.length > 0 ? `${completedFiles.length} ` : ""}
            {completedFiles.length === 1 ? "Question" : "Questions"}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <DropZone
          illustration={importIllustration}
          heading="Drag & drop question files here"
          fileTypesText={`${QUESTION_IMPORT_ACCEPT.join(", ")} · up to ${QUESTION_IMPORT_MAX_MB} MB each`}
          accept={QUESTION_IMPORT_ACCEPT}
          maxSizeMB={QUESTION_IMPORT_MAX_MB}
          multiple
          onFiles={upload.add}
        />

        <div>
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Supported formats
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {FORMATS.map((format) => (
              <div
                key={format.label}
                className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-background/50 p-3"
              >
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-lg ${format.className}`}
                >
                  <format.icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-foreground">{format.label}</p>
                  <p className="truncate text-[10px] text-muted-foreground">
                    {format.extensions}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {upload.files.length > 0 ? (
          <ul className="space-y-3">
            {upload.files.map((file) => (
              <li key={file.id}>
                <FileUploadCard file={file} onRemove={upload.remove} />
              </li>
            ))}
          </ul>
        ) : null}

        {upload.files.length > 0 && upload.files.every((file) => file.status === "complete") ? (
          <div className="flex items-start gap-3 rounded-xl border border-success/20 bg-success/[0.06] px-4 py-3.5">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            <div>
              <p className="text-[13px] font-medium text-foreground">Ready to import</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {completedFiles.length}{" "}
                {completedFiles.length === 1 ? "file was" : "files were"} parsed
                successfully and can be added to your repository.
              </p>
            </div>
          </div>
        ) : upload.files.length > 0 ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-primary/15 bg-primary/[0.06] px-4 py-3.5">
            <Loader2 className="size-4 shrink-0 animate-spin text-primary" aria-hidden="true" />
            <p className="text-[13px] text-foreground">
              Parsing files… questions will appear here when ready.
            </p>
          </div>
        ) : null}

        <p className="text-xs leading-relaxed text-muted-foreground">
          Questions are parsed from supported files and added as drafts. Review and
          edit them after importing.
        </p>
      </div>
    </Modal>
  )
}
