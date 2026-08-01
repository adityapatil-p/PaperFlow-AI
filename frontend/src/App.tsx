import { Navigate, Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { CreateWorkspacePage } from "@/components/workspace/CreateWorkspacePage"
import { UploadDocumentsPlaceholder } from "@/components/workspace/UploadDocumentsPlaceholder"
import { WorkspaceHome } from "@/components/workspace/WorkspaceHome"

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/workspace" replace />} />
        <Route path="/workspace" element={<WorkspaceHome />} />
        <Route path="/workspace/create" element={<CreateWorkspacePage />} />
        <Route
          path="/workspace/upload-documents"
          element={<UploadDocumentsPlaceholder />}
        />
        <Route path="*" element={<Navigate to="/workspace" replace />} />
      </Routes>
    </AppShell>
  )
}
