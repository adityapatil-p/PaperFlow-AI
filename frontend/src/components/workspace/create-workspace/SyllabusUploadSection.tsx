import { useRef } from "react"
import { BookOpenCheck } from "lucide-react"

import syllabusUploadIllustration from "@/assets/images/illustrations/syllabus-upload.svg"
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

  function handleReplace(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0]
    event.target.value = ""
    if (!picked || !file) return
    const result = validateFiles([picked], SYLLABUS_ACCEPT, SYLLABUS_MAX_MB)
    if (result.error || result.valid.length === 0) return
    upload.replace(file.id, result.valid[0])
  }

  return (
    <FormSection
      icon={BookOpenCheck}
      title="Upload Syllabus"
      description="Add the official syllabus so we understand the course structure."
    >
      <input
        ref={replaceInputRef}
        type="file"
        className="hidden"
        accept={SYLLABUS_ACCEPT.join(",")}
        onChange={handleReplace}
      />
      {file ? (
        <FileUploadCard
          file={file}
          onRemove={upload.remove}
          onReplace={() => replaceInputRef.current?.click()}
        />
      ) : (
        <DropZone
          illustration={syllabusUploadIllustration}
          heading="Drag & drop your syllabus here"
          fileTypesText="PDF or DOCX · up to 25 MB"
          accept={SYLLABUS_ACCEPT}
          maxSizeMB={SYLLABUS_MAX_MB}
          multiple={false}
          onFiles={upload.set}
        />
      )}
    </FormSection>
  )
}
