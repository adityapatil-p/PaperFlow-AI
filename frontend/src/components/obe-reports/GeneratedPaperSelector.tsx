import { FileText, Loader2 } from "lucide-react"
import { Select } from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface GeneratedPaperSelectorProps {
  value: string
  onChange: (value: string) => void
  papers: Array<{ id: string; title: string }>
  placeholder?: string
  disabled?: boolean
  className?: string
}

export const GeneratedPaperSelector = ({
  value,
  onChange,
  papers,
  placeholder = "Select a generated paper",
  disabled = false,
  className,
}: GeneratedPaperSelectorProps) => {
  const isLoading = papers.length === 0 && !disabled

  return (
    <div className={cn("flex-1 min-w-[200px]", className)}>
      <label className="text-sm font-medium text-foreground">Generated Paper</label>
      <Select
        value={value}
        onValueChange={onChange}
        disabled={disabled || isLoading}
        options={papers.map(p => ({ value: p.id, label: p.title }))}
        placeholder={isLoading ? "Loading papers..." : placeholder}
        icon={isLoading ? Loader2 : FileText}
      />
    </div>
  )
}