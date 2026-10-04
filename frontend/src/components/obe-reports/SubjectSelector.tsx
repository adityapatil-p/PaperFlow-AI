import { Select } from "@/components/ui/select"
import { GraduationCap } from "lucide-react"

interface SubjectOption {
  value: string
  label: string
}

interface SubjectSelectorProps {
  value: string
  onChange: (value: string) => void
  options: SubjectOption[]
  placeholder?: string
  className?: string
}

export const SubjectSelector = ({
  value,
  onChange,
  options,
  placeholder = "Select a subject",
  className,
}: SubjectSelectorProps) => {
  return (
    <div className="flex-1 min-w-0">
      <label className="text-sm font-medium text-foreground">Subject</label>
      <Select
        value={value}
        onValueChange={onChange}
        options={options}
        placeholder={placeholder}
        icon={GraduationCap}
        className={className}
      />
    </div>
  )
}