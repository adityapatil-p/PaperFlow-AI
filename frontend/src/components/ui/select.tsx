import { useEffect, useId, useRef, useState } from "react"
import { motion } from "framer-motion"
import { Check, ChevronDown, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export interface SelectOption {
  value: string
  label: string
}

export function Select({
  value,
  onValueChange,
  options,
  placeholder = "Select an option",
  icon: Icon,
  disabled,
  className,
  id,
  "aria-label": ariaLabel,
  testId,
}: {
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  icon?: LucideIcon
  disabled?: boolean
  className?: string
  id?: string
  "aria-label"?: string
  testId?: string
}) {
  const [open, setOpen] = useState(false)
  const [openUp, setOpenUp] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listboxId = useId()
  const optionBaseId = useId()

  const selected = options.find((option) => option.value === value)
  const activeDescendant =
    open && highlightedIndex >= 0 ? `${optionBaseId}-${highlightedIndex}` : undefined

  useEffect(() => {
    if (!open) return

    const button = buttonRef.current
    if (button) {
      const rect = button.getBoundingClientRect()
      const estimatedHeight = Math.min(options.length * 40 + 16, 264)
      const spaceBelow = window.innerHeight - rect.bottom
      setOpenUp(spaceBelow < estimatedHeight + 8)
    }

    function handlePointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open, options.length])

  useEffect(() => {
    if (!open) return
    const initialIndex = options.findIndex((option) => option.value === value)
    setHighlightedIndex(initialIndex >= 0 ? initialIndex : 0)
  }, [open, options, value])

  useEffect(() => {
    const highlighted = listRef.current?.querySelector<HTMLElement>(
      "[data-highlighted='true']",
    )
    highlighted?.scrollIntoView({ block: "nearest" })
  }, [highlightedIndex])

  function toggle() {
    if (disabled) return
    setOpen((current) => !current)
  }

  function selectOption(option: SelectOption) {
    onValueChange(option.value)
    setOpen(false)
    buttonRef.current?.focus()
  }

  function handleTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setOpen(true)
      setHighlightedIndex((current) => (current + 1) % Math.max(options.length, 1))
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setOpen(true)
      setHighlightedIndex(
        (current) => (current - 1 + options.length) % Math.max(options.length, 1),
      )
    } else if (event.key === "Enter" || event.key === " ") {
      if (open && highlightedIndex >= 0) {
        event.preventDefault()
        selectOption(options[highlightedIndex])
      }
    }
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      {Icon ? (
        <Icon
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      ) : null}
      <button
        ref={buttonRef}
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={activeDescendant}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={toggle}
        onKeyDown={handleTriggerKeyDown}
        data-testid={testId}
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
          Icon && "pl-9",
          open && "border-ring ring-2 ring-ring/50",
          !selected && "text-muted-foreground",
        )}
      >
        <span className="truncate text-left">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <motion.ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          initial={{ opacity: 0, y: openUp ? 4 : -4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          data-testid={testId ? `${testId}-listbox` : undefined}
          className={cn(
            "bg-popover text-popover-foreground absolute left-0 z-50 max-h-64 w-full min-w-[12rem] overflow-y-auto rounded-lg border p-1 shadow-lg",
            openUp
              ? "bottom-full mb-1.5 origin-bottom"
              : "top-full mt-1.5 origin-top",
          )}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value
            const isHighlighted = index === highlightedIndex
            return (
              <li
                key={option.value}
                id={`${optionBaseId}-${index}`}
                role="option"
                aria-selected={isSelected}
                data-highlighted={isHighlighted}
                onMouseDown={(event) => {
                  event.preventDefault()
                  selectOption(option)
                }}
                onMouseEnter={() => setHighlightedIndex(index)}
                className={cn(
                  "relative flex cursor-default items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm outline-none select-none",
                  isHighlighted && "bg-accent text-accent-foreground",
                )}
              >
                <span className={cn("truncate", isSelected && "font-medium text-primary")}>
                  {option.label}
                </span>
                {isSelected ? (
                  <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                ) : null}
              </li>
            )
          })}
        </motion.ul>
      ) : null}
    </div>
  )
}
