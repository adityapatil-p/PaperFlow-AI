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
  marks: number
  unit?: string
  topic?: string
  bloomLevel?: string
  courseOutcome?: string
  questionType?: string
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

export async function apiUpdateQuestion(id: string, data: Partial<ApiQuestion>) {
  return request<{ success: boolean; data: { question: ApiQuestion } }>(`/api/questions/${id}`, {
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
  questionGroups?: any[]
  totalQuestions?: number
  choiceQuestions?: number
  validationErrors?: string[]
  locked?: boolean
  lockedPatternValue?: string
  lockedTotalMarks?: number
  sections?: Array<{
    id: string
    label: string
    questionType: string
    questionCount: number
    marksPerQuestion: number
    totalMarks: number
  }>
  unitDistribution?: Array<{
    unitId: string
    unitLabel: string
    marks: number
  }>
  bloomDistribution?: Array<{
    bloomLevel: string
    marks: number
  }>
  coDistribution?: Array<{
    coCode: string
    coDescription: string
    marks: number
  }>
  feasibility?: {
    items: Array<{
      requirement: string
      required: number
      available: number
      status: "ok" | "warning" | "insufficient"
    }>
    overall: "ok" | "warning" | "insufficient"
    message: string
  }
  unitDistributionEnabled?: boolean
  bloomDistributionEnabled?: boolean
  coDistributionEnabled?: boolean
  createdBy: string
  createdAt: string
  updatedAt: string
}

interface BlueprintListResponse {
  blueprints: ApiBlueprint[]
  total: number
  page: number
  limit: number
}

interface BlueprintSingleResponse {
  blueprint: ApiBlueprint
}

interface BlueprintDeleteResponse {
  message: string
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

export async function apiCreateBlueprint(data: {
  name: string
  description?: string
  subjectId: string
  totalMarks: number
  rows: Array<{
    label: string
    questionCount: number
    marksPerQuestion: number
    questionType?: string
  }>
  // Extended fields
  patternId?: string
  patternLabel?: string
  university?: string
  maximumMarks?: number
  duration?: string
  totalUnits?: number
  instructions?: string[]
  questionGroups?: any[]
  totalQuestions?: number
  choiceQuestions?: number
  validationErrors?: string[]
  locked?: boolean
  lockedPatternValue?: string
  lockedTotalMarks?: number
  sections?: Array<{
    id: string
    label: string
    questionType: string
    questionCount: number
    marksPerQuestion: number
    totalMarks: number
  }>
  unitDistribution?: Array<{
    unitId: string
    unitLabel: string
    marks: number
  }>
  bloomDistribution?: Array<{
    bloomLevel: string
    marks: number
  }>
  coDistribution?: Array<{
    coCode: string
    coDescription: string
    marks: number
  }>
  feasibility?: {
    items: Array<{
      requirement: string
      required: number
      available: number
      status: "ok" | "warning" | "insufficient"
    }>
    overall: "ok" | "warning" | "insufficient"
    message: string
  }
  unitDistributionEnabled?: boolean
  bloomDistributionEnabled?: boolean
  coDistributionEnabled?: boolean
}) {
  return request<BlueprintSingleResponse>("/api/blueprints", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function apiUpdateBlueprint(
  id: string,
  data: Partial<{
    name: string
    description: string
    subjectId: string
    totalMarks: number
    rows: Array<{
      label: string
      questionCount: number
      marksPerQuestion: number
    }>
  }>,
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
  questionId: string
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
