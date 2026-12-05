import * as aiService from "../services/ai.service.js"
import { getSubjectById } from "../lib/academic-subjects.js"

export async function classifyBloom(req, res, next) {
  try {
    const { questionText, subjectId, unit } = req.body

    if (!questionText || typeof questionText !== "string") {
      return res.status(400).json({
        success: false,
        message: "questionText is required and must be a string",
      })
    }

    if (!subjectId || typeof subjectId !== "string") {
      return res.status(400).json({
        success: false,
        message: "subjectId is required",
      })
    }

    const subject = getSubjectById(subjectId)
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      })
    }

    const result = await aiService.classifyBloomLevel(questionText, subject.name, unit)

    return res.status(200).json({
      success: true,
      data: result,
    })
  } catch (error) {
    if (error.message?.includes("OPENAI_API_KEY")) {
      return res.status(503).json({
        success: false,
        message: "AI service not configured. Please configure OPENAI_API_KEY.",
      })
    }
    if (error.message?.includes("API key")) {
      return res.status(503).json({
        success: false,
        message: "AI service authentication failed. Check API key configuration.",
      })
    }
    if (error.message?.includes("rate limit") || error.message?.includes("429")) {
      return res.status(429).json({
        success: false,
        message: "AI service rate limited. Please try again later.",
      })
    }
    return next(error)
  }
}

export async function mapCourseOutcome(req, res, next) {
  try {
    const { questionText, subjectId, courseOutcomes } = req.body

    if (!questionText || typeof questionText !== "string") {
      return res.status(400).json({
        success: false,
        message: "questionText is required and must be a string",
      })
    }

    if (!subjectId || typeof subjectId !== "string") {
      return res.status(400).json({
        success: false,
        message: "subjectId is required",
      })
    }

    if (!Array.isArray(courseOutcomes) || courseOutcomes.length === 0) {
      return res.status(400).json({
        success: false,
        message: "courseOutcomes must be a non-empty array",
      })
    }

    const subject = getSubjectById(subjectId)
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      })
    }

    // Validate course outcomes format
    for (const co of courseOutcomes) {
      if (!co.code || !co.description) {
        return res.status(400).json({
          success: false,
          message: "Each course outcome must have 'code' and 'description'",
        })
      }
    }

    const result = await aiService.mapCourseOutcome(questionText, subject.name, courseOutcomes)

    return res.status(200).json({
      success: true,
      data: result,
    })
  } catch (error) {
    if (error.message?.includes("OPENAI_API_KEY")) {
      return res.status(503).json({
        success: false,
        message: "AI service not configured. Please configure OPENAI_API_KEY.",
      })
    }
    if (error.message?.includes("API key")) {
      return res.status(503).json({
        success: false,
        message: "AI service authentication failed. Check API key configuration.",
      })
    }
    if (error.message?.includes("rate limit") || error.message?.includes("429")) {
      return res.status(429).json({
        success: false,
        message: "AI service rate limited. Please try again later.",
      })
    }
    return next(error)
  }
}