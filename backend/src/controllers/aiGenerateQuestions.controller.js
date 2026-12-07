import mongoose from "mongoose"
import * as aiService from "../services/ai.service.js"
import { resolveAISubjectContext } from "../services/ai.subject.js"
import { handleAIServiceError } from "../services/ai.errors.js"
import { Blueprint } from "../models/Blueprint.js"

const VALID_QUESTION_TYPES = [
  "MCQ",
  "Short Answer",
  "Long Answer",
  "Essay",
  "Problem Solving",
  "Case Study",
  "Descriptive",
  "Diagram",
  "Derivation",
  "Proof",
  "Programming",
  "Numerical",
  "Other",
]

const VALID_BLOOM_LEVELS = [
  "remember",
  "understand",
  "apply",
  "analyze",
  "evaluate",
  "create",
]

function normalizeBlueprintQuestionType(questionType) {
  const aliases = {
    "MCQ": ["mcq"],
    "Short Answer": ["short-answer", "very-short-answer"],
    "Long Answer": ["long-answer"],
    "Essay": ["descriptive"],
    "Case Study": ["case-study"],
    "Descriptive": ["descriptive"],
    "Problem Solving": ["short-answer", "long-answer"],
    "Numerical": ["short-answer", "long-answer"],
    "Diagram": ["descriptive", "long-answer"],
    "Derivation": ["long-answer"],
    "Proof": ["long-answer"],
    "Programming": ["long-answer"],
  }
  return aliases[questionType] ?? []
}

function validateBlueprintCapacity(blueprint, { unit, bloomLevel, courseOutcome, questionType, marks, count }) {
  const requestedMarks = marks * count
  if (requestedMarks > blueprint.totalMarks) {
    return "Generated question marks cannot exceed the locked blueprint total."
  }

  const blueprintTypes = normalizeBlueprintQuestionType(questionType)
  const sections = blueprint.sections?.length ? blueprint.sections : blueprint.rows ?? []
  if (sections.length > 0) {
    const compatible = sections.filter(
      (section) => section.marksPerQuestion === marks
        && (!section.questionType || blueprintTypes.includes(section.questionType)),
    )
    if (compatible.reduce((sum, section) => sum + section.questionCount, 0) < count) {
      return "The selected marks, type, and count do not fit the locked blueprint sections."
    }
  }

  const groupSlots = (blueprint.questionGroups ?? []).flatMap((group) =>
    (group.questions ?? []).map((question) => ({ unit: group.unit, marks: question.marks })),
  )
  if (groupSlots.length > 0) {
    const compatibleSlots = groupSlots.filter((slot) => slot.unit === unit && slot.marks === marks)
    if (compatibleSlots.length < count) {
      return "The selected unit, marks, and count do not fit the locked blueprint groups."
    }
  }

  if (blueprint.unitDistributionEnabled) {
    const allocation = blueprint.unitDistribution?.find(
      (item) => item.unitId === unit || item.unitLabel === unit,
    )
    if (!allocation || allocation.marks < requestedMarks) {
      return "The selected unit does not have enough marks in the locked blueprint."
    }
  }

  if (blueprint.bloomDistributionEnabled) {
    const allocation = blueprint.bloomDistribution?.find(
      (item) => item.bloomLevel === bloomLevel,
    )
    if (!allocation || allocation.marks < requestedMarks) {
      return "The selected Bloom level does not have enough marks in the locked blueprint."
    }
  }

  if (blueprint.coDistributionEnabled) {
    const allocation = blueprint.coDistribution?.find(
      (item) => item.coCode === courseOutcome,
    )
    if (!allocation || allocation.marks < requestedMarks) {
      return "The selected course outcome does not have enough marks in the locked blueprint."
    }
  }

  return null
}

