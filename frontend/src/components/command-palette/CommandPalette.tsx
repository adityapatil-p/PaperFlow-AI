import { useEffect, useRef, useState, useCallback } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion } from "framer-motion"
import { Search, Command as CommandIcon } from "lucide-react"
import { Kbd } from "@/components/common/Kbd"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { getCommands, searchCommands, COMMAND_GROUPS, type Command } from "./command-registry"
import { useCommandPalette } from "./CommandPaletteContext"

export function CommandPalette() {
  const { open, closePalette, openPalette } = useCommandPalette()
  const [query, setQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [commands, setCommands] = useState<Command[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const itemsRef = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().includes("MAC")
      const modifier = isMac ? event.metaKey : event.ctrlKey

      if (modifier && event.key.toLowerCase() === "k") {
        event.preventDefault()
        if (!open) {
          openPalette()
        }
      }

      if (event.key === "Escape") {
        closePalette()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open, closePalette, openPalette])

  useEffect(() => {
    if (open) {
      setQuery("")
      setSelectedIndex(0)
      setCommands(getCommands())
      document.body.style.overflow = "hidden"
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  useEffect(() => {
    const filtered = searchCommands(query)
    setCommands(filtered)
    setSelectedIndex(0)
  }, [query])

  const executeCommand = useCallback(
    (command: Command) => {
      try {
        command.action()
      } catch (error) {
        console.error("Command execution failed:", error)
      }
      closePalette()
    },
    [closePalette]
  )

  const handleKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault()
        setSelectedIndex((prev) => Math.min(prev + 1, commands.length - 1))
        break
      case "ArrowUp":
        event.preventDefault()
        setSelectedIndex((prev) => Math.max(prev - 1, 0))
        break
      case "Enter":
        event.preventDefault()
        if (commands[selectedIndex]) {
          executeCommand(commands[selectedIndex])
        }
        break
      case "Escape":
        closePalette()
        break
    }
  }

  const handleItemClick = (command: Command) => {
    executeCommand(command)
  }

  const scrollToSelected = useCallback(() => {
    const item = itemsRef.current[selectedIndex]
    if (item) {
      item.scrollIntoView({ block: "nearest" })
    }
  }, [selectedIndex])

  useEffect(() => {
    scrollToSelected()
  }, [scrollToSelected])

  if (!open) return null

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4">
        <motion.div
          className="absolute inset-0 bg-foreground/20 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closePalette}
          aria-hidden="true"
        />
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
          initial={{ opacity: 0, y: -20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 380, damping: 34 }}
          className="relative w-full max-w-2xl"
          onKeyDown={handleKeyDown}
        >
          <div className="rounded-2xl border border-border bg-card shadow-clay overflow-hidden">
            <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
              <CommandIcon className="size-5 text-muted-foreground shrink-0" aria-hidden="true" />
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a command or search..."
                  className="pl-10 h-10 text-sm bg-transparent"
                  aria-label="Command palette search"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <Kbd className="hidden sm:inline-flex px-2">⌘K</Kbd>
            </div>

            <div className="max-h-[50vh] overflow-y-auto">
              {commands.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
                  <Search className="size-10 text-muted-foreground/50" aria-hidden="true" />
                  <p className="text-sm text-muted-foreground">No commands found</p>
                  <p className="text-xs text-muted-foreground/70">Try a different search term</p>
                </div>
              ) : (
                <>
                  {Object.entries(COMMAND_GROUPS)
                    .sort(([, a], [, b]) => a.order - b.order)
                    .map(([groupKey, group]) => {
                      const groupCommands = commands.filter((cmd) => cmd.group === groupKey)
                      if (groupCommands.length === 0) return null

                      return (
                        <div key={groupKey} className="space-y-1">
                          <div className="px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b border-border/40">
                            {group.label}
                          </div>
                          {groupCommands.map((command) => {
                            const globalIndex = commands.indexOf(command)
                            const isSelected = globalIndex === selectedIndex

                            return (
                              <div
                                key={command.id}
                                ref={(el) => {
                                  itemsRef.current[globalIndex] = el
                                }}
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => handleItemClick(command)}
                                onMouseEnter={() => setSelectedIndex(globalIndex)}
                                className={cn(
                                  "flex items-center gap-3 px-4 py-2.5 text-sm outline-none transition-colors cursor-pointer",
                                  isSelected
                                    ? "bg-primary/10 text-primary"
                                    : "text-foreground hover:bg-muted/50",
                                )}
                              >
                                {command.icon && (
                                  <command.icon
                                    className={cn("size-5 shrink-0", isSelected ? "text-primary" : "text-muted-foreground")}
                                    aria-hidden="true"
                                  />
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium truncate">{command.label}</p>
                                  {command.description && (
                                    <p className="text-xs truncate text-muted-foreground">{command.description}</p>
                                  )}
                                </div>
                                {command.shortcut && (
                                  <Kbd className="shrink-0">{command.shortcut}</Kbd>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      )
                    })}
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body,
  )
}