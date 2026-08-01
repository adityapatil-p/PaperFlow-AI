import {
  ArrowDown,
  ArrowUp,
  Check,
  File,
  FileText,
  FileType2,
  GripVertical,
  RefreshCw,
  Trash2,
  type LucideIcon,
} from "lucide-react"

import { formatFileSize, getFileExtension } from "@/lib/create-workspace"
import type { UploadedFile } from "@/hooks/use-simulated-upload"
import { cn } from "@/lib/utils"

function FileTypeIcon({ extension }: { extension: string }) {
  const map: Record<string, { icon: LucideIcon; className: string }> = {
    pdf: { icon: FileText, className: "bg-primary/10 text-primary" },
    docx: { icon: FileType2, className: "bg-warning/10 text-warning" },
  }
  const entry = map[extension] ?? { icon: File, className: "bg-muted text-muted-foreground" }
  const Icon = entry.icon
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl",
        entry.className,
      )}
    >
      <Icon className="size-[18px]" aria-hidden="true" />
    </span>
  )
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  destructive,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
  destructive?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40",
        destructive && "hover:bg-destructive/10 hover:text-destructive",
      )}
    >
      <Icon className="size-[15px]" aria-hidden="true" />
    </button>
  )
}

export function FileUploadCard({
  file,
  onRemove,
  onReplace,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
  draggable = false,
  isDragging,
  isDragOver,
  onDragStart,
  onDragEnd,
}: {
  file: UploadedFile
  onRemove: (id: string) => void
  onReplace?: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
  canMoveUp?: boolean
  canMoveDown?: boolean
  draggable?: boolean
  isDragging?: boolean
  isDragOver?: boolean
  onDragStart?: () => void
  onDragEnd?: () => void
}) {
  const extension = getFileExtension(file.name)

  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        "group flex select-none items-center gap-3.5 rounded-xl border border-border/80 bg-background/60 p-4 transition-all duration-200",
        draggable && "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-40",
        isDragOver && "border-primary/50 bg-primary/[0.04]",
      )}
    >
      {draggable ? (
        <span
          className="grid size-5 shrink-0 place-items-center text-muted-foreground/50 transition-colors group-hover:text-muted-foreground"
          aria-hidden="true"
        >
          <GripVertical className="size-4" />
        </span>
      ) : null}
      <FileTypeIcon extension={extension} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
          {file.status === "complete" ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-success">
              <Check className="size-3.5" aria-hidden="true" />
              Uploaded
            </span>
          ) : (
            <span className="shrink-0 text-[11px] font-medium tabular-nums text-primary">
              {Math.round(file.progress)}%
            </span>
          )}
        </div>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {extension.toUpperCase()} · {formatFileSize(file.size)}
        </p>
        {file.status === "uploading" ? (
          <div
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(file.progress)}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
              style={{ width: `${file.progress}%` }}
            />
          </div>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        {onMoveUp ? (
          <ActionButton icon={ArrowUp} label="Move up" onClick={onMoveUp} disabled={!canMoveUp} />
        ) : null}
        {onMoveDown ? (
          <ActionButton
            icon={ArrowDown}
            label="Move down"
            onClick={onMoveDown}
            disabled={!canMoveDown}
          />
        ) : null}
        {onReplace ? <ActionButton icon={RefreshCw} label="Replace file" onClick={onReplace} /> : null}
        <ActionButton
          icon={Trash2}
          label="Remove file"
          onClick={() => onRemove(file.id)}
          destructive
        />
      </div>
    </div>
  )
}