export async function generateQuestions(req, res, next) {
  try {
    const {
      subjectId,
      blueprintId,
      unit,
      questionType,
      marks,
      bloomLevel,
      courseOutcome,
      count,
      syllabusContext,
      coOptions,
      difficulty,
    } = req.body

    // Validate required fields
    if (!subjectId || typeof subjectId !== "string") {
      return res.status(400).json({ success: false, message: "subjectId is required" })
    }
    if (blueprintId !== undefined && (typeof blueprintId !== "string" || !mongoose.isValidObjectId(blueprintId))) {
      return res.status(400).json({ success: false, message: "Valid blueprintId is required" })
    }
    if (!unit || typeof unit !== "string") {
      return res.status(400).json({ success: false, message: "unit is required" })
    }
    if (!questionType || typeof questionType !== "string") {
      return res.status(400).json({ success: false, message: "questionType is required" })
    }
    if (marks === undefined || marks === null) {
      return res.status(400).json({ success: false, message: "marks is required" })
    }
    if (!bloomLevel || typeof bloomLevel !== "string") {
      return res.status(400).json({ success: false, message: "bloomLevel is required" })
    }
    if (count === undefined || count === null) {
      return res.status(400).json({ success: false, message: "count is required" })
    }

    // Validate subject exists
    const subject = await resolveAISubjectContext(subjectId, req.user._id)
    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found" })
    }

    if (subject.units.length === 0) {
      return res.status(400).json({ success: false, message: "No units are configured for this subject." })
    }
    if (!subject.units.includes(unit)) {
      return res.status(400).json({ success: false, message: "Unit does not belong to the selected subject" })
    }

    // Validate questionType
    if (!VALID_QUESTION_TYPES.includes(questionType)) {
      return res.status(400).json({
        success: false,
        message: `Invalid questionType. Valid values: ${VALID_QUESTION_TYPES.join(", ")}`
      })
    }

    // Validate bloomLevel
    const normalizedBloomLevel = bloomLevel.toLowerCase()
    if (!VALID_BLOOM_LEVELS.includes(normalizedBloomLevel)) {
      return res.status(400).json({
        success: false,
        message: `Invalid bloomLevel. Valid values: ${VALID_BLOOM_LEVELS.join(", ")}`
      })
    }

    // Validate marks
    const marksNum = Number(marks)
    if (!Number.isInteger(marksNum) || marksNum < 1) {
      return res.status(400).json({ success: false, message: "marks must be a positive integer" })
    }

    // Validate count
    const countNum = Number(count)
    if (!Number.isInteger(countNum) || countNum < 1 || countNum > 10) {
      return res.status(400).json({ success: false, message: "count must be an integer between 1 and 10" })
    }

    // Validate courseOutcome if provided
    if (courseOutcome !== undefined && courseOutcome !== null && courseOutcome !== "") {
      if (typeof courseOutcome !== "string") {
        return res.status(400).json({ success: false, message: "courseOutcome must be a string" })
      }
      if (courseOutcome !== "Unmapped" && !subject.courseOutcomes.some((co) => co.code === courseOutcome)) {
        return res.status(400).json({ success: false, message: "Course outcome does not belong to the selected subject." })
      }
    }

    const difficultyValue = difficulty || subject.difficulty || "medium"
    if (!["easy", "medium", "hard"].includes(difficultyValue)) {
      return res.status(400).json({ success: false, message: "difficulty must be easy, medium, or hard" })
    }

    // Validate syllabusContext if provided
    if (syllabusContext !== undefined && syllabusContext !== null && syllabusContext !== "") {
      if (typeof syllabusContext !== "string") {
        return res.status(400).json({ success: false, message: "syllabusContext must be a string" })
      }
    }

    // Validate coOptions if provided
    if (coOptions !== undefined) {
      if (!Array.isArray(coOptions)) {
        return res.status(400).json({ success: false, message: "coOptions must be an array" })
      }
      for (const co of coOptions) {
        if (!co || typeof co.code !== "string" || typeof co.description !== "string") {
          return res.status(400).json({ success: false, message: "Each coOption must have 'code' and 'description'" })
        }
        if (!subject.courseOutcomes.some((available) => available.code === co.code)) {
          return res.status(400).json({ success: false, message: "coOptions must match outcomes configured for this subject." })
        }
      }
    }

    const blueprintQuery = {
      subjectId,
      createdBy: req.user._id,
      locked: true,
      isValid: true,
    }
    if (blueprintId) blueprintQuery._id = blueprintId
    const blueprint = await Blueprint.findOne(blueprintQuery).sort({ updatedAt: -1 })
    if (
      !blueprint
      || Number(blueprint.lockedTotalMarks) !== Number(blueprint.totalMarks)
    ) {
      return res.status(409).json({
        success: false,
        message: "A valid, saved, locked blueprint with matching marks is required before generating questions.",
      })
    }

    const blueprintError = validateBlueprintCapacity(blueprint, {
      unit,
      bloomLevel: normalizedBloomLevel,
      courseOutcome: courseOutcome || "Unmapped",
      questionType,
      marks: marksNum,
      count: countNum,
    })
    if (blueprintError) {
      return res.status(400).json({ success: false, message: blueprintError })
    }

    // Generate questions using AI service
    const result = await aiService.generateQuestions({
      subjectId,
      subjectName: subject.name,
      unit,
      questionType,
      marks: marksNum,
      bloomLevel: normalizedBloomLevel,
      difficulty: difficultyValue,
      courseOutcome: courseOutcome || "Unmapped",
      count: countNum,
      syllabusContext,
      coOptions: subject.courseOutcomes,
      blueprint,
    })

    return res.status(200).json({
      success: true,
      data: result
    })
  } catch (error) {
    return handleAIServiceError(error, res, next)
  }
}
