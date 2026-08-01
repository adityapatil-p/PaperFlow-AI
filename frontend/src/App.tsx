import { AppViewProvider, useAppView } from "@/lib/app-view"
import { AppShell } from "@/components/layout/AppShell"
import { CreateWorkspacePage } from "@/components/workspace/CreateWorkspacePage"
import { UploadDocumentsPlaceholder } from "@/components/workspace/UploadDocumentsPlaceholder"
import { WorkspaceHome } from "@/components/workspace/WorkspaceHome"

function CurrentScreen() {
  const { view } = useAppView()

  switch (view) {
    case "create-workspace":
      return <CreateWorkspacePage />
    case "upload-documents":
      return <UploadDocumentsPlaceholder />
    default:
      return <WorkspaceHome />
  }
}

export default function App() {
  return (
    <AppViewProvider>
      <AppShell>
        <CurrentScreen />
      </AppShell>
    </AppViewProvider>
  )
}
