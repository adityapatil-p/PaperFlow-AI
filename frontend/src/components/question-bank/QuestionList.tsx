import { motion } from "framer-motion"

import type { Question } from "@/lib/question-bank"
import { QuestionCard } from "@/components/question-bank/QuestionCard"
import {
  QuestionEmptyState,
  type QuestionEmptyVariant,
} from "@/components/question-bank/QuestionEmptyState"

export function QuestionList({
  questions,
  selectedId,
  selectedIds,
  emptyVariant = "all",
  onSelect,
  onToggleSelect,
  onEdit,
  onDuplicate,
  onArchive,
  onDelete,
  onAdd,
  onEmptyAction,
}: {
  questions: Question[]
  selectedId: string | null
  selectedIds?: Set<string>
  emptyVariant?: QuestionEmptyVariant
  onSelect: (id: string) => void
  onToggleSelect?: (id: string) => void
  onEdit: (question: Question) => void
  onDuplicate: (question: Question) => void
  onArchive: (question: Question) => void
  onDelete: (question: Question) => void
  onAdd: () => void
  onEmptyAction?: () => void
}) {
  if (questions.length === 0) {
    return (
      <QuestionEmptyState
        variant={emptyVariant}
        onAction={onEmptyAction ?? onAdd}
      />
    )
  }

  return (
    <ul className="space-y-3">
      {questions.map((question, index) => (
        <motion.li
          key={question.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut", delay: index * 0.04 }}
        >
          <QuestionCard
            question={question}
            isSelected={question.id === selectedId}
            isChecked={selectedIds?.has(question.id) ?? false}
            onSelect={() => onSelect(question.id)}
            onToggleCheck={onToggleSelect ? () => onToggleSelect(question.id) : undefined}
            onEdit={() => onEdit(question)}
            onDuplicate={() => onDuplicate(question)}
            onArchive={() => onArchive(question)}
            onDelete={() => onDelete(question)}
          />
        </motion.li>
      ))}
    </ul>
  )
}
