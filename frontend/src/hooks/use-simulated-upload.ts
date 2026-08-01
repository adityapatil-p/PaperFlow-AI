import { useEffect, useRef, useState } from "react"

export type UploadStatus = "uploading" | "complete"

export interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  progress: number
  status: UploadStatus
  file: File
}

export interface UseSimulatedUploads {
  files: UploadedFile[]
  set: (files: File[]) => void
  add: (files: File[]) => void
  remove: (id: string) => void
  replace: (id: string, file: File) => void
  reorder: (from: number, to: number) => void
}

function toItem(file: File): UploadedFile {
  return {
    id: crypto.randomUUID(),
    name: file.name,
    size: file.size,
    type: file.type,
    progress: 0,
    status: "uploading",
    file,
  }
}

export function useSimulatedUploads(): UseSimulatedUploads {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const timers = useRef<Map<string, number>>(new Map())

  function stopAll() {
    timers.current.forEach((timer) => window.clearInterval(timer))
    timers.current.clear()
  }

  function begin(items: UploadedFile[]) {
    for (const item of items) {
      const timer = window.setInterval(() => {
        setFiles((current) =>
          current.map((entry) => {
            if (entry.id !== item.id) return entry
            const next = Math.min(100, entry.progress + Math.random() * 20 + 8)
            if (next >= 100) {
              const running = timers.current.get(item.id)
              if (running) {
                window.clearInterval(running)
                timers.current.delete(item.id)
              }
              return { ...entry, progress: 100, status: "complete" }
            }
            return { ...entry, progress: next }
          }),
        )
      }, 180)
      timers.current.set(item.id, timer)
    }
  }

  function set(nextFiles: File[]) {
    stopAll()
    const items = nextFiles.map(toItem)
    setFiles(items)
    begin(items)
  }

  function add(nextFiles: File[]) {
    const items = nextFiles.map(toItem)
    setFiles((current) => [...current, ...items])
    begin(items)
  }

  function remove(id: string) {
    const timer = timers.current.get(id)
    if (timer) {
      window.clearInterval(timer)
      timers.current.delete(id)
    }
    setFiles((current) => current.filter((file) => file.id !== id))
  }

  function replace(id: string, file: File) {
    remove(id)
    add([file])
  }

  function reorder(from: number, to: number) {
    setFiles((current) => {
      if (
        from < 0 ||
        from >= current.length ||
        to < 0 ||
        to >= current.length ||
        from === to
      ) {
        return current
      }
      const next = [...current]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
  }

  useEffect(() => stopAll, [])

  return { files, set, add, remove, replace, reorder }
}
