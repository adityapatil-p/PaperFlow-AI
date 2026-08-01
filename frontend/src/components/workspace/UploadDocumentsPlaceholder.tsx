import uploadCloud from "@/assets/images/illustrations/upload-cloud.svg"

export function UploadDocumentsPlaceholder() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-24 text-center sm:py-32">
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute inset-0 m-auto size-44 rounded-full bg-[radial-gradient(circle,rgb(59_130_246/0.1),transparent_70%)] blur-2xl"
        />
        <img
          src={uploadCloud}
          alt=""
          aria-hidden="true"
          className="relative size-32 sm:size-36"
        />
      </div>
      <h1 className="mt-8 text-3xl font-bold tracking-tight text-foreground">
        Upload Documents
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        Your workspace is ready. The next step — uploading your syllabus and
        previous year papers — ships in the next milestone.
      </p>
    </div>
  )
}
