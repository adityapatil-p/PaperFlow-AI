import {
  Database,
  FilePlus2,
  Files,
  FileText,
  LayoutGrid,
  Settings,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  label: string
  description: string
  icon: LucideIcon
  isActive?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Workspace", description: "Subject workspace home", icon: LayoutGrid, isActive: true },
  { label: "Question Bank", description: "Browse and manage questions", icon: Database },
  { label: "Generate Paper", description: "Create a new question paper", icon: FilePlus2 },
  { label: "Generated Papers", description: "Review and export papers", icon: Files },
  { label: "Templates", description: "Reusable paper formats", icon: FileText },
  { label: "Settings", description: "Account and preferences", icon: Settings },
]
