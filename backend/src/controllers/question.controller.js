import mongoose from "mongoose"
import { Question } from "../models/Question.js"
import { PreviousPaper } from "../models/PreviousPaper.js"

const VALID_BLOOM_LEVELS = [
  "Unclassified",
  "Remember",
  "Understand",
  "Apply",
  "Analyze",
  "Evaluate",
  "Create",
]

const VALID_REVIEW_STATUSES = [
  "Pending",
  "Reviewed",
  "Approved",
  "Rejected",
]

const VALID_EXTRACTION_STATUSES = [
  "Manual",
  "Extracted",
  "Verified",
]

const CNS_SUBJECT_ID = "cryptography-network-security"

function isValidObjectId(id) {
  return mongoose.isValidObjectId(id)
}

function buildSharedQuestionFilter(subjectId) {
  return {
    subjectId,
    reviewStatus: "Approved",
    extractionStatus: "Verified",
  }
}

function buildFilter(query, userId) {
  const filter = { createdBy: userId }

  if (query.subjectId) filter.subjectId = query.subjectId
  if (query.sourcePaperId) {
    if (!isValidObjectId(query.sourcePaperId)) return null
    filter.sourcePaperId = query.sourcePaperId
  }
  if (query.sourceYear) filter.sourceYear = Number(query.sourceYear)
  if (query.sourceSession) filter.sourceSession = query.sourceSession
  if (query.sourceExamType) filter.sourceExamType = query.sourceExamType
  if (query.marks) filter.marks = Number(query.marks)
  if (query.unit) filter.unit = query.unit
  if (query.topic) filter.topic = query.topic
  if (query.bloomLevel && VALID_BLOOM_LEVELS.includes(query.bloomLevel)) {
    filter.bloomLevel = query.bloomLevel
  }
  if (query.courseOutcome) filter.courseOutcome = query.courseOutcome
  if (query.reviewStatus && VALID_REVIEW_STATUSES.includes(query.reviewStatus)) {
    filter.reviewStatus = query.reviewStatus
  }
  if (query.extractionStatus && VALID_EXTRACTION_STATUSES.includes(query.extractionStatus)) {
    filter.extractionStatus = query.extractionStatus
  }

  if (query.search) {
    const searchRegex = new RegExp(query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")
    filter.$or = [
      { questionText: searchRegex },
      { topic: searchRegex },
      { unit: searchRegex },
    ]
  }

  return filter
}

function parsePagination(query) {
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20))
  const skip = (page - 1) * limit
  return { page, limit, skip }
}

function validateQuestionPayload(body, requireText = true) {
  const errors = []

  if (requireText && (typeof body.questionText !== "string" || !body.questionText.trim())) {
    errors.push("Question text is required")
  }
  if (body.questionText !== undefined && typeof body.questionText === "string" && body.questionText.trim().length > 5000) {
    errors.push("Question text cannot exceed 5000 characters")
  }
  if (body.modelAnswer !== undefined && typeof body.modelAnswer !== "string") {
    errors.push("Model answer must be a string")
  }
  if (typeof body.modelAnswer === "string" && body.modelAnswer.trim().length > 10000) {
    errors.push("Model answer cannot exceed 10000 characters")
  }

  if (requireText && (typeof body.subjectId !== "string" || !body.subjectId.trim())) {
    errors.push("Subject ID is required")
  }

  if (body.difficulty !== undefined && !["easy", "medium", "hard"].includes(body.difficulty)) {
    errors.push("Invalid difficulty. Valid values: easy, medium, hard")
  }
  if (body.keywords !== undefined && (
    !Array.isArray(body.keywords) ||
    body.keywords.some((keyword) => typeof keyword !== "string")
  )) {
    errors.push("Keywords must be an array of strings")
  }

  if (body.marks !== undefined) {
    const marks = Number(body.marks)
    if (!Number.isInteger(marks) || marks < 1) {
      errors.push("Marks must be a positive integer")
    }
  }

  if (body.bloomLevel !== undefined && !VALID_BLOOM_LEVELS.includes(body.bloomLevel)) {
    errors.push(`Invalid bloom level. Valid values: ${VALID_BLOOM_LEVELS.join(", ")}`)
  }

  if (body.reviewStatus !== undefined && !VALID_REVIEW_STATUSES.includes(body.reviewStatus)) {
    errors.push(`Invalid review status. Valid values: ${VALID_REVIEW_STATUSES.join(", ")}`)
  }

  if (body.extractionStatus !== undefined && !VALID_EXTRACTION_STATUSES.includes(body.extractionStatus)) {
    errors.push(`Invalid extraction status. Valid values: ${VALID_EXTRACTION_STATUSES.join(", ")}`)
  }

  if (body.sourcePaperId !== undefined && body.sourcePaperId !== null && body.sourcePaperId !== "") {
    if (!isValidObjectId(body.sourcePaperId)) {
      errors.push("Invalid sourcePaperId format")
    }
  }

  if (body.sourceYear !== undefined && body.sourceYear !== null && body.sourceYear !== "") {
    const year = Number(body.sourceYear)
    if (!Number.isInteger(year) || year < 1900 || year > 2100) {
      errors.push("Invalid source year")
    }
  }

  return errors
}

