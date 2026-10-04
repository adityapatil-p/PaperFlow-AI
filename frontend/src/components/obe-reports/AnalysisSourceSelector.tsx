import { Database, FileText } from "lucide-react"
import { Select } from "@/components/ui/select"
import { cn } from "@/lib/utils"

type AnalysisSource = "question-bank" | "generated-paper"

interface AnalysisSourceSelectorProps {
  value: AnalysisSource
  onChange: (value: AnalysisSource) => void
  disabled?: boolean
  className?: string
}

const SOURCE_OPTIONS = [
  { value: "question-bank", label: "Question Bank / Curriculum", description: "Analyze approved & verified questions", icon: Database },
  { value: "generated-paper", label: "Generated Paper", description: "Analyze a specific generated paper", icon: FileText },
] as const

export const AnalysisSourceSelector = ({
  value,
  onChange,
  disabled = false,
  className,
}: AnalysisSourceSelectorProps) => {
  const selectedOption = SOURCE_OPTIONS.find(o => o.value === value)
  const Icon = selectedOption?.icon

  return (
    <div className={cn("flex-1 min-w-[200px]", className)}>
      <label className="text-sm font-medium text-foreground">Analysis Source</label>
      <Select
        value={value}
        onValueChange={onChange as (value: string) => void}
        disabled={disabled}
        options={SOURCE_OPTIONS.map(o => ({ value: o.value, label: o.label }))}
        placeholder="Select analysis source"
        icon={Icon}
      />
      {!disabled && selectedOption && (
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          {selectedOption.description}
        </p>
      )}
    </div>
  )
}