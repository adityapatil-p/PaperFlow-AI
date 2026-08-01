import { useRef, useState } from "react"
import { CircleAlert, FileStack, Plus } from "lucide-react"

import papersUploadIllustration from "@/assets/images/illustrations/papers-upload.svg"
import {
  PAPERS_ACCEPT,
  PAPERS_MAX_MB,
  validateFiles,
} from "@/lib/create-workspace"
import type { UseSimulatedUploads } from "@/hooks/use-simulated-upload"
import { DropZone } from "@/components/workspace/create-workspace/DropZone"
import { FileUploadCard } from "@/components/workspace/create-workspace/FileUploadCard"
import { FormSection } from "@/components/workspace/create-workspace/FormSection"

export function PapersUploadSection({
  upload,
}: {
  upload: UseSimulatedUploads
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const addInputRef = useRef<HTMLInputElement>(null)

  const files = upload.files

  function move(id: string, delta: number) {
    const from = files.findIndex((file) => file.id === id)
    if (from < 0) return
    upload.reorder(from, from + delta)
  }

  function handleAddMore(event: React.ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(event.target.files ?? [])
    event.target.value = ""
    if (incoming.length === 0) return
    const result = validateFiles(incoming, PAPERS_ACCEPT, PAPERS_MAX_MB)
    if (result.error) {
      setError(result.error)
      return
    }
    setError(null)
    upload.add(result.valid)
  }

  function handleDragStart(index: number) {
    setDragIndex(index)
  }

  function handleDragEnter(index: number) {
    if (dragIndex === null || dragIndex === index) {
      setOverIndex(index)
      return
    }
    upload.reorder(dragIndex, index)
    setDragIndex(index)
    setOverIndex(index)
  }

  function handleDragEnd() {
    setDragIndex(null)
    setOverIndex(null)
  }

  return (
    <FormSection
      icon={FileStack}
      title="Upload Previous Year Papers"
      description="Previous papers help us learn the exam pattern and generate better questions."
    >
      <div className="space-y-4">
        <input
          ref={addInputRef}
          type="file"
          className="hidden"
          accept={PAPERS_ACCEPT.join(",")}
          multiple
          onChange={handleAddMore}
        />

        {files.length > 0 ? (
          <>
            {error ? (
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-destructive">
                <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
                {error}
              </p>
            ) : null}
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13px] text-muted-foreground">
                {files.length} {files.length === 1 ? "file" : "files"} · drag to
                reorder
              </p>
              <button
                type="button"
                onClick={() => addInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-primary outline-none transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add more
              </button>
            </div>

            <ul className="space-y-3">
              {files.map((file, index) => (
                <li
                  key={file.id}
                  onDragOver={(event) => event.preventDefault()}
                  onDragEnter={() => handleDragEnter(index)}
                  onDrop={(event) => {
                    event.preventDefault()
                    handleDragEnd()
                  }}
                >
                  <FileUploadCard
                    file={file}
                    draggable
                    isDragging={dragIndex === index}
                    isDragOver={overIndex === index && dragIndex !== index}
                    onDragStart={() => handleDragStart(index)}
                    onDragEnd={handleDragEnd}
                    onRemove={upload.remove}
                    onMoveUp={() => move(file.id, -1)}
                    onMoveDown={() => move(file.id, 1)}
                    canMoveUp={index > 0}
                    canMoveDown={index < files.length - 1}
                  />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <DropZone
            illustration={papersUploadIllustration}
            heading="Drag & drop previous year papers here"
            fileTypesText="PDF only · up to 25 MB each"
            accept={PAPERS_ACCEPT}
            maxSizeMB={PAPERS_MAX_MB}
            multiple
            onFiles={upload.add}
          />
        )}
      </div>
    </FormSection>
  )
}
