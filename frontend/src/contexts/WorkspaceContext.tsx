import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { ApiWorkspace } from "@/lib/api"
import {
  apiGetWorkspaces,
  apiCreateWorkspace,
  apiUpdateWorkspace,
  apiDeleteWorkspace,
  ApiError,
} from "@/lib/api"
import { useAuth } from "@/contexts/AuthContext"

const ACTIVE_WORKSPACE_KEY = "paperflow.activeWorkspaceId"

interface WorkspaceState {
  workspaces: ApiWorkspace[]
  activeWorkspace: ApiWorkspace | null
  loading: boolean
  error: string | null
  creating: boolean
  updating: boolean
  deleting: boolean
  createWorkspace: (data: {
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
  }) => Promise<ApiWorkspace>
  updateWorkspace: (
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
  ) => Promise<ApiWorkspace>
  deleteWorkspace: (id: string) => Promise<void>
  selectWorkspace: (id: string) => void
  refreshWorkspaces: () => Promise<void>
  clearError: () => void
}

const WorkspaceContext = createContext<WorkspaceState | null>(null)

function readActiveId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_WORKSPACE_KEY)
  } catch {
    return null
  }
}

function writeActiveId(id: string | null) {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_WORKSPACE_KEY, id)
    } else {
      localStorage.removeItem(ACTIVE_WORKSPACE_KEY)
    }
  } catch {
    // storage unavailable
  }
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [workspaces, setWorkspaces] = useState<ApiWorkspace[]>([])
  const [activeWorkspace, setActiveWorkspace] = useState<ApiWorkspace | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const refreshWorkspaces = useCallback(async () => {
    if (!user) {
      setWorkspaces([])
      setActiveWorkspace(null)
      setLoading(false)
      return
    }
    try {
      setLoading(true)
      setError(null)
      const { workspaces: list } = await apiGetWorkspaces()
      setWorkspaces(list)

      const storedId = readActiveId()
      const found = storedId ? list.find((w) => w._id === storedId) ?? null : null
      setActiveWorkspace(found ?? list[0] ?? null)

      if (found ?? list[0]) {
        writeActiveId((found ?? list[0])!._id)
      }
    } catch {
      setError("Failed to load workspaces")
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    refreshWorkspaces()
  }, [refreshWorkspaces])

  const selectWorkspace = useCallback((id: string) => {
    writeActiveId(id)
  }, [])

  const createWorkspace = useCallback(
    async (data: Parameters<typeof apiCreateWorkspace>[0]) => {
      setCreating(true)
      setError(null)
      try {
        const { workspace } = await apiCreateWorkspace(data)
        setWorkspaces((prev) => [workspace, ...prev])
        setActiveWorkspace(workspace)
        writeActiveId(workspace._id)
        return workspace
      } catch (err) {
        const message =
          err instanceof ApiError ? err.message : "Failed to create workspace"
        setError(message)
        throw err
      } finally {
        setCreating(false)
      }
    },
    [],
  )

  const updateWorkspace = useCallback(
    async (
      id: string,
      data: Parameters<typeof apiUpdateWorkspace>[1],
    ) => {
      setUpdating(true)
      setError(null)
      try {
        const { workspace } = await apiUpdateWorkspace(id, data)
        setWorkspaces((prev) =>
          prev.map((w) => (w._id === id ? workspace : w)),
        )
        setActiveWorkspace((prev) =>
          prev?._id === id ? workspace : prev,
        )
        return workspace
      } catch (err) {
        const message =
          err instanceof ApiError ? err.message : "Failed to update workspace"
        setError(message)
        throw err
      } finally {
        setUpdating(false)
      }
    },
    [],
  )

  const deleteWorkspaceFn = useCallback(
    async (id: string) => {
      setDeleting(true)
      setError(null)
      try {
        await apiDeleteWorkspace(id)
        setWorkspaces((prev) => prev.filter((w) => w._id !== id))
        setActiveWorkspace((prev) => {
          if (prev?._id === id) {
            const remaining = workspaces.filter((w) => w._id !== id)
            const next = remaining[0] ?? null
            writeActiveId(next?._id ?? null)
            return next
          }
          return prev
        })
      } catch (err) {
        const message =
          err instanceof ApiError ? err.message : "Failed to delete workspace"
        setError(message)
        throw err
      } finally {
        setDeleting(false)
      }
    },
    [workspaces],
  )

  const clearError = useCallback(() => setError(null), [])

  const value = useMemo(
    () => ({
      workspaces,
      activeWorkspace,
      loading,
      error,
      creating,
      updating,
      deleting,
      createWorkspace,
      updateWorkspace,
      deleteWorkspace: deleteWorkspaceFn,
      selectWorkspace,
      refreshWorkspaces,
      clearError,
    }),
    [
      workspaces,
      activeWorkspace,
      loading,
      error,
      creating,
      updating,
      deleting,
      createWorkspace,
      updateWorkspace,
      deleteWorkspaceFn,
      selectWorkspace,
      refreshWorkspaces,
      clearError,
    ],
  )

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) throw new Error("useWorkspace must be used within WorkspaceProvider")
  return ctx
}
