import { useRef, useState } from "react"
import { CircleAlert, FileUp } from "lucide-react"

import { validateFiles } from "@/lib/create-workspace"
import { cn } from "@/lib/utils"

export function DropZone({
  illustration,
  heading,
  fileTypesText,
  accept,
  maxSizeMB,
  multiple = true,
  disabled,
  onFiles,
}: {
  illustration: string
  heading: string
  fileTypesText: string
  accept: string[]
  maxSizeMB: number
  multiple?: boolean
  disabled?: boolean
  onFiles: (files: File[]) => void
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function emitFiles(fileList: FileList | null) {
    if (!fileList) return
    const result = validateFiles(Array.from(fileList), accept, maxSizeMB)
    if (result.error) {
      setError(result.error)
      return
    }
    setError(null)
    onFiles(result.valid)
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={accept.join(",")}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => {
          emitFiles(event.target.files)
          event.target.value = ""
        }}
      />
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={heading}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)
          emitFiles(event.dataTransfer.files)
        }}
        className={cn(
          "group flex cursor-pointer flex-col items-center justify-center gap-3.5 rounded-2xl border-2 border-dashed border-border bg-muted/30 px-6 py-12 text-center outline-none transition-all duration-300 select-none",
          "hover:border-primary/30 hover:bg-primary/[0.03] focus-visible:ring-2 focus-visible:ring-ring/50",
          isDragging && "scale-[0.99] border-primary/50 bg-primary/[0.05]",
          disabled && "pointer-events-none cursor-not-allowed opacity-60",
        )}
      >
        <img
          src={illustration}
          alt=""
          aria-hidden="true"
          className={cn(
            "size-28 transition-transform duration-300 group-hover:scale-105",
            isDragging && "scale-110",
          )}
        />
        <p className="mt-1 text-[15px] font-semibold tracking-tight text-foreground">
          {heading}
        </p>
        <p className="text-xs text-muted-foreground">or</p>
        <span className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-secondary px-4 text-sm font-medium text-secondary-foreground shadow-sm transition-colors group-hover:bg-secondary/80">
          <FileUp className="size-3.5" aria-hidden="true" />
          Browse files
        </span>
        <p className="text-[11px] text-muted-foreground/80">{fileTypesText}</p>
      </div>
      {error ? (
        <p className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-destructive">
          <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  )
}
