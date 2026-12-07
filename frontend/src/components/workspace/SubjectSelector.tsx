import { useState } from "react"
import { ChevronDown, Check } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

import { cn } from "@/lib/utils"
import {
  AVAILABLE_YEARS,
  getSemesterOptions,
  getSubjectsForSemester,
  type AcademicSubject,
} from "@/lib/academic-subjects"

interface SubjectSelectorProps {
  year: number | null
  semester: number | null
  subjectId: string
  workspaceSubject?: AcademicSubject | null
  onYearChange: (year: number) => void
  onSemesterChange: (semester: number) => void
  onSubjectChange: (subjectId: string) => void
}

function StepButton({
  label,
  value,
  options,
  onChange,
  disabled,
  placeholder,
}: {
  label: string
  value: string
  options: { value: string | number; label: string }[]
  onChange: (v: string | number) => void
  disabled?: boolean
  placeholder: string
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => String(o.value) === value)

  return (
    <div className="relative">
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
        {label}
      </label>
      <button
        type="button"
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2.5 text-left text-sm transition-all duration-150",
          "outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          disabled
            ? "cursor-not-allowed opacity-50 border-border/50"
            : "hover:border-primary/30 cursor-pointer",
          open ? "border-primary/40 shadow-sm" : "border-border",
        )}
      >
        <span className="min-w-0 flex-1 truncate">
          {selected ? (
            <span className="font-medium text-foreground">{selected.label}</span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </span>
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <span
              className="fixed inset-0 z-10"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.ul
              role="listbox"
              aria-label={label}
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.12 }}
              className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-lg border border-border bg-card shadow-clay-sm focus:outline-none"
            >
              {options.map((option) => (
                <li
                  key={option.value}
                  role="option"
                  aria-selected={String(option.value) === value}
                  onClick={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 px-3 py-2 text-sm transition-colors duration-100",
                    "hover:bg-muted/80",
                    String(option.value) === value && "bg-primary/5",
                  )}
                >
                  <span className="min-w-0 flex-1 truncate font-medium text-foreground">
                    {option.label}
                  </span>
                  {String(option.value) === value && (
                    <Check className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  )}
                </li>
              ))}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

function SubjectDropdown({
  subjects,
  value,
  onChange,
}: {
  subjects: AcademicSubject[]
  value: string
  onChange: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const selected = subjects.find((s) => s.id === value)

  if (subjects.length === 0) return null

  return (
    <div className="relative">
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
        Subject
      </label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2.5 text-left text-sm transition-all duration-150",
          "outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          "hover:border-primary/30 cursor-pointer",
          open ? "border-primary/40 shadow-sm" : "border-border",
        )}
      >
        <span className="min-w-0 flex-1 truncate">
          {selected ? (
            <span className="font-medium text-foreground">{selected.name}</span>
          ) : (
            <span className="text-muted-foreground">Select subject</span>
          )}
        </span>
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <span
              className="fixed inset-0 z-10"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.ul
              role="listbox"
              aria-label="Select subject"
              initial={{ opacity: 0, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.12 }}
              className="absolute z-20 mt-1.5 w-full max-h-64 overflow-auto rounded-lg border border-border bg-card shadow-clay-sm focus:outline-none"
            >
              {subjects.map((subject) => (
                <li
                  key={subject.id}
                  role="option"
                  aria-selected={value === subject.id}
                  onClick={() => {
                    onChange(subject.id)
                    setOpen(false)
                  }}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm transition-colors duration-100",
                    "hover:bg-muted/80",
                    value === subject.id && "bg-primary/5",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="font-medium text-foreground">{subject.name}</span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      {subject.code} · {subject.units.length} units
                    </span>
                  </span>
                  {value === subject.id && (
                    <Check className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                  )}
                </li>
              ))}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export function SubjectSelector({
  year,
  semester,
  subjectId,
  workspaceSubject = null,
  onYearChange,
  onSemesterChange,
  onSubjectChange,
}: SubjectSelectorProps) {
  const semesterOptions = year ? getSemesterOptions(year) : []
  const subjects = year && semester ? getSubjectsForSemester(year, semester) : []

  const yearOptions = AVAILABLE_YEARS.map((y) => ({
    value: y.value,
    label: y.label,
  }))

  const semOptions = semesterOptions.map((s) => ({
    value: s.value,
    label: s.label,
  }))

  return (
    <section aria-label="Subject selection" className="rounded-2xl border border-border bg-card p-5 shadow-clay-sm sm:p-6">
      <div className="mb-4">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">Choose Your Subject</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {workspaceSubject
            ? "This subject is linked to the active workspace."
            : "Select your academic year, semester and subject to access your course resources."}
        </p>
      </div>
      {workspaceSubject ? (
        <div className="max-w-md">
          <SubjectDropdown
            subjects={[workspaceSubject]}
            value={subjectId}
            onChange={onSubjectChange}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StepButton
            label="Year"
            value={year !== null ? String(year) : ""}
            options={yearOptions}
            onChange={(v) => {
              onYearChange(v as number)
              onSemesterChange(0)
              onSubjectChange("")
            }}
            placeholder="Select year"
          />
          <StepButton
            label="Semester"
            value={semester !== null ? String(semester) : ""}
            options={semOptions}
            onChange={(v) => {
              onSemesterChange(v as number)
              onSubjectChange("")
            }}
            disabled={!year}
            placeholder={year ? "Select semester" : "Select year first"}
          />
          <SubjectDropdown
            subjects={subjects}
            value={subjectId}
            onChange={onSubjectChange}
          />
        </div>
      )}
    </section>
  )
}


