import mongoose from "mongoose"

const BLOOM_LEVELS = [
  "Unclassified",
  "Remember",
  "Understand",
  "Apply",
  "Analyze",
  "Evaluate",
  "Create",
]

const QUESTION_TYPES = [
  "MCQ",
  "Short Answer",
  "Long Answer",
  "True / False",
  "Fill in the Blank",
  "Numerical",
  "Essay",
  "Problem Solving",
  "Case Study",
  "Diagram",
  "Derivation",
  "Proof",
  "Programming",
  "Other",
]

const EXTRACTION_STATUSES = [
  "Manual",
  "Extracted",
  "Verified",
]

const REVIEW_STATUSES = [
  "Pending",
  "Reviewed",
  "Approved",
  "Rejected",
]

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, "Question text is required"],
      trim: true,
      maxlength: [5000, "Question text cannot exceed 5000 characters"],
    },
    modelAnswer: {
      type: String,
      default: "",
      trim: true,
      maxlength: [10000, "Model answer cannot exceed 10000 characters"],
    },
    subjectId: {
      type: String,
      required: [true, "Subject ID is required"],
      trim: true,
      index: true,
    },
    sourcePaperId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PreviousPaper",
      default: null,
      index: true,
    },
    sourceInstitution: {
      type: String,
      default: "",
      trim: true,
    },
    sourceExamType: {
      type: String,
      default: "",
      trim: true,
    },
    sourceSession: {
      type: String,
      default: "",
      trim: true,
    },
    sourceYear: {
      type: Number,
      default: null,
      min: [1900, "Invalid year"],
      max: [2100, "Invalid year"],
    },
    sourcePage: {
      type: String,
      default: "",
      trim: true,
    },
    marks: {
      type: Number,
      required: [true, "Marks is required"],
      min: [1, "Marks must be at least 1"],
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    unit: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },
    topic: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },
    bloomLevel: {
      type: String,
      enum: {
        values: BLOOM_LEVELS,
        message: "Invalid bloom level: {VALUE}",
      },
      default: "Unclassified",
      index: true,
    },
    courseOutcome: {
      type: String,
      default: "Unmapped",
      trim: true,
      index: true,
    },
    questionType: {
      type: String,
      enum: {
        values: QUESTION_TYPES,
        message: "Invalid question type: {VALUE}",
      },
      default: "Short Answer",
    },
    keywords: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    questionNumber: {
      type: String,
      default: "",
      trim: true,
    },
    extractionStatus: {
      type: String,
      enum: {
        values: EXTRACTION_STATUSES,
        message: "Invalid extraction status: {VALUE}",
      },
      default: "Manual",
    },
    reviewStatus: {
      type: String,
      enum: {
        values: REVIEW_STATUSES,
        message: "Invalid review status: {VALUE}",
      },
      default: "Pending",
      index: true,
    },
    // AI Suggestion fields
    aiSuggestedBloom: {
      type: String,
      enum: {
        values: ["remember", "understand", "apply", "analyze", "evaluate", "create", ""],
        message: "Invalid AI suggested bloom level: {VALUE}",
      },
      default: "",
      trim: true,
    },
    aiSuggestedCO: {
      type: String,
      default: "",
      trim: true,
    },
    aiBloomConfidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    aiCOConfidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    aiBloomRationale: {
      type: String,
      default: "",
      trim: true,
    },
    aiCORationale: {
      type: String,
      default: "",
      trim: true,
    },
    aiReviewStatus: {
      type: String,
      enum: {
        values: ["pending", "accepted", "rejected", "modified"],
        message: "Invalid AI review status: {VALUE}",
      },
      default: "pending",
      index: true,
    },
    aiProcessedAt: {
      type: Date,
      default: null,
    },
    aiProvider: {
      type: String,
      default: "",
      trim: true,
    },
    aiPromptTokens: {
      type: Number,
      default: 0,
      min: 0,
    },
    aiCompletionTokens: {
      type: Number,
      default: 0,
      min: 0,
    },
    aiTotalTokens: {
      type: Number,
      default: 0,
      min: 0,
    },
    aiEstimatedCost: {
      type: Number,
      default: null,
      min: 0,
    },
    aiModel: {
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

questionSchema.index({ subjectId: 1, createdAt: -1 })
questionSchema.index({ sourcePaperId: 1, createdAt: -1 })
questionSchema.index({ createdBy: 1, createdAt: -1 })
questionSchema.index({
  questionText: "text",
  topic: "text",
  unit: "text",
})

export const BLOOM_LEVELS_ENUM = BLOOM_LEVELS
export const QUESTION_TYPES_ENUM = QUESTION_TYPES
export const EXTRACTION_STATUSES_ENUM = EXTRACTION_STATUSES
export const REVIEW_STATUSES_ENUM = REVIEW_STATUSES

export const Question = mongoose.model("Question", questionSchema)