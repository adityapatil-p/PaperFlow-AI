import {
  Brain,
  Database,
  FileCheck2,
  FilePlus2,
  Files,
  FileText,
  GraduationCap,
  LayoutGrid,
  ScrollText,
  Settings,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  label: string
  description: string
  icon: LucideIcon
  to?: string
  isActive?: boolean
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Workspace", description: "Subject workspace home", icon: LayoutGrid, to: "/workspace" },
  { label: "Question Bank", description: "Browse and manage questions", icon: Database, to: "/workspace/question-bank" },
  { label: "Previous Papers", description: "Past exam papers archive", icon: ScrollText, to: "/workspace/previous-papers" },
  { label: "Bloom Mapping", description: "Classify questions by Bloom level", icon: Brain, to: "/workspace/bloom-mapping" },
  { label: "Blueprint", description: "Structure sections and marks", icon: FileCheck2, to: "/workspace/blueprint" },
  { label: "Generate Paper", description: "Create a new question paper", icon: FilePlus2, to: "/workspace/generate-paper" },
  { label: "Generated Papers", description: "Review and export papers", icon: Files, to: "/workspace/generated-papers" },
  { label: "OBE Reports", description: "Outcome-based analytics", icon: GraduationCap, to: "/workspace/obe-reports" },
  { label: "Templates", description: "Reusable paper formats", icon: FileText },
  { label: "Settings", description: "Account and preferences", icon: Settings },
]
