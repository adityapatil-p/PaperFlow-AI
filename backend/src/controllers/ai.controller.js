import * as aiService from "../services/ai.service.js"
import { resolveAISubjectContext } from "../services/ai.subject.js"
import { handleAIServiceError } from "../services/ai.errors.js"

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

    const subject = await resolveAISubjectContext(subjectId, req.user._id)
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      })
    }
    if (unit && subject.units.length > 0 && !subject.units.includes(unit)) {
      return res.status(400).json({ success: false, message: "Unit does not belong to the selected subject" })
    }

    const result = await aiService.classifyBloomLevel(questionText, subject.name, unit)

    return res.status(200).json({
      success: true,
      data: result,
    })
  } catch (error) {
    return handleAIServiceError(error, res, next)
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

    const subject = await resolveAISubjectContext(subjectId, req.user._id)
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      })
    }

    const availableByCode = new Map(subject.courseOutcomes.map((co) => [co.code, co]))
    if (availableByCode.size === 0) {
      return res.status(400).json({
        success: false,
        message: "No course outcomes are configured for this subject.",
      })
    }

    const requestedCodes = new Set()
    for (const co of courseOutcomes) {
      if (!co || typeof co.code !== "string" || typeof co.description !== "string") {
        return res.status(400).json({
          success: false,
          message: "Each course outcome must have 'code' and 'description'",
        })
      }
      if (!availableByCode.has(co.code) || requestedCodes.has(co.code)) {
        return res.status(400).json({
          success: false,
          message: "Course outcomes must match unique outcomes configured for this subject.",
        })
      }
      requestedCodes.add(co.code)
    }

    const authoritativeOutcomes = [...requestedCodes].map((code) => availableByCode.get(code))
    const result = await aiService.mapCourseOutcome(questionText, subject.name, authoritativeOutcomes)

    return res.status(200).json({
      success: true,
      data: result,
    })
  } catch (error) {
    return handleAIServiceError(error, res, next)
  }
}