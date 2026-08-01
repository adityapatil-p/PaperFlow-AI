import { CreateWorkspaceForm } from "@/components/workspace/create-workspace/CreateWorkspaceForm"

export function CreateWorkspacePage() {
  return (
    <div className="mx-auto w-full max-w-[900px] px-4 py-10 sm:px-6 sm:py-12 lg:py-14">
      <header className="pt-2 sm:pt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Workspace Setup
        </p>
        <h1 className="mt-4 text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl">
          Create Subject Workspace
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:leading-[1.7]">
          Create a dedicated workspace for a university subject. All syllabus,
          previous papers, question banks and generated papers will stay inside
          this workspace.
        </p>
      </header>
      <CreateWorkspaceForm />
    </div>
  )
}
