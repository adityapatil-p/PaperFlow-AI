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
import { getSubjectById, type AcademicSubject } from "@/lib/academic-subjects"

const ACTIVE_WORKSPACE_KEY = "paperflow.activeWorkspaceId"
const ACTIVE_SUBJECT_KEY = "paperflow.activeSubjectId"
const ACTIVE_PAPER_MARKS_KEY = "paperflow.activePaperMarks"

interface WorkspaceState {
  workspaces: ApiWorkspace[]
  activeWorkspace: ApiWorkspace | null
  loading: boolean
  error: string | null
  creating: boolean
  updating: boolean
  deleting: boolean
  /** Currently selected academic subject */
  activeSubject: AcademicSubject | null
  /** Year from subject selection */
  selectedYear: number | null
  /** Semester from subject selection */
  selectedSemester: number | null
  /** Subject ID from subject selection */
  selectedSubjectId: string
  /** Selected paper marks for generation */
  paperMarks: number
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
  /** Set the selected academic subject */
  setSelectedSubject: (year: number, semester: number, subjectId: string) => void
  /** Clear the selected subject */
  clearSelectedSubject: () => void
  /** Set the selected paper marks */
  setPaperMarks: (marks: number) => void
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

function readActiveSubject(): { year: number; semester: number; subjectId: string } | null {
  try {
    const stored = localStorage.getItem(ACTIVE_SUBJECT_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (parsed.year && parsed.semester && parsed.subjectId) {
        return parsed
      }
    }
  } catch {
    // ignore parse errors
  }
  return null
}

function writeActiveSubject(year: number | null, semester: number | null, subjectId: string | null) {
  try {
    if (year && semester && subjectId) {
      localStorage.setItem(ACTIVE_SUBJECT_KEY, JSON.stringify({ year, semester, subjectId }))
    } else {
      localStorage.removeItem(ACTIVE_SUBJECT_KEY)
    }
  } catch {
    // storage unavailable
  }
}

function readActivePaperMarks(): number | null {
  try {
    const stored = localStorage.getItem(ACTIVE_PAPER_MARKS_KEY)
    if (stored) {
      const parsed = Number(stored)
      if (!Number.isNaN(parsed) && parsed > 0) {
        return parsed
      }
    }
  } catch {
    // ignore parse errors
  }
  return null
}

function writeActivePaperMarks(marks: number | null) {
  try {
    if (marks && marks > 0) {
      localStorage.setItem(ACTIVE_PAPER_MARKS_KEY, String(marks))
    } else {
      localStorage.removeItem(ACTIVE_PAPER_MARKS_KEY)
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

  // Academic subject selection state
  const storedSubject = readActiveSubject()
  const [selectedYear, setSelectedYear] = useState<number | null>(storedSubject?.year ?? null)
  const [selectedSemester, setSelectedSemester] = useState<number | null>(storedSubject?.semester ?? null)
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(storedSubject?.subjectId ?? "")

  const storedPaperMarks = readActivePaperMarks()
  const [paperMarks, setPaperMarksState] = useState<number>(storedPaperMarks ?? 70)

  const activeSubject = useMemo(() => {
    if (!selectedSubjectId) return null
    return getSubjectById(selectedSubjectId) ?? null
  }, [selectedSubjectId])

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

  const setSelectedSubject = useCallback((year: number, semester: number, subjectId: string) => {
    setSelectedYear(year)
    setSelectedSemester(semester)
    setSelectedSubjectId(subjectId)
    writeActiveSubject(year, semester, subjectId)
  }, [])

  const clearSelectedSubject = useCallback(() => {
    setSelectedYear(null)
    setSelectedSemester(null)
    setSelectedSubjectId("")
    writeActiveSubject(null, null, null)
  }, [])

  const setPaperMarks = useCallback((marks: number) => {
    setPaperMarksState(marks)
    writeActivePaperMarks(marks)
  }, [])

  const value = useMemo(
    () => ({
      workspaces,
      activeWorkspace,
      loading,
      error,
      creating,
      updating,
      deleting,
      activeSubject,
      selectedYear,
      selectedSemester,
      selectedSubjectId,
      paperMarks,
      createWorkspace,
      updateWorkspace,
      deleteWorkspace: deleteWorkspaceFn,
      selectWorkspace,
      refreshWorkspaces,
      clearError,
      setSelectedSubject,
      clearSelectedSubject,
      setPaperMarks,
    }),
    [
      workspaces,
      activeWorkspace,
      loading,
      error,
      creating,
      updating,
      deleting,
      activeSubject,
      selectedYear,
      selectedSemester,
      selectedSubjectId,
      paperMarks,
      createWorkspace,
      updateWorkspace,
      deleteWorkspaceFn,
      selectWorkspace,
      refreshWorkspaces,
      clearError,
      setSelectedSubject,
      clearSelectedSubject,
      setPaperMarks,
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
