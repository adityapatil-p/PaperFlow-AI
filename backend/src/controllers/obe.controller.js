import { Question } from "../models/Question.js";
import { PreviousPaper } from "../models/PreviousPaper.js";
import mongoose from "mongoose";

function isValidObjectId(id) {
  return mongoose.isValidObjectId(id);
}

export async function getObeQuestions(req, res, next) {
  try {
    const { subjectId, sourcePaperId, unit, bloomLevel, courseOutcome } = req.query;

    if (!subjectId) {
      return res.status(400).json({ success: false, message: "subjectId is required" });
    }

    const filter = { subjectId, createdBy: req.user._id };

    if (sourcePaperId) {
      if (!isValidObjectId(sourcePaperId)) {
        return res.status(400).json({ success: false, message: "Invalid sourcePaperId format" });
      }
      filter.sourcePaperId = sourcePaperId;
    }
    if (unit) filter.unit = unit;
    if (bloomLevel) filter.bloomLevel = bloomLevel;
    if (courseOutcome) filter.courseOutcome = courseOutcome;

    const [allQuestions, approvedVerifiedQuestions] = await Promise.all([
      Question.find(filter).select(
        "_id questionText subjectId sourcePaperId marks unit topic bloomLevel courseOutcome questionType reviewStatus extractionStatus"
      ).lean(),
      Question.find({
        ...filter,
        reviewStatus: "Approved",
        extractionStatus: "Verified"
      }).select(
        "_id questionText subjectId sourcePaperId marks unit topic bloomLevel courseOutcome questionType reviewStatus extractionStatus"
      ).lean()
    ]);

    const total = allQuestions.length;
    const approvedVerified = approvedVerifiedQuestions.length;
    const excludedDraftOrUnverified = total - approvedVerified;
    const unmappedCO = approvedVerifiedQuestions.filter(q => !q.courseOutcome || q.courseOutcome === "Unmapped").length;
    const unclassifiedBloom = approvedVerifiedQuestions.filter(q => !q.bloomLevel || q.bloomLevel === "Unclassified").length;
    const missingMarks = approvedVerifiedQuestions.filter(q => !q.marks || q.marks <= 0).length;

    const questionsData = approvedVerifiedQuestions.map(q => ({
      _id: q._id,
      questionText: q.questionText,
      subjectId: q.subjectId,
      sourcePaperId: q.sourcePaperId,
      marks: q.marks,
      unit: q.unit,
      topic: q.topic,
      bloomLevel: q.bloomLevel,
      courseOutcome: q.courseOutcome,
      questionType: q.questionType,
      reviewStatus: q.reviewStatus,
      extractionStatus: q.extractionStatus
    }));

    return res.status(200).json({
      success: true,
      data: {
        questions: questionsData,
        dataQuality: {
          total,
          approvedVerified,
          excludedDraftOrUnverified,
          unmappedCO,
          unclassifiedBloom,
          missingMarks
        }
      }
    });
  } catch (error) {
    return next(error);
  }
}

export async function getObeGeneratedPapers(req, res, next) {
  try {
    const { subjectId } = req.query;

    if (!subjectId) {
      return res.status(400).json({ success: false, message: "subjectId is required" });
    }

    const papers = await PreviousPaper.find({
      subjectId,
      createdBy: req.user._id
    }).select(
      "_id title subjectId courseCode examType session year sourceUrl institution verified questions questionCount totalMarks createdAt updatedAt"
    ).sort({ createdAt: -1 }).lean();

    const papersData = papers.map(p => ({
      _id: p._id,
      id: p._id,
      title: p.title,
      subjectId: p.subjectId,
      courseCode: p.courseCode,
      examType: p.examType,
      session: p.session,
      year: p.year,
      sourceUrl: p.sourceUrl,
      institution: p.institution,
      verified: p.verified,
      questionCount: p.questionCount,
      totalMarks: p.totalMarks,
      questions: p.questions || [],
      createdAt: p.createdAt,
      updatedAt: p.updatedAt
    }));

    return res.status(200).json({
      success: true,
      data: {
        papers: papersData
      }
    });
  } catch (error) {
    return next(error);
  }
}