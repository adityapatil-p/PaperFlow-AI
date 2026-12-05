import { PreviousPaper } from "../models/PreviousPaper.js"
import { Question } from "../models/Question.js"
import { extractQuestionsFromPdfBuffer } from "../services/extraction.service.js"
import mongoose from "mongoose"

function isValidObjectId(id) {
  return mongoose.isValidObjectId(id)
}

export async function extractQuestions(req, res, next) {
  try {
    const { sourcePaperId } = req.body

    if (!sourcePaperId || !isValidObjectId(sourcePaperId)) {
      return res.status(400).json({
        success: false,
        message: "Valid sourcePaperId is required",
      })
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "PDF file is required (multipart/form-data field: pdf)",
      })
    }

    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).json({
        success: false,
        message: "Invalid file type. Only PDF files are allowed.",
      })
    }

    const maxSize = 50 * 1024 * 1024
    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        message: "File size exceeds 50MB limit.",
      })
    }

    const paper = await PreviousPaper.findOne({
      _id: sourcePaperId,
      createdBy: req.user._id,
    })

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: "Source paper not found or access denied",
      })
    }

    const sourceInfo = {
      sourcePaperId,
      subjectId: paper.subjectId,
      sourceInstitution: paper.institution,
      sourceExamType: paper.examType,
      sourceSession: paper.session,
      sourceYear: paper.year,
    }

    const result = await extractQuestionsFromPdfBuffer(req.file.buffer, sourceInfo, req.user._id)

    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: result.error,
        requiresOcr: result.requiresOcr,
        pages: result.pages,
      })
    }

    return res.status(200).json({
      success: true,
      data: result,
    })
  } catch (error) {
    return next(error)
  }
}

export async function getExtractionStatus(req, res, next) {
  try {
    const { sourcePaperId } = req.params

    if (!isValidObjectId(sourcePaperId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sourcePaperId format",
      })
    }

    const paper = await PreviousPaper.findOne({
      _id: sourcePaperId,
      createdBy: req.user._id,
    })

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: "Source paper not found",
      })
    }

    const questions = await Question.find({
      sourcePaperId: new mongoose.Types.ObjectId(sourcePaperId),
      createdBy: req.user._id,
    }).select("questionNumber questionText subjectId unit topic bloomLevel courseOutcome questionType extractionStatus reviewStatus marks sourcePage createdAt")

    const total = questions.length
    const extracted = questions.filter((q) => q.extractionStatus === "Extracted").length
    const pending = questions.filter((q) => q.reviewStatus === "Pending").length
    const reviewed = questions.filter((q) => q.reviewStatus === "Reviewed").length
    const approved = questions.filter((q) => q.reviewStatus === "Approved").length

    return res.status(200).json({
      success: true,
      data: {
        sourcePaperId,
        totalQuestions: total,
        extractedCount: extracted,
        pendingReview: pending,
        reviewedCount: reviewed,
        approvedCount: approved,
        questions,
      },
    })
  } catch (error) {
    return next(error)
  }
}