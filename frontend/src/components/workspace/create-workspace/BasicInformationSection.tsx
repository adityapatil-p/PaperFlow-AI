import { ClipboardList } from "lucide-react"

import {
  ACADEMIC_YEAR_OPTIONS,
  DEPARTMENT_OPTIONS,
  EXAM_PATTERN_OPTIONS,
  SEMESTER_OPTIONS,
  type BasicInfo,
} from "@/lib/create-workspace"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { FormField } from "@/components/workspace/create-workspace/FormField"
import { FormSection } from "@/components/workspace/create-workspace/FormSection"

export function BasicInformationSection({
  value,
  onChange,
}: {
  value: BasicInfo
  onChange: (key: keyof BasicInfo, next: string) => void
}) {
  return (
    <FormSection
      icon={ClipboardList}
      title="Basic Information"
      description="Tell us about the subject. You can edit these details later."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="Subject Name"
          required
          htmlFor="subject-name"
          className="sm:col-span-2"
        >
          <Input
            id="subject-name"
            value={value.subjectName}
            placeholder="e.g. Data Structures"
            autoComplete="off"
            onChange={(event) => onChange("subjectName", event.target.value)}
          />
        </FormField>

        <FormField
          label="Course Code"
          htmlFor="course-code"
          hint="Optional — the code used in your university records."
        >
          <Input
            id="course-code"
            value={value.courseCode}
            placeholder="e.g. CS 301"
            autoComplete="off"
            onChange={(event) => onChange("courseCode", event.target.value)}
          />
        </FormField>

        <FormField label="Department" htmlFor="department">
          <Select
            id="department"
            value={value.department}
            onValueChange={(next) => onChange("department", next)}
            options={DEPARTMENT_OPTIONS}
            placeholder="Select department"
          />
        </FormField>

        <FormField label="Semester" htmlFor="semester">
          <Select
            id="semester"
            value={value.semester}
            onValueChange={(next) => onChange("semester", next)}
            options={SEMESTER_OPTIONS}
            placeholder="Select semester"
          />
        </FormField>

        <FormField label="Academic Year" htmlFor="academic-year">
          <Select
            id="academic-year"
            value={value.academicYear}
            onValueChange={(next) => onChange("academicYear", next)}
            options={ACADEMIC_YEAR_OPTIONS}
            placeholder="Select year"
          />
        </FormField>

        <FormField
          label="Exam Pattern"
          htmlFor="exam-pattern"
          hint="The marks scheme used for the final exam."
          className="sm:col-span-2"
        >
          <Select
            id="exam-pattern"
            value={value.examPattern}
            onValueChange={(next) => onChange("examPattern", next)}
            options={EXAM_PATTERN_OPTIONS}
            placeholder="Select marks scheme"
          />
        </FormField>
      </div>
    </FormSection>
  )
}
