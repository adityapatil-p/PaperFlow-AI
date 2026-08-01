import workspaceFolder from "@/assets/images/illustrations/workspace-folder.svg"
import { CreateWorkspaceForm } from "@/components/workspace/create-workspace/CreateWorkspaceForm"

export function CreateWorkspacePage() {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-10 sm:px-6 sm:py-12 lg:py-14">
      <header className="flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
        <div className="max-w-xl pt-2 sm:pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            Workspace Setup
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
            Create Subject{" "}
            <span className="bg-gradient-to-r from-foreground via-foreground to-primary/70 bg-clip-text text-transparent">
              Workspace
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg sm:leading-[1.7]">
            Create a dedicated workspace for a university subject. All syllabus,
            previous papers, question banks and generated papers will stay
            inside this workspace.
          </p>
        </div>
        <div className="relative shrink-0">
          <span
            aria-hidden="true"
            className="absolute inset-0 m-auto size-72 rounded-full bg-[radial-gradient(circle,rgb(109_93_246/0.16),transparent_70%)] blur-2xl sm:size-80"
          />
          <img
            src={workspaceFolder}
            alt=""
            aria-hidden="true"
            className="relative w-64 drop-shadow-[0_28px_48px_rgb(109_93_246/0.24)] sm:w-72 lg:w-80"
          />
        </div>
      </header>
      <CreateWorkspaceForm />
    </div>
  )
}
