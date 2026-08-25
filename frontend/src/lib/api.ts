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
