import { Navigate, Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { LoginPage } from "@/components/auth/LoginPage"
import { RegisterPage } from "@/components/auth/RegisterPage"
import { BlueprintPage } from "@/components/blueprint/BlueprintPage"
import { BloomMappingPage } from "@/components/bloom-mapping/BloomMappingPage"
import { GeneratePaperPage } from "@/components/generate-paper/GeneratePaperPage"
import { GeneratedPapersPage } from "@/components/generated-papers/GeneratedPapersPage"
import { GeneratedPaperEditorPage } from "@/components/generated-papers/GeneratedPaperEditorPage"
import { ObeReportsPage } from "@/components/obe-reports/ObeReportsPage"
import { QuestionBankPage } from "@/components/question-bank/QuestionBankPage"
import { PreviousPapersPage } from "@/components/workspace/PreviousPapersPage"
import { CreateWorkspacePage } from "@/components/workspace/CreateWorkspacePage"
import { UploadDocumentsPlaceholder } from "@/components/workspace/UploadDocumentsPlaceholder"
import { WorkspaceHome } from "@/components/workspace/WorkspaceHome"
import { ProfilePage } from "@/components/profile/ProfilePage"
import { ExtractionReviewPage } from "@/components/extraction/ExtractionReviewPage"

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppShell>
              <Routes>
                <Route path="/" element={<Navigate to="/workspace" replace />} />
                <Route path="/workspace" element={<WorkspaceHome />} />
                <Route path="/workspace/question-bank" element={<QuestionBankPage />} />
<Route path="/workspace/previous-papers" element={<PreviousPapersPage />} />
<Route path="/workspace/extraction/:sourcePaperId" element={<ExtractionReviewPage />} />
<Route path="/workspace/bloom-mapping" element={<BloomMappingPage />} />
                <Route path="/workspace/blueprint" element={<BlueprintPage />} />
                <Route path="/workspace/generate-paper" element={<GeneratePaperPage />} />
<Route path="/workspace/generated-papers" element={<GeneratedPapersPage />} />
<Route path="/workspace/generated-papers/:id" element={<GeneratedPaperEditorPage />} />
<Route path="/workspace/obe-reports" element={<ObeReportsPage />} />
                <Route path="/workspace/create" element={<CreateWorkspacePage />} />
                <Route
                  path="/workspace/upload-documents"
                  element={<UploadDocumentsPlaceholder />}
                />
                <Route path="/workspace/profile" element={<ProfilePage />} />
                <Route path="*" element={<Navigate to="/workspace" replace />} />
              </Routes>
            </AppShell>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
