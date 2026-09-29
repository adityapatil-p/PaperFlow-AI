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
  },
  { _id: true }
)

blueprintRowSchema.pre("validate", function calculateRowTotal(next) {
  this.totalMarks = this.questionCount * this.marksPerQuestion
  next()
})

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