export async function createQuestion(req, res, next) {
  try {
    const errors = validateQuestionPayload(req.body, true)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors.join("; ") })
    }

    if (req.body.sourcePaperId) {
      const paper = await PreviousPaper.findOne({ _id: req.body.sourcePaperId, createdBy: req.user._id })
      if (!paper) {
        return res.status(400).json({ success: false, message: "Source paper not found or access denied" })
      }
    }

    const payload = {
      questionText: req.body.questionText.trim(),
      modelAnswer: req.body.modelAnswer?.trim() || "",
      subjectId: req.body.subjectId.trim(),
      sourcePaperId: req.body.sourcePaperId || null,
      sourceInstitution: req.body.sourceInstitution?.trim() || "",
      sourceExamType: req.body.sourceExamType?.trim() || "",
      sourceSession: req.body.sourceSession?.trim() || "",
      sourceYear: req.body.sourceYear ? Number(req.body.sourceYear) : null,
      sourcePage: req.body.sourcePage?.trim() || "",
      marks: Number(req.body.marks),
      difficulty: req.body.difficulty || "medium",
      unit: req.body.unit?.trim() || "",
      topic: req.body.topic?.trim() || "",
      bloomLevel: req.body.bloomLevel || "Unclassified",
      courseOutcome: req.body.courseOutcome?.trim() || "Unmapped",
      questionType: req.body.questionType || "Short Answer",
      keywords: Array.isArray(req.body.keywords)
        ? req.body.keywords.map((keyword) => keyword.trim()).filter(Boolean)
        : [],
      questionNumber: req.body.questionNumber?.trim() || "",
      extractionStatus: req.body.extractionStatus || "Manual",
      reviewStatus: req.body.reviewStatus || "Pending",
      createdBy: req.user._id,
    }

    const question = await Question.create(payload)

    return res.status(201).json({ success: true, data: { question } })
  } catch (error) {
    return next(error)
  }
}

export async function getQuestions(req, res, next) {
  try {
    const filter = buildFilter(req.query, req.user._id)
    if (filter === null) {
      return res.status(400).json({ success: false, message: "Invalid sourcePaperId format" })
    }

    const { page, limit, skip } = parsePagination(req.query)

    const [questions, total] = await Promise.all([
      Question.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Question.countDocuments(filter),
    ])

    const totalPages = Math.ceil(total / limit)

    return res.status(200).json({
      success: true,
      data: {
        questions,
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

export async function getQuestion(req, res, next) {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid question ID" })
    }

    const question = await Question.findOne({ _id: id, createdBy: req.user._id })
    if (!question) {
      return res.status(404).json({ success: false, message: "Question not found" })
    }

    return res.status(200).json({ success: true, data: { question } })
  } catch (error) {
    return next(error)
  }
}

export async function updateQuestion(req, res, next) {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid question ID" })
    }

    const errors = validateQuestionPayload(req.body, false)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors.join("; ") })
    }

    if (req.body.sourcePaperId) {
      const paper = await PreviousPaper.findOne({ _id: req.body.sourcePaperId, createdBy: req.user._id })
      if (!paper) {
        return res.status(400).json({ success: false, message: "Source paper not found or access denied" })
      }
    }

    const updateData = {}
    const allowedFields = [
      "questionText",
      "modelAnswer",
      "subjectId",
      "sourcePaperId",
      "sourceInstitution",
      "sourceExamType",
      "sourceSession",
      "sourceYear",
      "sourcePage",
      "marks",
      "difficulty",
      "unit",
      "topic",
      "bloomLevel",
      "courseOutcome",
      "questionType",
      "keywords",
      "questionNumber",
      "extractionStatus",
      "reviewStatus",
    ]

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === "keywords" && Array.isArray(req.body[field])) {
          updateData[field] = req.body[field].map((keyword) => keyword.trim()).filter(Boolean)
        } else if (typeof req.body[field] === "string") {
          updateData[field] = req.body[field].trim()
        } else if (field === "sourceYear" && (req.body[field] === null || req.body[field] === "")) {
          updateData[field] = null
        } else if (field === "sourcePaperId" && (req.body[field] === null || req.body[field] === "")) {
          updateData[field] = null
        } else {
          updateData[field] = req.body[field]
        }
      }
    }

    if (updateData.marks !== undefined) {
      updateData.marks = Number(updateData.marks)
    }
    if (updateData.sourceYear !== undefined && updateData.sourceYear !== null) {
      updateData.sourceYear = Number(updateData.sourceYear)
    }

    const question = await Question.findOneAndUpdate(
      { _id: id, createdBy: req.user._id },
      updateData,
      { new: true, runValidators: true }
    )

    if (!question) {
      return res.status(404).json({ success: false, message: "Question not found" })
    }

    return res.status(200).json({ success: true, data: { question } })
  } catch (error) {
    return next(error)
  }
}

