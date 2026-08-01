export interface BasicInfo {
  subjectName: string
  courseCode: string
  department: string
  semester: string
  academicYear: string
  examPattern: string
  maximumMarks: string
}

export const INITIAL_BASIC_INFO: BasicInfo = {
  subjectName: "",
  courseCode: "",
  department: "",
  semester: "",
  academicYear: "",
  examPattern: "",
  maximumMarks: "",
}

export const SYLLABUS_ACCEPT = [".pdf", ".docx"]
export const SYLLABUS_MAX_MB = 25

export const PAPERS_ACCEPT = [".pdf"]
export const PAPERS_MAX_MB = 25

export const DEPARTMENT_OPTIONS = [
  { value: "computer-science", label: "Computer Science" },
  { value: "information-technology", label: "Information Technology" },
  { value: "electronics-communication", label: "Electronics & Communication" },
  { value: "electrical-engineering", label: "Electrical Engineering" },
  { value: "mechanical-engineering", label: "Mechanical Engineering" },
  { value: "civil-engineering", label: "Civil Engineering" },
  { value: "mathematics", label: "Mathematics" },
  { value: "physics", label: "Physics" },
  { value: "chemistry", label: "Chemistry" },
  { value: "commerce", label: "Commerce" },
  { value: "business-administration", label: "Business Administration" },
  { value: "english", label: "English" },
]

export const SEMESTER_OPTIONS = Array.from({ length: 8 }, (_, index) => ({
  value: `semester-${index + 1}`,
  label: `Semester ${index + 1}`,
}))

export const ACADEMIC_YEAR_OPTIONS = [
  { value: "2024-25", label: "2024 – 25" },
  { value: "2025-26", label: "2025 – 26" },
  { value: "2026-27", label: "2026 – 27" },
]

export const EXAM_PATTERN_OPTIONS = [
  { value: "80", label: "80 Marks" },
  { value: "60", label: "60 Marks" },
  { value: "100", label: "100 Marks" },
]

export function formatFileSize(bytes: number) {
  if (bytes === 0) return "0 B"
  const units = ["B", "KB", "MB", "GB"]
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  )
  const value = bytes / 1024 ** index
  return `${index === 0 ? value : value.toFixed(1)} ${units[index]}`
}

export function getFileExtension(name: string) {
  const match = name.match(/\.([^.]+)$/)
  return match ? match[1].toLowerCase() : ""
}

export function isValidFileType(file: File, accept: string[]) {
  const extension = `.${getFileExtension(file.name)}`
  return accept.includes(extension)
}

export function isUnderSizeLimit(file: File, maxSizeMB: number) {
  return file.size <= maxSizeMB * 1024 * 1024
}

export interface FileValidationResult {
  valid: File[]
  error: string | null
}

export function validateFiles(
  files: File[],
  accept: string[],
  maxSizeMB: number,
): FileValidationResult {
  const invalid = files.some(
    (file) => !isValidFileType(file, accept) || !isUnderSizeLimit(file, maxSizeMB),
  )
  if (invalid) {
    return {
      valid: [],
      error: `Only ${accept.join(", ")} files up to ${maxSizeMB} MB are supported.`,
    }
  }
  return { valid: files, error: null }
}

export function resolveOptionLabel(
  options: Array<{ value: string; label: string }>,
  value: string,
) {
  return options.find((option) => option.value === value)?.label ?? ""
}
