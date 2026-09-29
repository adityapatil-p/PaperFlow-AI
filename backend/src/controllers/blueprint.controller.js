import mongoose from "mongoose"
import { Blueprint } from "../models/Blueprint.js"

function isValidObjectId(id) {
  return mongoose.isValidObjectId(id)
}

function validateBlueprintPayload(body, requireName = true) {
  const errors = []

  if (requireName && (typeof body.name !== "string" || !body.name.trim())) {
    errors.push("Blueprint name is required")
  }

  if (body.name !== undefined && typeof body.name === "string" && body.name.trim().length > 150) {
    errors.push("Blueprint name cannot exceed 150 characters")
  }

  if (body.description !== undefined && typeof body.description === "string" && body.description.trim().length > 500) {
    errors.push("Description cannot exceed 500 characters")
  }

  if (requireName && (typeof body.subjectId !== "string" || !body.subjectId.trim())) {
    errors.push("Subject ID is required")
  }

  if (body.totalMarks !== undefined) {
    const totalMarks = Number(body.totalMarks)
    if (!Number.isInteger(totalMarks) || totalMarks < 1) {
      errors.push("Total marks must be a positive integer")
    }
  } else if (requireName) {
    errors.push("Total marks is required")
  }

  if (!body.rows || !Array.isArray(body.rows) || body.rows.length === 0) {
    if (requireName) {
      errors.push("Blueprint must have at least one row")
    }
  } else {
    let calculatedTotal = 0
    for (let i = 0; i < body.rows.length; i++) {
      const row = body.rows[i]
      if (!row.label || typeof row.label !== "string" || !row.label.trim()) {
        errors.push(`Row ${i + 1}: label is required`)
      }
      if (row.label && row.label.trim().length > 100) {
        errors.push(`Row ${i + 1}: label cannot exceed 100 characters`)
      }
      const qCount = Number(row.questionCount)
      if (!Number.isInteger(qCount) || qCount < 1) {
        errors.push(`Row ${i + 1}: question count must be a positive integer`)
      }
      const mPerQ = Number(row.marksPerQuestion)
      if (!Number.isInteger(mPerQ) || mPerQ < 1) {
        errors.push(`Row ${i + 1}: marks per question must be a positive integer`)
      }
      if (Number.isInteger(qCount) && Number.isInteger(mPerQ) && qCount >= 1 && mPerQ >= 1) {
        calculatedTotal += qCount * mPerQ
      }
    }

    if (body.totalMarks !== undefined && calculatedTotal !== Number(body.totalMarks)) {
      errors.push(`Row totals (${calculatedTotal}) must equal blueprint total marks (${body.totalMarks})`)
    }
  }

  return errors
}

function normalizeRows(rows) {
  return rows.map((row) => ({
    label: row.label.trim(),
    questionCount: Number(row.questionCount),
    marksPerQuestion: Number(row.marksPerQuestion),
  }))
}

export async function createBlueprint(req, res, next) {
  try {
    const errors = validateBlueprintPayload(req.body, true)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors.join("; ") })
    }

    const payload = {
      name: req.body.name.trim(),
      description: req.body.description?.trim() || "",
      subjectId: req.body.subjectId.trim(),
      totalMarks: Number(req.body.totalMarks),
      rows: normalizeRows(req.body.rows),
      createdBy: req.user._id,
    }

    const blueprint = await Blueprint.create(payload)

    return res.status(201).json({ success: true, data: { blueprint } })
  } catch (error) {
    return next(error)
  }
}

export async function getBlueprints(req, res, next) {
  try {
    const filter = { createdBy: req.user._id }
    if (req.query.subjectId) {
      filter.subjectId = req.query.subjectId
    }

    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20))
    const skip = (page - 1) * limit

    const [blueprints, total] = await Promise.all([
      Blueprint.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Blueprint.countDocuments(filter),
    ])

    const totalPages = Math.ceil(total / limit)

    return res.status(200).json({
      success: true,
      data: {
        blueprints,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function getBlueprint(req, res, next) {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid blueprint ID" })
    }

    const blueprint = await Blueprint.findOne({ _id: id, createdBy: req.user._id })
    if (!blueprint) {
      return res.status(404).json({ success: false, message: "Blueprint not found" })
    }

    return res.status(200).json({ success: true, data: { blueprint } })
  } catch (error) {
    return next(error)
  }
}

export async function updateBlueprint(req, res, next) {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid blueprint ID" })
    }

    const errors = validateBlueprintPayload(req.body, false)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors.join("; ") })
    }

    const updateData = {}
    if (req.body.name !== undefined) updateData.name = req.body.name.trim()
    if (req.body.description !== undefined) updateData.description = req.body.description?.trim() || ""
    if (req.body.subjectId !== undefined) updateData.subjectId = req.body.subjectId.trim()
    if (req.body.totalMarks !== undefined) updateData.totalMarks = Number(req.body.totalMarks)
    if (req.body.rows !== undefined) updateData.rows = normalizeRows(req.body.rows)

    const blueprint = await Blueprint.findOneAndUpdate(
      { _id: id, createdBy: req.user._id },
      updateData,
      { new: true, runValidators: true }
    )

    if (!blueprint) {
      return res.status(404).json({ success: false, message: "Blueprint not found" })
    }

    return res.status(200).json({ success: true, data: { blueprint } })
  } catch (error) {
    return next(error)
  }
}

export async function deleteBlueprint(req, res, next) {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid blueprint ID" })
    }

    const blueprint = await Blueprint.findOneAndDelete({ _id: id, createdBy: req.user._id })
    if (!blueprint) {
      return res.status(404).json({ success: false, message: "Blueprint not found" })
    }

    return res.status(200).json({
      success: true,
      data: { message: "Blueprint deleted successfully" },
    })
  } catch (error) {
    return next(error)
  }
}