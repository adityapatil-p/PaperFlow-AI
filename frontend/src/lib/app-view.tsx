import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react"

export type AppView = "home" | "create-workspace" | "upload-documents"

interface AppViewContextValue {
  view: AppView
  navigate: (view: AppView) => void
}

const AppViewContext = createContext<AppViewContextValue | null>(null)

export function AppViewProvider({
  initialView = "home",
  children,
}: {
  initialView?: AppView
  children: ReactNode
}) {
  const [view, setView] = useState<AppView>(initialView)

  const navigate = useCallback((next: AppView) => {
    setView(next)
  }, [])

  return (
    <AppViewContext value={{ view, navigate }}>{children}</AppViewContext>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useAppView() {
  const context = useContext(AppViewContext)
  if (!context) {
    throw new Error("useAppView must be used within an AppViewProvider")
  }
  return context
}
