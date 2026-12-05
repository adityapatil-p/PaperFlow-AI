import mongoose from "mongoose"
import * as aiService from "../services/ai.service.js"
import { getSubjectById, getCourseOutcomes } from "../lib/academic-subjects.js"
import { Question } from "../models/Question.js"

const BATCH_MAX_SIZE = 20
const BATCH_MIN_DELAY_MS = 100

// Model pricing per 1K tokens (USD) - configurable via environment
const MODEL_PRICING = {
  "gpt-4o-mini": {
    input: 0.00015,  // $0.15 per 1M input tokens
    output: 0.0006,  // $0.60 per 1M output tokens
  },
  "gpt-4o": {
    input: 0.005,
    output: 0.015,
  },
  "gpt-3.5-turbo": {
    input: 0.0005,
    output: 0.0015,
  },
}

function calculateEstimatedCost(promptTokens, completionTokens, model) {
  const pricing = MODEL_PRICING[model] || MODEL_PRICING["gpt-4o-mini"]
  const inputCost = (promptTokens / 1000) * pricing.input
  const outputCost = (completionTokens / 1000) * pricing.output
  return Number((inputCost + outputCost).toFixed(6))
}

function isValidObjectId(id) {
  return mongoose.isValidObjectId(id)
}

async function processQuestionAI(question, subject, courseOutcomes) {
  const results = {
    questionId: question._id,
    bloom: null,
    co: null,
    errors: [],
  }

  let bloomTokens = { promptTokens: 0, completionTokens: 0, totalTokens: 0 }
  let coTokens = { promptTokens: 0, completionTokens: 0, totalTokens: 0 }

  try {
    // Classify Bloom level
    const bloomResult = await aiService.classifyBloomLevel(
      question.questionText,
      subject.name,
      question.unit,
      question.bloomLevel !== "Unclassified" ? question.bloomLevel : null
    )
    results.bloom = {
      suggestedBloom: bloomResult.bloomLevel,
      confidence: bloomResult.confidence,
      rationale: bloomResult.rationale,
      detectedVerbs: bloomResult.detectedVerbs,
      provider: bloomResult.provider,
      model: bloomResult.model,
    }
    bloomTokens = bloomResult.tokensUsed || { promptTokens: 0, completionTokens: 0, totalTokens: 0 }
  } catch (error) {
    results.errors.push({ type: "bloom", message: error.message })
  }

  try {
    // Map Course Outcome
    if (courseOutcomes.length > 0) {
      const coResult = await aiService.mapCourseOutcome(
        question.questionText,
        subject.name,
        courseOutcomes,
        question.courseOutcome !== "Unmapped" ? question.courseOutcome : null
      )
      results.co = {
        suggestedCO: coResult.coCode === "NONE" ? "" : coResult.coCode,
        confidence: coResult.confidence,
        rationale: coResult.rationale,
        provider: coResult.provider,
        model: coResult.model,
      }
      coTokens = coResult.tokensUsed || { promptTokens: 0, completionTokens: 0, totalTokens: 0 }
    } else {
      results.co = {
        suggestedCO: "",
        confidence: 0,
        rationale: "No course outcomes defined for this subject",
        provider: "",
        model: "",
      }
    }
  } catch (error) {
    results.errors.push({ type: "co", message: error.message })
  }

  // Calculate total tokens
  const totalPromptTokens = bloomTokens.promptTokens + coTokens.promptTokens
  const totalCompletionTokens = bloomTokens.completionTokens + coTokens.completionTokens
  const totalTokens = bloomTokens.totalTokens + coTokens.totalTokens

  results.tokenUsage = {
    promptTokens: totalPromptTokens,
    completionTokens: totalCompletionTokens,
    totalTokens,
    model: "gpt-4o-mini",
    provider: "openai",
  }

  return results
}

