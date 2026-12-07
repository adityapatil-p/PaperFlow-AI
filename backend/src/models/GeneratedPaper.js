import mongoose from "mongoose"

const generatedPaperSchema = new mongoose.Schema(
  {
    set: {
      type: String,
      enum: ["A", "B", "C"],
      required: true,
    },
    subjectId: {
      type: String,
      required: true,
      index: true,
    },
    blueprintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Blueprint",
      required: true,
    },
    totalMarks: {
      type: Number,
      required: true,
    },
    questions: [
      {
        questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question" },
        text: String,
        marks: Number,
        unit: String,
        bloomLevel: String,
        courseOutcome: String,
      },
    ],
    questionGroups: {
      type: mongoose.Schema.Types.Mixed,
      default: [],
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
)

generatedPaperSchema.index({ generatedBy: 1, generatedAt: -1 })

export const GeneratedPaper = mongoose.model("GeneratedPaper", generatedPaperSchema)