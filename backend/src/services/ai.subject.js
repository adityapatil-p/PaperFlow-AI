import mongoose from "mongoose"
import { Workspace } from "../models/Workspace.js"
import { getSubjectById } from "../lib/academic-subjects.js"

export async function resolveAISubjectContext(subjectId, userId) {
  if (typeof subjectId !== "string" || !subjectId.trim()) return null

  const catalogSubject = getSubjectById(subjectId)
  if (catalogSubject) {
    return {
      id: subjectId,
      name: catalogSubject.name,
      units: catalogSubject.units ?? [],
      courseOutcomes: catalogSubject.courseOutcomes ?? [],
      difficulty: "medium",
    }
  }

  if (!mongoose.isValidObjectId(subjectId)) return null

  const workspace = await Workspace.findOne({ _id: subjectId, owner: userId })
  if (!workspace) return null

  return {
    id: String(workspace._id),
    name: workspace.subject?.trim() || workspace.name,
    units: workspace.units ?? [],
    courseOutcomes: Array.isArray(workspace.courseOutcomes) ? workspace.courseOutcomes : [],
    difficulty: workspace.difficulty || "medium",
  }
}
