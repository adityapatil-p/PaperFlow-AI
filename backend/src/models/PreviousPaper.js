import mongoose from "mongoose"

const previousPaperSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Paper title is required"],
      trim: true,
      maxlength: [200, "Paper title cannot exceed 200 characters"],
    },
    subjectId: {
      type: String,
      required: [true, "Subject ID is required"],
      trim: true,
      index: true,
    },
    courseCode: {
      type: String,
      default: "",
      trim: true,
    },
    examType: {
      type: String,
      required: [true, "Exam type is required"],
      trim: true,
      index: true,
    },
    session: {
      type: String,
      required: [true, "Session is required"],
      trim: true,
      index: true,
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [1900, "Invalid year"],
      max: [2100, "Invalid year"],
      index: true,
    },
    sourceUrl: {
      type: String,
      default: "",
      trim: true,
    },
    sourceName: {
      type: String,
      default: "",
      trim: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    institution: {
      type: String,
      required: [true, "Institution is required"],
      trim: true,
      index: true,
    },
    institutionType: {
      type: String,
      default: "",
      trim: true,
    },
    university: {
      type: String,
      default: "",
      trim: true,
    },
    branchFull: {
      type: String,
      default: "",
      trim: true,
    },
    scheme: {
      type: String,
      default: "",
      trim: true,
    },
    totalMarks: {
      type: Number,
      default: 0,
      min: [0, "Total marks cannot be negative"],
    },
    verificationNote: {
      type: String,
      default: "",
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Created by user is required"],
      index: true,
    },
  },
  { timestamps: true }
)

previousPaperSchema.index({ subjectId: 1, year: -1, session: 1, examType: 1 })
previousPaperSchema.index({ createdBy: 1, createdAt: -1 })

export const PreviousPaper = mongoose.model("PreviousPaper", previousPaperSchema)