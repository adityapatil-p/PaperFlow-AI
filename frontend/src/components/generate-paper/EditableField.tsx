import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

export function EditableField({
  value,
  onChange,
  className,
  multiline = false,
  number = false,
  placeholder,
  label,
}: {
  value: string | number
  onChange: (value: string) => void
  className?: string
  multiline?: boolean
  number?: boolean
  placeholder?: string
  label?: string
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(String(value))
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    setDraft(String(value))
  }, [value])

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  function commit() {
    setEditing(false)
    const trimmed = draft.trim()
    if (number) {
      const num = parseInt(trimmed, 10)
      if (!Number.isNaN(num) && num >= 0) {
        onChange(String(num))
      } else {
        setDraft(String(value))
      }
    } else if (trimmed !== String(value)) {
      onChange(trimmed || String(value))
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !multiline) {
      e.preventDefault()
      commit()
    }
    if (e.key === "Escape") {
      setDraft(String(value))
      setEditing(false)
    }
  }

  if (editing) {
    if (multiline) {
      return (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={label}
          className={cn(
            "w-full resize-none border border-ring bg-white px-2 py-1 text-[13px] leading-relaxed text-foreground outline-none ring-2 ring-ring/20",
            className,
          )}
          rows={3}
        />
      )
    }
    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        type={number ? "number" : "text"}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={label}
        min={number ? 0 : undefined}
        className={cn(
          "w-full border border-ring bg-white px-2 py-1 text-[13px] text-foreground outline-none ring-2 ring-ring/20",
          number && "tabular-nums",
          className,
        )}
      />
    )
  }

  return (
    <span
      role="button"
      tabIndex={0}
      onClick={() => setEditing(true)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          setEditing(true)
        }
      }}
      className={cn(
        "cursor-text rounded px-1 -mx-1 transition-colors hover:bg-primary/[0.06] focus-visible:ring-2 focus-visible:ring-ring/50 outline-none",
        number && "tabular-nums",
        className,
      )}
      title={`Click to edit ${label ?? "field"}`}
    >
      {value === "" ? (
        <span className="text-muted-foreground italic">{placeholder ?? "Click to edit"}</span>
      ) : (
        String(value)
      )}
    </span>
  )
}
