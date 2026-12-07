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

  // Validate optional extended fields if present
  if (body.sections && Array.isArray(body.sections)) {
    for (let i = 0; i < body.sections.length; i++) {
      const s = body.sections[i]
      if (!s.id || typeof s.id !== "string") {
        errors.push(`Section ${i + 1}: id is required`)
      }
      if (!s.label || typeof s.label !== "string" || !s.label.trim()) {
        errors.push(`Section ${i + 1}: label is required`)
      }
      const validTypes = ["mcq", "very-short-answer", "short-answer", "long-answer", "descriptive", "case-study"]
      if (!s.questionType || !validTypes.includes(s.questionType)) {
        errors.push(`Section ${i + 1}: invalid questionType`)
      }
      const qCount = Number(s.questionCount)
      if (!Number.isInteger(qCount) || qCount < 1) {
        errors.push(`Section ${i + 1}: question count must be a positive integer`)
      }
      const mPerQ = Number(s.marksPerQuestion)
      if (!Number.isInteger(mPerQ) || mPerQ < 1) {
        errors.push(`Section ${i + 1}: marks per question must be a positive integer`)
      }
      const sTotal = Number(s.totalMarks)
      if (!Number.isInteger(sTotal) || sTotal < 1) {
        errors.push(`Section ${i + 1}: total marks must be a positive integer`)
      }
      if (Number.isInteger(qCount) && Number.isInteger(mPerQ) && qCount >= 1 && mPerQ >= 1) {
        if (sTotal !== qCount * mPerQ) {
          errors.push(`Section ${i + 1}: total marks (${sTotal}) must equal questionCount × marksPerQuestion (${qCount * mPerQ})`)
        }
      }
    }
    const sectionsTotal = body.sections.reduce((sum, s) => sum + Number(s.totalMarks || 0), 0)
    if (body.totalMarks !== undefined && sectionsTotal !== Number(body.totalMarks)) {
      errors.push(`Sections total (${sectionsTotal}) must equal blueprint total marks (${body.totalMarks})`)
    }
  }

  if (body.unitDistributionEnabled !== false && Array.isArray(body.unitDistribution)) {
    const sum = body.unitDistribution.reduce((acc, d) => acc + Number(d.marks || 0), 0)
    if (body.totalMarks !== undefined && sum !== Number(body.totalMarks)) {
      errors.push(`Unit distribution total (${sum}) must equal blueprint total marks (${body.totalMarks})`)
    }
  }

  if (body.bloomDistributionEnabled !== false && Array.isArray(body.bloomDistribution)) {
    const sum = body.bloomDistribution.reduce((acc, d) => acc + Number(d.marks || 0), 0)
    if (body.totalMarks !== undefined && sum !== Number(body.totalMarks)) {
      errors.push(`Bloom distribution total (${sum}) must equal blueprint total marks (${body.totalMarks})`)
    }
  }

  if (body.coDistributionEnabled !== false && Array.isArray(body.coDistribution)) {
    const sum = body.coDistribution.reduce((acc, d) => acc + Number(d.marks || 0), 0)
    if (body.totalMarks !== undefined && sum !== Number(body.totalMarks)) {
      errors.push(`CO distribution total (${sum}) must equal blueprint total marks (${body.totalMarks})`)
    }
  }

  return errors
}

function normalizeRows(rows) {
  return rows.map((row) => ({
    label: row.label.trim(),
    questionCount: Number(row.questionCount),
    marksPerQuestion: Number(row.marksPerQuestion),
    questionType: row.questionType || "short-answer",
  }))
}

function normalizeSections(sections) {
  if (!sections || !Array.isArray(sections)) return []
  return sections.map((s) => ({
    id: s.id,
    label: s.label.trim(),
    questionType: s.questionType,
    questionCount: Number(s.questionCount),
    marksPerQuestion: Number(s.marksPerQuestion),
    totalMarks: Number(s.totalMarks),
  }))
}

function normalizeUnitDistribution(dist) {
  if (!dist || !Array.isArray(dist)) return []
  return dist.map((d) => ({
    unitId: d.unitId?.trim() || "",
    unitLabel: d.unitLabel?.trim() || "",
    marks: Number(d.marks || 0),
  }))
}

function normalizeBloomDistribution(dist) {
  if (!dist || !Array.isArray(dist)) return []
  return dist.map((d) => ({
    bloomLevel: d.bloomLevel,
    marks: Number(d.marks || 0),
  }))
}

function normalizeCoDistribution(dist) {
  if (!dist || !Array.isArray(dist)) return []
  return dist.map((d) => ({
    coCode: d.coCode?.trim() || "",
    coDescription: d.coDescription?.trim() || "",
    marks: Number(d.marks || 0),
  }))
}

