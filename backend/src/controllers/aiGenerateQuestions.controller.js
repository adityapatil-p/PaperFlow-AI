import * as aiService from "../services/ai.service.js"
import { getSubjectById } from "../lib/academic-subjects.js"

const VALID_QUESTION_TYPES = [
  "MCQ",
  "Short Answer",
  "Long Answer",
  "Essay",
  "Problem Solving",
  "Case Study",
  "Diagram",
  "Derivation",
  "Proof",
  "Programming",
  "Other",
]

const VALID_BLOOM_LEVELS = [
  "Unclassified",
  "Remember",
  "Understand",
  "Apply",
  "Analyze",
  "Evaluate",
  "Create",
]

function getSubjectUnits(subjectId) {
  const subject = getSubjectById(subjectId)
  return subject?.units || []
}

export async function generateQuestions(req, res, next) {
  try {
    const { 
      subjectId, 
      unit, 
      questionType, 
      marks, 
      bloomLevel, 
      courseOutcome, 
      count, 
      syllabusContext,
      coOptions 
    } = req.body

    // Validate required fields
    if (!subjectId || typeof subjectId !== "string") {
      return res.status(400).json({ success: false, message: "subjectId is required" })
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
    const subject = getSubjectById(subjectId)
    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found" })
    }

    // Validate unit belongs to subject
    const subjectUnits = getSubjectUnits(subjectId)
    if (subjectUnits.length > 0 && !subjectUnits.includes(unit)) {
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
    if (!VALID_BLOOM_LEVELS.includes(bloomLevel)) {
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
        if (!co.code || !co.description) {
          return res.status(400).json({ success: false, message: "Each coOption must have 'code' and 'description'" })
        }
      }
    }

    // Generate questions using AI service
    const result = await aiService.generateQuestions({
      subjectId,
      subjectName: subject.name,
      unit,
      questionType,
      marks: marksNum,
      bloomLevel,
      courseOutcome: courseOutcome || "Unmapped",
      count: countNum,
      syllabusContext,
      coOptions: coOptions || []
    })

    return res.status(200).json({
      success: true,
      data: result
    })
  } catch (error) {
    if (error.message?.includes("OPENAI_API_KEY")) {
      return res.status(503).json({
        success: false,
        message: "AI service not configured. Please configure OPENAI_API_KEY."
      })
    }
    if (error.message?.includes("API key")) {
      return res.status(503).json({
        success: false,
        message: "AI service authentication failed. Check API key configuration."
      })
    }
    if (error.message?.includes("rate limit") || error.message?.includes("429")) {
      return res.status(429).json({
        success: false,
        message: "AI service rate limited. Please try again later."
      })
    }
    if (error.message?.includes("Invalid bloom level") || error.message?.includes("Invalid question type")) {
      return res.status(400).json({ success: false, message: error.message })
    }
    return next(error)
  }
}