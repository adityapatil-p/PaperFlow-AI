import { motion } from "framer-motion"
import { Database, FileCheck2, FileText } from "lucide-react"
import { cn } from "@/lib/utils"

const cards = [
  { id: "bank", title: "Question Bank", description: "Organize and manage questions from your resources", tags: ["Units", "Bloom Levels", "Course Outcomes"], icon: Database, color: "blue", preview: "list" },
  { id: "blueprint", title: "Blueprint Generator", description: "Create balanced blueprints with marks distribution", tags: ["Unit Distribution", "Question Types", "OBE Aligned"], icon: FileCheck2, color: "violet", preview: "grid" },
  { id: "paper", title: "Generated Paper", description: "Generate high-quality question papers automatically", tags: ["Well Structured", "OBE Compliant", "Ready to Use"], icon: FileText, color: "indigo", preview: "paper" },
]

function Preview({ type }: { type: string }) {
  if (type === "grid") return <div className="workflow-preview w-[216px]"><div className="grid grid-cols-4 gap-1.5"><i className="col-span-1 bg-violet-200"/><i className="bg-slate-100"/><i className="bg-slate-100"/><i className="bg-slate-100"/>{Array.from({ length: 12 }, (_, i) => <i key={i} className={i % 4 === 0 ? "bg-slate-100" : i % 3 === 0 ? "bg-violet-200" : "bg-blue-100"}/>)}</div></div>
  if (type === "paper") return <div className="workflow-preview relative w-[184px]"><b>Question Paper</b>{[1,2,3,4].map(n => <div key={n} className="mt-2 flex items-center gap-2"><small>Q{n}.</small><span className="h-1.5 flex-1 rounded bg-slate-200"/></div>)}</div>
  return <div className="workflow-preview w-[176px]">{[0,1,2,3].map(n => <div key={n} className="mb-2 flex items-center gap-2"><i className={cn("h-3 w-3 rounded-sm", ["bg-blue-400", "bg-teal-400", "bg-violet-400", "bg-orange-400"][n])}/><span className="h-1.5 flex-1 rounded bg-slate-200"/></div>)}</div>
}

export function WorkflowAnimation({ reducedMotion = false }: { reducedMotion?: boolean }) {
  return <ol className="workflow-list" aria-label="PaperFlow workflow">
    {cards.map((card, index) => <motion.li key={card.id} initial={reducedMotion ? false : { opacity: 0, y: 8, scale: .99 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reducedMotion ? 0 : .35, delay: reducedMotion ? 0 : index * .1 }} className={cn("workflow-card", `workflow-${card.color}`, card.id === "paper" && "workflow-paper-card")}>
      <span className="workflow-icon"><card.icon className="size-5" aria-hidden="true"/></span>
      <div className="min-w-0 flex-1"><h3>{card.title}</h3><p>{card.description}</p><div className="workflow-tags">{card.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div>
      <div className={cn("hidden shrink-0 sm:block", card.preview === "paper" && "workflow-paper-shell")}><Preview type={card.preview}/></div>
      {index < cards.length - 1 && <motion.span aria-hidden="true" className="workflow-connector" initial={reducedMotion ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: reducedMotion ? 0 : .35, delay: reducedMotion ? 0 : index * .1 + .2 }} />}
    </motion.li>)}
  </ol>
}
