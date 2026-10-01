import mongoose from "mongoose"

const blueprintRowSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: [true, "Row label is required"],
      trim: true,
      maxlength: [100, "Row label cannot exceed 100 characters"],
    },
    questionCount: {
      type: Number,
      required: [true, "Question count is required"],
      min: [1, "Question count must be at least 1"],
    },
    marksPerQuestion: {
      type: Number,
      required: [true, "Marks per question is required"],
      min: [1, "Marks per question must be at least 1"],
    },
    totalMarks: {
      type: Number,
      default: 0,
    },
    questionType: {
      type: String,
      enum: ["mcq", "very-short-answer", "short-answer", "long-answer", "descriptive", "case-study"],
      default: "short-answer",
    },
  },
  { _id: true }
)

blueprintRowSchema.pre("validate", function calculateRowTotal(next) {
  this.totalMarks = this.questionCount * this.marksPerQuestion
  next()
})

const unitDistributionSchema = new mongoose.Schema(
  {
    unitId: { type: String, required: true, trim: true },
    unitLabel: { type: String, required: true, trim: true },
    marks: { type: Number, required: true, min: 0 },
  },
  { _id: false }
)

const bloomDistributionSchema = new mongoose.Schema(
  {
    bloomLevel: {
      type: String,
      enum: ["remember", "understand", "apply", "analyze", "evaluate", "create"],
      required: true,
    },
    marks: { type: Number, required: true, min: 0 },
  },
  { _id: false }
)

const coDistributionSchema = new mongoose.Schema(
  {
    coCode: { type: String, required: true, trim: true },
    coDescription: { type: String, required: true, trim: true },
    marks: { type: Number, required: true, min: 0 },
  },
  { _id: false }
)

const feasibilityItemSchema = new mongoose.Schema(
  {
    requirement: { type: String, required: true, trim: true },
    required: { type: Number, required: true, min: 0 },
    available: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["ok", "warning", "insufficient"], required: true },
  },
  { _id: false }
)

const feasibilitySchema = new mongoose.Schema(
  {
    items: { type: [feasibilityItemSchema], default: [] },
    overall: { type: String, enum: ["ok", "warning", "insufficient"], default: "warning" },
    message: { type: String, default: "" },
  },
  { _id: false }
)

const sectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true },
    questionType: {
      type: String,
      enum: ["mcq", "very-short-answer", "short-answer", "long-answer", "descriptive", "case-study"],
      required: true,
    },
    questionCount: { type: Number, required: true, min: 1 },
    marksPerQuestion: { type: Number, required: true, min: 1 },
    totalMarks: { type: Number, required: true, min: 1 },
  },
  { _id: false }
)

const blueprintSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Blueprint name is required"],
      trim: true,
      maxlength: [150, "Blueprint name cannot exceed 150 characters"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    subjectId: {
      type: String,
      required: [true, "Subject ID is required"],
      trim: true,
      index: true,
    },
    totalMarks: {
      type: Number,
      required: [true, "Total marks is required"],
      min: [1, "Total marks must be at least 1"],
    },
    rows: {
      type: [blueprintRowSchema],
      default: [],
      validate: {
        validator: function (rows) {
          return rows.length > 0
        },
        message: "Blueprint must have at least one row",
      },
    },
    calculatedTotal: {
      type: Number,
      default: 0,
    },
    isValid: {
      type: Boolean,
      default: false,
    },
    // Extended fields for full blueprint persistence
    patternId: { type: String, trim: true },
    patternLabel: { type: String, trim: true },
    university: { type: String, trim: true },
    maximumMarks: { type: Number, min: 0 },
    duration: { type: String, trim: true },
    totalUnits: { type: Number, min: 0 },
    instructions: [{ type: String, trim: true }],
    questionGroups: { type: mongoose.Schema.Types.Mixed, default: [] },
    totalQuestions: { type: Number, min: 0 },
    choiceQuestions: { type: Number, min: 0 },
    validationErrors: [{ type: String, trim: true }],
    locked: { type: Boolean, default: false },
    lockedPatternValue: { type: String, trim: true },
    lockedTotalMarks: { type: Number },
    sections: { type: [sectionSchema], default: [] },
    unitDistribution: { type: [unitDistributionSchema], default: [] },
    bloomDistribution: { type: [bloomDistributionSchema], default: [] },
    coDistribution: { type: [coDistributionSchema], default: [] },
    feasibility: { type: feasibilitySchema, default: () => ({}) },
    unitDistributionEnabled: { type: Boolean, default: false },
    bloomDistributionEnabled: { type: Boolean, default: false },
    coDistributionEnabled: { type: Boolean, default: false },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Created by user is required"],
      index: true,
    },
  },
  { timestamps: true }
)

blueprintSchema.pre("validate", function calculateBlueprintTotal(next) {
  this.calculatedTotal = this.rows.reduce((sum, row) => sum + row.totalMarks, 0)
  this.isValid = this.calculatedTotal === this.totalMarks
  next()
})

blueprintSchema.index({ subjectId: 1, createdAt: -1 })
blueprintSchema.index({ createdBy: 1, createdAt: -1 })

export const Blueprint = mongoose.model("Blueprint", blueprintSchema)
export const BlueprintRow = blueprintRowSchema