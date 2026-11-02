import { GeneratedPaper } from "../models/GeneratedPaper.js"
import mongoose from "mongoose"

function isValidObjectId(id) {
  return mongoose.isValidObjectId(id)
}

export async function createGeneratedPaper(req, res, next) {
  try {
    const payload = {
      ...req.body,
      generatedBy: req.user._id,
    }
    const paper = await GeneratedPaper.create(payload)
    return res.status(201).json({ success: true, data: { paper } })
  } catch (error) {
    return next(error)
  }
}

export async function listGeneratedPapers(req, res, next) {
  try {
    const { subjectId } = req.query
    const filter = { generatedBy: req.user._id }
    if (subjectId) filter.subjectId = subjectId
    const papers = await GeneratedPaper.find(filter).sort({ generatedAt: -1 }).limit(50)
    return res.status(200).json({ success: true, data: { papers } })
  } catch (error) {
    return next(error)
  }
}

export async function getGeneratedPaper(req, res, next) {
  try {
    const { id } = req.params

    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid paper ID" })
    }

    const paper = await GeneratedPaper.findOne({ _id: id, generatedBy: req.user._id })
    if (!paper) {
      return res.status(404).json({ success: false, message: "Paper not found" })
    }

    return res.status(200).json({ success: true, data: { paper } })
  } catch (error) {
    return next(error)
  }
}

export async function updateGeneratedPaper(req, res, next) {
  try {
    const { id } = req.params
    const paper = await GeneratedPaper.findOneAndUpdate(
      { _id: id, generatedBy: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    )
    if (!paper) {
      return res.status(404).json({ success: false, message: "Paper not found" })
    }
    return res.status(200).json({ success: true, data: { paper } })
  } catch (error) {
    return next(error)
  }
}