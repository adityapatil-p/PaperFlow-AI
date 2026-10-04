import type { LucideIcon } from "lucide-react"

export interface Command {
  id: string
  label: string
  description?: string
  keywords: string[]
  group: CommandGroup
  icon?: LucideIcon
  shortcut?: string
  action: () => void
}

export type CommandGroup =
  | "navigation"
  | "workspace"
  | "quick-actions"
  | "account"

export const COMMAND_GROUPS: Record<CommandGroup, { label: string; order: number }> = {
  navigation: { label: "Navigation", order: 1 },
  workspace: { label: "Workspace Actions", order: 2 },
  "quick-actions": { label: "Quick Actions", order: 3 },
  account: { label: "Account", order: 4 },
}

let commands: Command[] = []

export function registerCommand(command: Command) {
  commands.push(command)
}

export function unregisterCommand(id: string) {
  commands = commands.filter((cmd) => cmd.id !== id)
}

export function getCommands(): Command[] {
  return [...commands].sort((a, b) => {
    const groupOrder = COMMAND_GROUPS[a.group].order - COMMAND_GROUPS[b.group].order
    if (groupOrder !== 0) return groupOrder
    return a.label.localeCompare(b.label)
  })
}

export function searchCommands(query: string): Command[] {
  const lowerQuery = query.toLowerCase().trim()
  if (!lowerQuery) return getCommands()

  return getCommands().filter((cmd) => {
    const searchableText = [
      cmd.label,
      cmd.description ?? "",
      ...cmd.keywords,
    ].join(" ").toLowerCase()

    return searchableText.includes(lowerQuery)
  })
}