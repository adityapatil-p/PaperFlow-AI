import { Navigate, Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { BlueprintPage } from "@/components/blueprint/BlueprintPage"
import { BloomMappingPage } from "@/components/bloom-mapping/BloomMappingPage"
import { GeneratePaperPage } from "@/components/generate-paper/GeneratePaperPage"
import { GeneratedPapersPage } from "@/components/generated-papers/GeneratedPapersPage"
import { ObeReportsPage } from "@/components/obe-reports/ObeReportsPage"
import { QuestionBankPage } from "@/components/question-bank/QuestionBankPage"
import { CreateWorkspacePage } from "@/components/workspace/CreateWorkspacePage"
import { UploadDocumentsPlaceholder } from "@/components/workspace/UploadDocumentsPlaceholder"
import { WorkspaceHome } from "@/components/workspace/WorkspaceHome"

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/workspace" replace />} />
        <Route path="/workspace" element={<WorkspaceHome />} />
        <Route path="/workspace/question-bank" element={<QuestionBankPage />} />
        <Route path="/workspace/bloom-mapping" element={<BloomMappingPage />} />
        <Route path="/workspace/blueprint" element={<BlueprintPage />} />
        <Route path="/workspace/generate-paper" element={<GeneratePaperPage />} />
        <Route path="/workspace/generated-papers" element={<GeneratedPapersPage />} />
        <Route path="/workspace/obe-reports" element={<ObeReportsPage />} />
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
