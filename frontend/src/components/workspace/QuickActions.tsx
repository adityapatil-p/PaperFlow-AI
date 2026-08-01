import { useNavigate } from "react-router-dom"
import paperStack from "@/assets/images/illustrations/paper-stack.svg"
import uploadCloud from "@/assets/images/illustrations/upload-cloud.svg"
import questionBank from "@/assets/images/illustrations/question-bank.svg"
import subjects from "@/assets/images/illustrations/subjects.svg"
import { QuickActionCard } from "@/components/workspace/QuickActionCard"

const ACTIONS = [
  {
    label: "New Question Paper",
    description: "Create manually",
    src: paperStack,
    tone: "bg-primary/10",
    to: "/workspace/create",
  },
  {
    label: "Upload Documents",
    description: "PDF / DOCX",
    src: uploadCloud,
    tone: "bg-blue-500/10",
    to: "/workspace/upload-documents",
  },
  {
    label: "Question Bank",
    description: "Manage questions",
    src: questionBank,
    tone: "bg-success/10",
  },
  {
    label: "Subjects",
    description: "Manage subjects",
    src: subjects,
    tone: "bg-warning/10",
  },
]

export function QuickActions() {
  const navigate = useNavigate()

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {ACTIONS.map(({ to, ...action }) => (
        <QuickActionCard
          key={action.label}
          {...action}
          onClick={to ? () => navigate(to) : undefined}
        />
      ))}
    </div>
  )
}
