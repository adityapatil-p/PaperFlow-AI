import mongoose from "mongoose"
import { Workspace } from "../models/Workspace.js"

const WORKSPACE_FIELDS = [
  "name",
  "description",
  "subject",
  "course",
  "branch",
  "semester",
  "examType",
  "totalMarks",
  "difficulty",
  "units",
]

function isValidObjectId(id) {
  return mongoose.isValidObjectId(id)
}

function pickWorkspaceFields(body, requireName = false) {
  const data = {}
  for (const field of WORKSPACE_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field]
  }
  if (requireName && (typeof data.name !== "string" || !data.name.trim())) {
    return null
  }
  return data
}

export async function createWorkspace(req, res, next) {
  try {
    const payload = pickWorkspaceFields(req.body ?? {}, true)
    if (!payload) {
      return res.status(400).json({ success: false, message: "Workspace name is required" })
    }

    const workspace = await Workspace.create({ ...payload, owner: req.user._id })

    return res.status(201).json({ success: true, data: { workspace } })
  } catch (error) {
    return next(error)
  }
}

export async function getWorkspaces(req, res, next) {
  try {
    const workspaces = await Workspace.find({ owner: req.user._id }).sort({ createdAt: -1 })

    return res.status(200).json({ success: true, data: { workspaces } })
  } catch (error) {
    return next(error)
  }
}

export async function getWorkspace(req, res, next) {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid workspace ID" })
    }

    const workspace = await Workspace.findOne({ _id: id, owner: req.user._id })
    if (!workspace) {
      return res.status(404).json({ success: false, message: "Workspace not found" })
    }

    return res.status(200).json({ success: true, data: { workspace } })
  } catch (error) {
    return next(error)
  }
}

export async function updateWorkspace(req, res, next) {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid workspace ID" })
    }

    const payload = pickWorkspaceFields(req.body ?? {})

    const workspace = await Workspace.findOneAndUpdate(
      { _id: id, owner: req.user._id },
      payload,
      { new: true, runValidators: true },
    )
    if (!workspace) {
      return res.status(404).json({ success: false, message: "Workspace not found" })
    }

    return res.status(200).json({ success: true, data: { workspace } })
  } catch (error) {
    return next(error)
  }
}

export async function deleteWorkspace(req, res, next) {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid workspace ID" })
    }

    const workspace = await Workspace.findOneAndDelete({ _id: id, owner: req.user._id })
    if (!workspace) {
      return res.status(404).json({ success: false, message: "Workspace not found" })
    }

    return res.status(200).json({
      success: true,
      data: { message: "Workspace deleted successfully" },
    })
  } catch (error) {
    return next(error)
  }
}