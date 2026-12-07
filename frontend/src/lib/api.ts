import type { Blueprint } from "@/lib/blueprint"
import type { PaperQuestionGroup } from "@/lib/generate-paper"

const API_BASE = import.meta.env.VITE_API_URL ?? ""

let _token: string | null = null

export function setToken(token: string | null) {
  _token = token
}

export function getStoredToken(): string | null {
  return _token
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) ?? {}),
  }

  if (_token) {
    headers["Authorization"] = `Bearer ${_token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const body = await res.json()

  if (!res.ok || body.success === false) {
    throw new ApiError(body.message ?? "Something went wrong", res.status)
  }

  return body.data as T
}

/* ── Auth ── */

export interface AuthUser {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  updatedAt: string
}

interface AuthResponse {
  user: AuthUser
  token: string
}

interface MeResponse {
  user: AuthUser
}

export async function apiRegister(name: string, email: string, password: string) {
  return request<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  })
}

export async function apiLogin(email: string, password: string) {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
}

export async function apiGoogleLogin(credential: string) {
  return request<AuthResponse>("/api/auth/google", {
    method: "POST",
    body: JSON.stringify({ credential }),
  })
}

export async function apiGetMe() {
  return request<MeResponse>("/api/auth/me")
}

export async function apiUpdateProfile(name: string, email: string) {
  return request<MeResponse>("/api/auth/profile", {
    method: "PUT",
    body: JSON.stringify({ name, email }),
  })
}

export async function apiChangePassword(currentPassword: string, newPassword: string, confirmPassword: string) {
  return request<{ message: string }>("/api/auth/password", {
    method: "PUT",
    body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
  })
}

/* ── Questions ── */

export interface ApiQuestion {
  _id: string
  questionText: string
  subjectId: string
  modelAnswer?: string
  marks: number
  difficulty?: "easy" | "medium" | "hard"
  unit?: string
  topic?: string
  bloomLevel?: string
  courseOutcome?: string
  questionType?: string
  keywords?: string[]
  questionNumber?: string
  sourcePaperId?: string | null
  sourceInstitution?: string
  sourceExamType?: string
  sourceSession?: string
  sourceYear?: number | null
  sourcePage?: string
  extractionStatus?: string
  reviewStatus?: string
  createdAt?: string
  updatedAt?: string
  // AI suggestion fields
  aiSuggestedBloom?: string
  aiBloomConfidence?: number
  aiBloomRationale?: string
  aiSuggestedCO?: string
  aiCOConfidence?: number
  aiCORationale?: string
  aiReviewStatus?: string
  aiProcessedAt?: string
  aiProvider?: string
  aiModel?: string
  aiPromptTokens?: number
  aiCompletionTokens?: number
  aiTotalTokens?: number
  aiEstimatedCost?: number | null
}

export interface ApiQuestionInput {
  questionText: string
  modelAnswer?: string
  subjectId: string
  marks: number
  difficulty?: "easy" | "medium" | "hard"
  unit?: string
  topic?: string
  bloomLevel?: "Unclassified" | "Remember" | "Understand" | "Apply" | "Analyze" | "Evaluate" | "Create"
  courseOutcome?: string
  questionType?: "MCQ" | "Short Answer" | "Long Answer" | "Essay" | "Problem Solving" | "Numerical" | "True / False" | "Fill in the Blank" | "Case Study" | "Diagram" | "Derivation" | "Proof" | "Programming" | "Other"
  keywords?: string[]
  questionNumber?: string
  sourcePaperId?: string | null
  sourceInstitution?: string
  sourceExamType?: string
  sourceSession?: string
  sourceYear?: number | null
  sourcePage?: string
  extractionStatus?: "Manual" | "Extracted" | "Verified"
  reviewStatus?: "Pending" | "Reviewed" | "Approved" | "Rejected"
}

interface QuestionListResponse {
  questions: ApiQuestion[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export async function apiGetQuestions(params?: { subjectId?: string; page?: number; limit?: number; search?: string }) {
  const searchParams = new URLSearchParams()
  if (params?.subjectId) searchParams.set("subjectId", params.subjectId)
  if (params?.page) searchParams.set("page", String(params.page))
  if (params?.limit) searchParams.set("limit", String(params.limit))
  if (params?.search) searchParams.set("search", params.search)
  const query = searchParams.toString()
  return request<QuestionListResponse>(`/api/questions${query ? `?${query}` : ""}`)
}

export async function apiGetSharedQuestions(params?: { subjectId?: string; page?: number; limit?: number }) {
  const searchParams = new URLSearchParams()
  if (params?.subjectId) searchParams.set("subjectId", params.subjectId)
  if (params?.page) searchParams.set("page", String(params.page))
  if (params?.limit) searchParams.set("limit", String(params.limit))
  const query = searchParams.toString()
  return request<QuestionListResponse>(`/api/questions/shared${query ? `?${query}` : ""}`)
}

export async function apiCreateQuestion(data: ApiQuestionInput) {
  return request<{ question: ApiQuestion }>("/api/questions", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function apiUpdateQuestion(id: string, data: Partial<ApiQuestionInput>) {
  return request<{ question: ApiQuestion }>(`/api/questions/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export async function apiBulkApproveVerify(subjectId: string, sourcePaperId?: string) {
  return request<{ success: boolean; data: { matchedCount: number; modifiedCount: number } }>(
    "/api/questions/bulk-approve-verify",
    {
      method: "POST",
      body: JSON.stringify({ subjectId, sourcePaperId }),
    }
  )
}

/* ── Workspaces ── */

export interface ApiWorkspace {
  _id: string
  name: string
  description: string
  owner: string
  subject: string
  course: string
  branch: string
  semester: string
  examType: string
  totalMarks: number
  difficulty: string
  units: string[]
  createdAt: string
  updatedAt: string
}

interface WorkspaceListResponse {
  workspaces: ApiWorkspace[]
}

interface WorkspaceSingleResponse {
  workspace: ApiWorkspace
}

interface WorkspaceDeleteResponse {
  message: string
}

export async function apiGetWorkspaces() {
  return request<WorkspaceListResponse>("/api/workspaces")
}

export async function apiGetWorkspace(id: string) {
  return request<WorkspaceSingleResponse>(`/api/workspaces/${id}`)
}

export async function apiCreateWorkspace(data: {
  name: string
  description?: string
  subject?: string
  course?: string
  branch?: string
  semester?: string
  examType?: string
  totalMarks?: number
  difficulty?: string
  units?: string[]
}) {
  return request<WorkspaceSingleResponse>("/api/workspaces", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function apiUpdateWorkspace(
  id: string,
  data: Partial<{
    name: string
    description: string
    subject: string
    course: string
    branch: string
    semester: string
    examType: string
    totalMarks: number
    difficulty: string
    units: string[]
  }>,
) {
  return request<WorkspaceSingleResponse>(`/api/workspaces/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export async function apiDeleteWorkspace(id: string) {
  return request<WorkspaceDeleteResponse>(`/api/workspaces/${id}`, {
    method: "DELETE",
  })
}

/* ── Blueprints ── */

export interface ApiBlueprint {
  _id: string
  name: string
  description: string
  subjectId: string
  totalMarks: number
  rows: Array<{
    _id: string
    label: string
    questionCount: number
    marksPerQuestion: number
    totalMarks: number
    questionType?: string
  }>
  calculatedTotal: number
  isValid: boolean
  // Extended fields
  patternId?: string
  patternLabel?: string
  university?: string
  maximumMarks?: number
  duration?: string
  totalUnits?: number
  instructions?: string[]
  questionGroups?: Blueprint["questionGroups"]
  totalQuestions?: number
  choiceQuestions?: number
  validationErrors?: string[]
  locked?: boolean
  lockedPatternValue?: string
  lockedTotalMarks?: number
  sections?: Blueprint["sections"]
  unitDistribution?: Blueprint["unitDistribution"]
  bloomDistribution?: Blueprint["bloomDistribution"]
  coDistribution?: Blueprint["coDistribution"]
  feasibility?: Blueprint["feasibility"]
  unitDistributionEnabled?: boolean
  bloomDistributionEnabled?: boolean
  coDistributionEnabled?: boolean
  createdBy: string
  createdAt: string
  updatedAt: string
}

interface BlueprintListResponse {
  blueprints: ApiBlueprint[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

interface BlueprintSingleResponse {
  blueprint: ApiBlueprint
}

interface BlueprintDeleteResponse {
  message: string
}

export type ApiBlueprintInput = Omit<
  ApiBlueprint,
  "_id" | "rows" | "calculatedTotal" | "isValid" | "createdBy" | "createdAt" | "updatedAt"
> & {
  rows: Array<Pick<ApiBlueprint["rows"][number], "label" | "questionCount" | "marksPerQuestion" | "questionType">>
}

export async function apiGetBlueprints(params?: { subjectId?: string; page?: number; limit?: number }) {
  const searchParams = new URLSearchParams()
  if (params?.subjectId) searchParams.set("subjectId", params.subjectId)
  if (params?.page) searchParams.set("page", String(params.page))
  if (params?.limit) searchParams.set("limit", String(params.limit))
  const query = searchParams.toString()
  return request<BlueprintListResponse>(`/api/blueprints${query ? `?${query}` : ""}`)
}

export async function apiGetBlueprint(id: string) {
  return request<BlueprintSingleResponse>(`/api/blueprints/${id}`)
}

export async function apiCreateBlueprint(data: ApiBlueprintInput) {
  return request<BlueprintSingleResponse>("/api/blueprints", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function apiUpdateBlueprint(
  id: string,
  data: Partial<ApiBlueprintInput>,
) {
  return request<BlueprintSingleResponse>(`/api/blueprints/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export async function apiDeleteBlueprint(id: string) {
  return request<BlueprintDeleteResponse>(`/api/blueprints/${id}`, {
    method: "DELETE",
  })
}

/* ── Extraction ── */

export interface ExtractionResult {
  success: boolean
  questions: Array<{
    questionNumber?: string
    questionText: string
    marks?: number
    unit?: string
    bloomLevel?: string
    courseOutcome?: string
    questionType?: string
    sourcePage?: number
  }>
  totalQuestions: number
  extractedCount: number
  pages: number
  requiresOcr?: boolean
  error?: string
}

export interface ExtractionStatusData {
  sourcePaperId: string
  totalQuestions: number
  extractedCount: number
  pendingReview: number
  reviewedCount: number
  approvedCount: number
  questions: Array<{
    questionNumber: string
    extractionStatus: string
    reviewStatus: string
    marks: number
    sourcePage: number
    createdAt: string
  }>
}

export async function apiExtractQuestions(sourcePaperId: string, pdfFile: File) {
  const formData = new FormData()
  formData.append("pdf", pdfFile)
  formData.append("sourcePaperId", sourcePaperId)

  const res = await fetch(`${API_BASE}/api/extraction/extract`, {
    method: "POST",
    headers: _token ? { Authorization: `Bearer ${_token}` } : {},
    body: formData,
  })

  const body = await res.json()

  if (!res.ok || body.success === false) {
    throw new ApiError(body.message ?? "Extraction failed", res.status)
  }

  return body.data as ExtractionResult
}

export async function apiGetExtractionStatus(sourcePaperId: string): Promise<ExtractionStatusData> {
  return request<ExtractionStatusData>(`/api/extraction/status/${encodeURIComponent(sourcePaperId)}`)
}

/* ── OBE ── */

export interface ObeQuestionData {
  _id: string
  questionText: string
  subjectId: string
  sourcePaperId: string | null
  marks: number
  unit: string
  topic: string
  bloomLevel: string
  courseOutcome: string
  questionType: string
  reviewStatus: string
  extractionStatus: string
}

export interface ObeQuestionsResponse {
  questions: ObeQuestionData[]
  dataQuality: {
    total: number
    approvedVerified: number
    excludedDraftOrUnverified: number
    unmappedCO: number
    unclassifiedBloom: number
    missingMarks: number
  }
}

export async function apiGetObeQuestions(
  subjectId: string,
  filters?: { sourcePaperId?: string; unit?: string; bloomLevel?: string; courseOutcome?: string }
): Promise<ObeQuestionsResponse> {
  const searchParams = new URLSearchParams()
  searchParams.set("subjectId", subjectId)
  if (filters?.sourcePaperId) searchParams.set("sourcePaperId", filters.sourcePaperId)
  if (filters?.unit) searchParams.set("unit", filters.unit)
  if (filters?.bloomLevel) searchParams.set("bloomLevel", filters.bloomLevel)
  if (filters?.courseOutcome) searchParams.set("courseOutcome", filters.courseOutcome)
  const query = searchParams.toString()
  return request<ObeQuestionsResponse>(`/api/obe/questions?${query}`)
}

export interface ObeGeneratedPaper {
  _id: string
  id: string
  title: string
  subjectId: string
  courseCode: string
  examType: string
  session: string
  year: string
  sourceUrl: string
  institution: string
  verified: boolean
  questionCount: number
  totalMarks: number
  questions: Array<{
    _id?: string
    questionText?: string
    marks?: number
    unit?: string
    bloomLevel?: string
    courseOutcome?: string
    questionType?: string
  }>
  createdAt: string
  updatedAt: string
}

export interface ObeGeneratedPapersResponse {
  papers: ObeGeneratedPaper[]
}

export async function apiGetObeGeneratedPapers(subjectId: string): Promise<ObeGeneratedPapersResponse> {
  return request<ObeGeneratedPapersResponse>(`/api/obe/generated-papers?subjectId=${encodeURIComponent(subjectId)}`)
}

/* ── Generated Papers ── */

export interface GeneratedPaperQuestion {
  questionId?: string
  text: string
  marks: number
  unit: string
  bloomLevel: string
  courseOutcome: string
}

export interface GeneratedPaperData {
  _id: string
  set: string
  subjectId: string
  blueprintId: string
  totalMarks: number
  questions: GeneratedPaperQuestion[]
  questionGroups?: PaperQuestionGroup[]
  generatedBy: string
  generatedAt: string
  createdAt: string
  updatedAt: string
}

export interface GeneratedPaperCreatePayload {
  set: string
  subjectId: string
  blueprintId: string
  totalMarks: number
  questions: GeneratedPaperQuestion[]
  questionGroups?: PaperQuestionGroup[]
}

export async function apiCreateGeneratedPaper(payload: GeneratedPaperCreatePayload) {
  return request<{ paper: GeneratedPaperData }>("/api/generated-papers", {
    method: "POST",
    body: JSON.stringify(payload),
  })
}

export async function apiUpdateGeneratedPaper(id: string, payload: Partial<GeneratedPaperCreatePayload>) {
  return request<{ paper: GeneratedPaperData }>(`/api/generated-papers/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  })
}

export async function apiListGeneratedPapers(subjectId?: string) {
  const query = subjectId ? `?subjectId=${encodeURIComponent(subjectId)}` : ""
  return request<{ papers: GeneratedPaperData[] }>(`/api/generated-papers${query}`)
}

export async function apiGetGeneratedPaper(id: string) {
  return request<{ paper: GeneratedPaperData }>(`/api/generated-papers/${id}`)
}

/* ── AI ── */

export interface AiBloomSuggestion {
  bloomLevel: string
  rationale: string
  confidence: number
  detectedVerbs: string[]
  provider: string
  model: string
}

export interface AiCoSuggestion {
  coCode: string
  rationale: string
  confidence: number
  provider: string
  model: string
}

export async function apiClassifyBloom(questionText: string, subjectId: string, unit?: string) {
  return request<AiBloomSuggestion>("/api/ai/classify-bloom", {
    method: "POST",
    body: JSON.stringify({ questionText, subjectId, unit }),
  })
}

export async function apiMapCourseOutcome(questionText: string, subjectId: string, courseOutcomes: Array<{ code: string; description: string }>) {
  return request<AiCoSuggestion>("/api/ai/map-co", {
    method: "POST",
    body: JSON.stringify({ questionText, subjectId, courseOutcomes }),
  })
}

export interface AiGeneratedQuestion {
  questionText: string
  marks: number
  unit: string
  bloomLevel: string
  difficulty?: "easy" | "medium" | "hard"
  courseOutcome: string
  questionType: string
  subQuestions: Array<{ label: string; text: string; marks: number }>
  rationale: string
}

export interface AiGenerateQuestionsResult {
  questions: AiGeneratedQuestion[]
  provider: string
  model: string
  tokenUsage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
}

export interface AIBatchClassifyRequest {
  subjectId: string
  questionIds?: string[]
  filter?: {
    unmappedBloom?: boolean
    unmappedCO?: boolean
    unprocessedAI?: boolean
    reviewStatus?: string
  }
}

export interface AIBatchResult {
  questionId: string
  success: boolean
  bloom?: {
    suggestedBloom: string
    confidence: number
    rationale: string
    detectedVerbs: string[]
    provider: string
    model: string
  }
  co?: {
    suggestedCO: string
    confidence: number
    rationale: string
    provider: string
    model: string
  }
  errors?: Array<{ type: string; message: string }>
  tokenUsage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
    model: string
    provider: string
  }
}

export interface AIBatchClassifyResponse {
  subjectId: string
  subjectName: string
  totalMatched: number
  processed: number
  failed: number
  results: AIBatchResult[]
}

export interface AISuggestion {
  _id: string
  questionText: string
  bloomLevel: string
  courseOutcome: string
  aiSuggestedBloom: string
  aiBloomConfidence: number
  aiBloomRationale: string
  aiSuggestedCO: string
  aiCOConfidence: number
  aiCORationale: string
  aiReviewStatus: string
  aiProcessedAt: string
}

export interface AISuggestionsResponse {
  questions: AISuggestion[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface AIReviewRequest {
  bloomAction?: "accept" | "reject" | "modify"
  coAction?: "accept" | "reject" | "modify"
  customBloom?: string
  customCO?: string
}

export async function apiBatchClassifyQuestions(data: AIBatchClassifyRequest) {
  return request<AIBatchClassifyResponse>("/api/ai/batch/batch-classify", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function apiGetAISuggestions(subjectId: string, params?: { status?: string; limit?: number; page?: number }) {
  const searchParams = new URLSearchParams()
  if (params?.status) searchParams.set("status", params.status)
  if (params?.limit) searchParams.set("limit", String(params.limit))
  if (params?.page) searchParams.set("page", String(params.page))
  const query = searchParams.toString()
  return request<AISuggestionsResponse>(`/api/ai/batch/suggestions?subjectId=${encodeURIComponent(subjectId)}${query ? `&${query}` : ""}`)
}

export async function apiReviewAISuggestion(questionId: string, data: AIReviewRequest) {
  return request<{ question: any }>(`/api/ai/batch/suggestions/${questionId}/review`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export async function apiGenerateQuestions(params: {
  subjectId: string
  blueprintId: string
  unit: string
  questionType: string
  marks: number
  bloomLevel: string
  difficulty: "easy" | "medium" | "hard"
  courseOutcome?: string
  count: number
  syllabusContext?: string
  coOptions?: Array<{ code: string; description: string }>
}) {
  return request<AiGenerateQuestionsResult>("/api/ai/generate-questions", {
    method: "POST",
    body: JSON.stringify(params),
  })
}