export async function deleteQuestion(req, res, next) {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid question ID" })
    }

    const question = await Question.findOneAndDelete({ _id: id, createdBy: req.user._id })
    if (!question) {
      return res.status(404).json({ success: false, message: "Question not found" })
    }

    return res.status(200).json({
      success: true,
      data: { message: "Question deleted successfully" },
    })
  } catch (error) {
    return next(error)
  }
}

export async function getSharedQuestions(req, res, next) {
  try {
    const { subjectId, page, limit } = req.query
    if (!subjectId) {
      return res.status(400).json({ success: false, message: "subjectId is required" })
    }
    const filter = buildSharedQuestionFilter(subjectId)
    const pageNum = Math.max(1, Number(page) || 1)
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 100))
    const skip = (pageNum - 1) * limitNum

    const [questions, total] = await Promise.all([
      Question.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Question.countDocuments(filter),
    ])

    const totalPages = Math.ceil(total / limitNum)

    return res.status(200).json({
      success: true,
      data: {
        questions,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
        },
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function getCnsQuestionDiagnostics(req, res, next) {
  try {
    const sharedQuestionFilter = buildSharedQuestionFilter(CNS_SUBJECT_ID)
    const [diagnostics] = await Question.aggregate([
      { $match: { subjectId: CNS_SUBJECT_ID } },
      {
        $facet: {
          total: [{ $count: "count" }],
          approved: [{ $match: { reviewStatus: "Approved" } }, { $count: "count" }],
          verified: [{ $match: { extractionStatus: "Verified" } }, { $count: "count" }],
          approvedAndVerified: [
            { $match: sharedQuestionFilter },
            { $count: "count" },
          ],
          eligibleByUnit: [
            { $match: sharedQuestionFilter },
            {
              $group: {
                _id: { $ifNull: ["$unit", ""] },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
          ],
        },
      },
    ])

    if (!diagnostics) {
      throw new Error("Question diagnostics aggregation returned no result")
    }

    const count = (facet) => facet[0]?.count ?? 0

    return res.status(200).json({
      success: true,
      data: {
        counts: {
          total: count(diagnostics.total),
          approved: count(diagnostics.approved),
          verified: count(diagnostics.verified),
          approvedAndVerified: count(diagnostics.approvedAndVerified),
        },
        eligibleByUnit: diagnostics.eligibleByUnit.map(({ _id, count: unitCount }) => ({
          unit: typeof _id === "string" && _id.trim() ? _id.trim() : "(unspecified)",
          count: unitCount,
        })),
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function bulkApproveVerify(req, res, next) {
  try {
    const { subjectId, sourcePaperId } = req.body
    if (!subjectId) {
      return res.status(400).json({ success: false, message: "subjectId is required" })
    }
    const filter = { subjectId }
    if (sourcePaperId) {
      if (!mongoose.isValidObjectId(sourcePaperId)) {
        return res.status(400).json({ success: false, message: "Invalid sourcePaperId" })
      }
      filter.sourcePaperId = sourcePaperId
    }
    const result = await Question.updateMany(
      { ...filter, $or: [{ reviewStatus: { $ne: "Approved" } }, { extractionStatus: { $ne: "Verified" } }] },
      { $set: { reviewStatus: "Approved", extractionStatus: "Verified" } }
    )
    return res.status(200).json({
      success: true,
      data: {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
      },
    })
  } catch (error) {
    return next(error)
  }
}