export async function batchClassifyQuestions(req, res, next) {
  try {
    const { subjectId, questionIds, filter } = req.body

    if (!subjectId || typeof subjectId !== "string") {
      return res.status(400).json({ success: false, message: "subjectId is required" })
    }

    const subject = getSubjectById(subjectId)
    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found" })
    }

    const courseOutcomes = getCourseOutcomes(subjectId)

    let query = { subjectId, createdBy: req.user._id }
    if (questionIds && Array.isArray(questionIds) && questionIds.length > 0) {
      const validIds = questionIds.filter(isValidObjectId)
      if (validIds.length === 0) {
        return res.status(400).json({ success: false, message: "No valid question IDs provided" })
      }
      query._id = { $in: validIds }
    } else if (filter) {
      if (filter.unmappedBloom) query.bloomLevel = "Unclassified"
      if (filter.unmappedCO) query.courseOutcome = "Unmapped"
      if (filter.unprocessedAI) query.aiReviewStatus = "pending"
      if (filter.reviewStatus) query.reviewStatus = filter.reviewStatus
    }

    const questions = await Question.find(query)
      .select("_id questionText bloomLevel courseOutcome unit aiReviewStatus reviewStatus")
      .limit(BATCH_MAX_SIZE)
      .lean()

    if (questions.length === 0) {
      return res.status(200).json({
        success: true,
        data: { processed: 0, results: [], message: "No questions match the criteria" },
      })
    }

    const results = []
    let processed = 0
    let failed = 0

    for (const question of questions) {
      const aiResults = await processQuestionAI(question, subject, courseOutcomes)

      const model = aiResults.bloom?.model || aiResults.co?.model || "gpt-4o-mini"
      const promptTokens = aiResults.tokenUsage?.promptTokens || 0
      const completionTokens = aiResults.tokenUsage?.completionTokens || 0
      const estimatedCost = calculateEstimatedCost(promptTokens, completionTokens, model)

      const updateData = {
        aiSuggestedBloom: aiResults.bloom?.suggestedBloom || "",
        aiBloomConfidence: aiResults.bloom?.confidence || 0,
        aiBloomRationale: aiResults.bloom?.rationale || "",
        aiSuggestedCO: aiResults.co?.suggestedCO || "",
        aiCOConfidence: aiResults.co?.confidence || 0,
        aiCORationale: aiResults.co?.rationale || "",
        aiProvider: aiResults.bloom?.provider || aiResults.co?.provider || "openai",
        aiModel: model,
        aiProcessedAt: new Date(),
        aiReviewStatus: "pending",
        aiPromptTokens: promptTokens,
        aiCompletionTokens: completionTokens,
        aiTotalTokens: aiResults.tokenUsage?.totalTokens || 0,
        aiEstimatedCost: estimatedCost,
      }

      await Question.updateOne({ _id: question._id }, { $set: updateData })

      results.push({
        questionId: question._id,
        success: aiResults.errors.length === 0,
        bloom: aiResults.bloom,
        co: aiResults.co,
        errors: aiResults.errors,
      })

      if (aiResults.errors.length === 0) {
        processed++
      } else {
        failed++
      }

      if (processed + failed < questions.length) {
        await new Promise((resolve) => setTimeout(resolve, BATCH_MIN_DELAY_MS))
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        subjectId,
        subjectName: subject.name,
        totalMatched: questions.length,
        processed,
        failed,
        results,
      },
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

export async function reviewAISuggestion(req, res, next) {
  try {
    const { id } = req.params
    const { bloomAction, coAction, customBloom, customCO } = req.body

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid question ID" })
    }

    const question = await Question.findOne({ _id: id, createdBy: req.user._id })
    if (!question) {
      return res.status(404).json({ success: false, message: "Question not found" })
    }

    const updateData = {}

    let reviewStatus = question.aiReviewStatus

    if (bloomAction) {
      if (bloomAction === "accept") {
        updateData.bloomLevel = question.aiSuggestedBloom
        reviewStatus = "accepted"
      } else if (bloomAction === "reject") {
        reviewStatus = "rejected"
      } else if (bloomAction === "modify" && customBloom) {
        updateData.bloomLevel = customBloom
        reviewStatus = "modified"
      }
    }

    if (coAction) {
      if (coAction === "accept") {
        updateData.courseOutcome = question.aiSuggestedCO
        reviewStatus = "accepted"
      } else if (coAction === "reject") {
        reviewStatus = "rejected"
      } else if (coAction === "modify" && customCO) {
        updateData.courseOutcome = customCO
        reviewStatus = "modified"
      }
    }

    if (bloomAction || coAction) {
      updateData.aiReviewStatus = reviewStatus
    }

    const updated = await Question.findOneAndUpdate(
      { _id: id, createdBy: req.user._id },
      { $set: updateData },
      { new: true, runValidators: true }
    )

    return res.status(200).json({ success: true, data: { question: updated } })
  } catch (error) {
    return next(error)
  }
}

export async function getAISuggestions(req, res, next) {
  try {
    const { subjectId, status, limit = 50, page = 1 } = req.query

    if (!subjectId) {
      return res.status(400).json({ success: false, message: "subjectId is required" })
    }

    const filter = { subjectId, createdBy: req.user._id }
    if (status) filter.aiReviewStatus = status

    const skip = (page - 1) * limit
    const [questions, total] = await Promise.all([
      Question.find(filter)
        .select("_id questionText bloomLevel courseOutcome aiSuggestedBloom aiBloomConfidence aiBloomRationale aiSuggestedCO aiCOConfidence aiCORationale aiReviewStatus aiProcessedAt")
        .sort({ aiProcessedAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Question.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      data: {
        questions,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    })
  } catch (error) {
    return next(error)
  }
}