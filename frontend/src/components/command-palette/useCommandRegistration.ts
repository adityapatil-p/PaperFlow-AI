import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import {
  LayoutGrid,
  Database,
  ScrollText,
  FileCheck2,
  FilePlus2,
  Files,
  Brain,
  GraduationCap,
  User,
  LogOut,
  Plus,
  Upload,
} from "lucide-react"
import { registerCommand, unregisterCommand, type Command } from "./command-registry"

interface CommandDefinition extends Omit<Command, "action"> {
  path: string
}

const navigationCommands: CommandDefinition[] = [
  {
    id: "nav-workspace",
    label: "Go to Workspace",
    description: "Subject workspace home",
    keywords: ["workspace", "home", "dashboard"],
    group: "navigation",
    icon: LayoutGrid,
    shortcut: "G W",
    path: "/workspace",
  },
  {
    id: "nav-question-bank",
    label: "Go to Question Bank",
    description: "Browse and manage questions",
    keywords: ["question", "bank", "questions", "browse"],
    group: "navigation",
    icon: Database,
    shortcut: "G Q",
    path: "/workspace/question-bank",
  },
  {
    id: "nav-previous-papers",
    label: "Go to Previous Papers",
    description: "Past exam papers archive",
    keywords: ["previous", "papers", "past", "exam", "archive"],
    group: "navigation",
    icon: ScrollText,
    shortcut: "G P",
    path: "/workspace/previous-papers",
  },
  {
    id: "nav-blueprint",
    label: "Go to Blueprint",
    description: "Structure sections and marks",
    keywords: ["blueprint", "structure", "marks", "sections"],
    group: "navigation",
    icon: FileCheck2,
    shortcut: "G B",
    path: "/workspace/blueprint",
  },
  {
    id: "nav-generate-paper",
    label: "Go to Generate Paper",
    description: "Create a new question paper",
    keywords: ["generate", "paper", "create", "question paper"],
    group: "navigation",
    icon: FilePlus2,
    shortcut: "G G",
    path: "/workspace/generate-paper",
  },
  {
    id: "nav-generated-papers",
    label: "Go to Generated Papers",
    description: "Review and export papers",
    keywords: ["generated", "papers", "review", "export"],
    group: "navigation",
    icon: Files,
    shortcut: "G R",
    path: "/workspace/generated-papers",
  },
  {
    id: "nav-bloom-mapping",
    label: "Go to Bloom Mapping",
    description: "Classify questions by Bloom level",
    keywords: ["bloom", "mapping", "classify", "taxonomy"],
    group: "navigation",
    icon: Brain,
    shortcut: "G M",
    path: "/workspace/bloom-mapping",
  },
  {
    id: "nav-obe-reports",
    label: "Go to OBE Reports",
    description: "Outcome-based analytics",
    keywords: ["obe", "reports", "analytics", "outcome"],
    group: "navigation",
    icon: GraduationCap,
    shortcut: "G O",
    path: "/workspace/obe-reports",
  },
  {
    id: "nav-profile",
    label: "Go to Profile",
    description: "Account settings and preferences",
    keywords: ["profile", "settings", "account", "preferences"],
    group: "navigation",
    icon: User,
    shortcut: "G U",
    path: "/workspace/profile",
  },
]

const workspaceCommands: CommandDefinition[] = [
  {
    id: "ws-create-workspace",
    label: "Create Workspace",
    description: "Create a new subject workspace",
    keywords: ["create", "workspace", "new", "subject"],
    group: "workspace",
    icon: Plus,
    shortcut: "C W",
    path: "/workspace/create",
  },
  {
    id: "ws-upload-documents",
    label: "Upload Documents",
    description: "Upload syllabus and question papers",
    keywords: ["upload", "documents", "syllabus", "papers"],
    group: "workspace",
    icon: Upload,
    shortcut: "C U",
    path: "/workspace/upload-documents",
  },
]

const quickActionCommands: CommandDefinition[] = [
  {
    id: "qa-generate-paper",
    label: "Generate Paper",
    description: "Create a new question paper",
    keywords: ["generate", "paper", "create"],
    group: "quick-actions",
    icon: FilePlus2,
    path: "/workspace/generate-paper",
  },
  {
    id: "qa-question-bank",
    label: "Open Question Bank",
    description: "Browse and manage questions",
    keywords: ["question", "bank", "browse"],
    group: "quick-actions",
    icon: Database,
    path: "/workspace/question-bank",
  },
  {
    id: "qa-blueprint",
    label: "Open Blueprint",
    description: "Structure sections and marks",
    keywords: ["blueprint", "structure"],
    group: "quick-actions",
    icon: FileCheck2,
    path: "/workspace/blueprint",
  },
  {
    id: "qa-obe-reports",
    label: "Open OBE Reports",
    description: "Outcome-based analytics",
    keywords: ["obe", "reports", "analytics"],
    group: "quick-actions",
    icon: GraduationCap,
    path: "/workspace/obe-reports",
  },
]

const accountCommands: CommandDefinition[] = [
  {
    id: "account-profile",
    label: "Open Profile",
    description: "View and edit profile settings",
    keywords: ["profile", "settings", "account"],
    group: "account",
    icon: User,
    path: "/workspace/profile",
  },
  {
    id: "account-logout",
    label: "Sign Out",
    description: "Sign out of your account",
    keywords: ["logout", "sign out", "exit"],
    group: "account",
    icon: LogOut,
    path: "/login",
  },
]

function createNavigationAction(path: string, navigate: ReturnType<typeof useNavigate>) {
  return () => navigate(path)
}

function createLogoutAction(logout: () => void, navigate: ReturnType<typeof useNavigate>) {
  return () => {
    logout()
    navigate("/login", { replace: true })
  }
}

export function useCommandRegistration() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  useEffect(() => {
    const isAuthenticated = !!localStorage.getItem("paperflow.token")

    if (!isAuthenticated) {
      return
    }

    const allCommands: CommandDefinition[] = [
      ...navigationCommands,
      ...workspaceCommands,
      ...quickActionCommands,
      ...accountCommands,
    ]

    const commands: Command[] = allCommands.map((cmd) => ({
      ...cmd,
      action: cmd.id === "account-logout" ? createLogoutAction(logout, navigate) : createNavigationAction(cmd.path, navigate),
    }))

    commands.forEach((cmd) => registerCommand(cmd))

    return () => {
      commands.forEach((cmd) => unregisterCommand(cmd.id))
    }
  }, [navigate, logout])
}