function normalizeFeasibility(feasibility) {
  if (!feasibility || typeof feasibility !== "object") return undefined
  return {
    items: Array.isArray(feasibility.items)
      ? feasibility.items.map((item) => ({
          requirement: item.requirement?.trim() || "",
          required: Number(item.required || 0),
          available: Number(item.available || 0),
          status: item.status || "warning",
        }))
      : [],
    overall: feasibility.overall || "warning",
    message: feasibility.message?.trim() || "",
  }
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
      // Extended fields
      patternId: req.body.patternId?.trim(),
      patternLabel: req.body.patternLabel?.trim(),
      university: req.body.university?.trim(),
      maximumMarks: req.body.maximumMarks !== undefined ? Number(req.body.maximumMarks) : undefined,
      duration: req.body.duration?.trim(),
      totalUnits: req.body.totalUnits !== undefined ? Number(req.body.totalUnits) : undefined,
      instructions: Array.isArray(req.body.instructions) ? req.body.instructions.map((i) => i.trim()) : [],
      questionGroups: req.body.questionGroups || [],
      totalQuestions: req.body.totalQuestions !== undefined ? Number(req.body.totalQuestions) : undefined,
      choiceQuestions: req.body.choiceQuestions !== undefined ? Number(req.body.choiceQuestions) : undefined,
      validationErrors: Array.isArray(req.body.validationErrors) ? req.body.validationErrors.map((e) => e.trim()) : [],
      locked: Boolean(req.body.locked),
      lockedPatternValue: req.body.lockedPatternValue?.trim(),
      lockedTotalMarks: req.body.lockedTotalMarks !== undefined ? Number(req.body.lockedTotalMarks) : undefined,
      sections: normalizeSections(req.body.sections),
      unitDistribution: normalizeUnitDistribution(req.body.unitDistribution),
      bloomDistribution: normalizeBloomDistribution(req.body.bloomDistribution),
      coDistribution: normalizeCoDistribution(req.body.coDistribution),
      feasibility: normalizeFeasibility(req.body.feasibility),
      unitDistributionEnabled: Boolean(req.body.unitDistributionEnabled),
      bloomDistributionEnabled: Boolean(req.body.bloomDistributionEnabled),
      coDistributionEnabled: Boolean(req.body.coDistributionEnabled),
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
    // Extended fields
    if (req.body.patternId !== undefined) updateData.patternId = req.body.patternId.trim()
    if (req.body.patternLabel !== undefined) updateData.patternLabel = req.body.patternLabel.trim()
    if (req.body.university !== undefined) updateData.university = req.body.university.trim()
    if (req.body.maximumMarks !== undefined) updateData.maximumMarks = Number(req.body.maximumMarks)
    if (req.body.duration !== undefined) updateData.duration = req.body.duration.trim()
    if (req.body.totalUnits !== undefined) updateData.totalUnits = Number(req.body.totalUnits)
    if (req.body.instructions !== undefined) updateData.instructions = Array.isArray(req.body.instructions) ? req.body.instructions.map((i) => i.trim()) : []
    if (req.body.questionGroups !== undefined) updateData.questionGroups = req.body.questionGroups
    if (req.body.totalQuestions !== undefined) updateData.totalQuestions = Number(req.body.totalQuestions)
    if (req.body.choiceQuestions !== undefined) updateData.choiceQuestions = Number(req.body.choiceQuestions)
    if (req.body.validationErrors !== undefined) updateData.validationErrors = Array.isArray(req.body.validationErrors) ? req.body.validationErrors.map((e) => e.trim()) : []
    if (req.body.locked !== undefined) updateData.locked = Boolean(req.body.locked)
    if (req.body.lockedPatternValue !== undefined) updateData.lockedPatternValue = req.body.lockedPatternValue.trim()
    if (req.body.lockedTotalMarks !== undefined) updateData.lockedTotalMarks = Number(req.body.lockedTotalMarks)
    if (req.body.sections !== undefined) updateData.sections = normalizeSections(req.body.sections)
    if (req.body.unitDistribution !== undefined) updateData.unitDistribution = normalizeUnitDistribution(req.body.unitDistribution)
    if (req.body.bloomDistribution !== undefined) updateData.bloomDistribution = normalizeBloomDistribution(req.body.bloomDistribution)
    if (req.body.coDistribution !== undefined) updateData.coDistribution = normalizeCoDistribution(req.body.coDistribution)
    if (req.body.feasibility !== undefined) updateData.feasibility = normalizeFeasibility(req.body.feasibility)
    if (req.body.unitDistributionEnabled !== undefined) updateData.unitDistributionEnabled = Boolean(req.body.unitDistributionEnabled)
    if (req.body.bloomDistributionEnabled !== undefined) updateData.bloomDistributionEnabled = Boolean(req.body.bloomDistributionEnabled)
    if (req.body.coDistributionEnabled !== undefined) updateData.coDistributionEnabled = Boolean(req.body.coDistributionEnabled)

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