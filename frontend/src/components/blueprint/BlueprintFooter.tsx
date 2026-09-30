import { FilePlus2, Lock, LockKeyholeOpen, Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"

export function BlueprintFooter({
  locked,
  maximumMarks,
  onEdit,
  onLock,
  onGenerate,
  disabled = false,
}: {
  locked: boolean
  maximumMarks: number
  onEdit: () => void
  onLock: () => void
  onGenerate: () => void
  disabled?: boolean
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-clay-sm lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {locked ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
              <Lock className="size-3" aria-hidden="true" />
              Locked
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/10 px-2.5 py-1 text-[11px] font-semibold text-warning">
              <LockKeyholeOpen className="size-3" aria-hidden="true" />
              Draft
            </span>
          )}
          <span className="text-[12px] text-muted-foreground">
            {locked
              ? `${maximumMarks}-mark blueprint is locked and ready for paper generation.`
              : disabled
              ? "Fix validation errors before locking."
              : "Lock the blueprint to enable paper generation."}
          </span>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
        <Button type="button" variant="outline" onClick={onEdit} disabled={!locked}>
          <Pencil className="size-4" aria-hidden="true" />
          Edit Blueprint
        </Button>
        <Button type="button" variant="secondary" onClick={onLock} disabled={locked || disabled}>
          <Lock className="size-4" aria-hidden="true" />
          Lock Blueprint
        </Button>
        <Button type="button" onClick={onGenerate} disabled={!locked}>
          <FilePlus2 className="size-4" aria-hidden="true" />
          Generate Paper
        </Button>
      </div>
    </div>
  )
}
