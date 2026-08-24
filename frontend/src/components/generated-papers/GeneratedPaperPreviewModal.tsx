import { useEffect, useState } from "react"
import { FileDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { subjectLabel } from "@/lib/question-bank"
import {
  buildPaperFromRecord,
  recordPatternLabel,
  type GeneratedPaperRecord,
} from "@/lib/generated-papers"
import type { GeneratedPaper, PaperSet } from "@/lib/generate-paper"
import { downloadPaper } from "@/lib/generate-paper"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { PaperPreview } from "@/components/generate-paper/PaperPreview"

export function GeneratedPaperPreviewModal({
  record,
  onOpenChange,
}: {
  record: GeneratedPaperRecord | null
  onOpenChange: (open: boolean) => void
}) {
  const [set, setSet] = useState<PaperSet>("A")
  const [paper, setPaper] = useState<GeneratedPaper | null>(null)
  const [downloading, setDownloading] = useState<"pdf" | "docx" | null>(null)

  useEffect(() => {
    if (record) {
      const initialSet = record.sets[0] ?? "A"
      setSet(initialSet)
      setPaper(structuredClone(buildPaperFromRecord(record, initialSet)))
    } else {
      setPaper(null)
    }
  }, [record])

  function handleSetChange(next: PaperSet) {
    if (!record) return
    setSet(next)
    setPaper(structuredClone(buildPaperFromRecord(record, next)))
  }

  function handleDownload(format: "pdf" | "docx") {
    if (!paper || downloading !== null) return
    setDownloading(format)
    window.setTimeout(() => {
      downloadPaper(paper, format)
      setDownloading(null)
    }, 900)
  }

  if (!record || !paper) return null

  return (
    <Modal
      open={record !== null}
      onOpenChange={onOpenChange}
      title={record.name}
      description={`${subjectLabel(record.subject)} · ${record.marks} Marks · ${recordPatternLabel(record)}`}
      panelClassName="max-w-4xl"
      footer={
        <>
          <div className="flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-muted/40 p-1">
            {record.sets.map((setOption) => (
              <button
                key={setOption}
                type="button"
                onClick={() => handleSetChange(setOption)}
                aria-pressed={set === setOption}
                className={cn(
                  "rounded-md px-3 py-1.5 text-[12px] font-semibold text-muted-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50",
                  set === setOption && "bg-card text-primary shadow-sm",
                )}
              >
                Set {setOption}
              </button>
            ))}
          </div>
          <Button type="button" onClick={() => handleDownload("pdf")}>
            <FileDown className="size-4" aria-hidden="true" />
            Download Set {set}
          </Button>
        </>
      }
    >
      <PaperPreview paper={paper} />
    </Modal>
  )
}
