import { useRef, useState } from "react"
import { BookOpenCheck, CircleAlert } from "lucide-react"

import syllabusUpload from "@/assets/images/illustrations/syllabus-upload.svg"
import uploadSuccess from "@/assets/images/illustrations/upload-success.svg"
import {
  SYLLABUS_ACCEPT,
  SYLLABUS_MAX_MB,
  validateFiles,
} from "@/lib/create-workspace"
import type { UseSimulatedUploads } from "@/hooks/use-simulated-upload"
import { DropZone } from "@/components/workspace/create-workspace/DropZone"
import { FileUploadCard } from "@/components/workspace/create-workspace/FileUploadCard"
import { FormSection } from "@/components/workspace/create-workspace/FormSection"

export function SyllabusUploadSection({
  upload,
}: {
  upload: UseSimulatedUploads
}) {
  const file = upload.files[0] ?? null
  const replaceInputRef = useRef<HTMLInputElement>(null)
  const [replaceError, setReplaceError] = useState<string | null>(null)

  function handleReplace(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0]
    event.target.value = ""
    if (!picked || !file) return
    const result = validateFiles([picked], SYLLABUS_ACCEPT, SYLLABUS_MAX_MB)
    if (result.error || result.valid.length === 0) {
      setReplaceError(
        result.error ??
          `Only ${SYLLABUS_ACCEPT.join(", ")} files up to ${SYLLABUS_MAX_MB} MB are supported.`,
      )
      return
    }
    setReplaceError(null)
    upload.replace(file.id, result.valid[0])
  }

  return (
    <FormSection
      icon={BookOpenCheck}
      step="02"
      title="Upload Syllabus"
      description="Add the official syllabus so we understand the course structure."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <DropZone
          illustration={syllabusUpload}
          heading="Drag & drop your syllabus here"
          fileTypesText="PDF or DOCX · up to 25 MB"
          accept={SYLLABUS_ACCEPT}
          maxSizeMB={SYLLABUS_MAX_MB}
          multiple={false}
          onFiles={upload.set}
        />

        <input
          ref={replaceInputRef}
          type="file"
          className="hidden"
          accept={SYLLABUS_ACCEPT.join(",")}
          onChange={handleReplace}
        />

        <div className="flex min-h-[260px] flex-col justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-5">
          {file ? (
            <>
              <FileUploadCard
                file={file}
                onRemove={upload.remove}
                onReplace={() => replaceInputRef.current?.click()}
              />
              {replaceError ? (
                <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-destructive">
                  <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
                  {replaceError}
                </p>
              ) : null}
            </>
          ) : (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <img
                src={uploadSuccess}
                alt=""
                aria-hidden="true"
                className="size-28"
              />
              <div>
                <p className="text-sm font-semibold tracking-tight text-foreground">
                  No syllabus uploaded yet
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Your file preview with progress, replace and remove actions
                  will appear here.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </FormSection>
  )
}
