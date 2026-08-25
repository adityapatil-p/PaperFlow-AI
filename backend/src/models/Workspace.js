import mongoose from "mongoose"

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Workspace name is required"],
      trim: true,
      maxlength: [150, "Workspace name cannot exceed 150 characters"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Workspace description cannot exceed 500 characters"],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Workspace owner is required"],
      index: true,
    },
    subject: { type: String, default: "", trim: true },
    course: { type: String, default: "", trim: true },
    branch: { type: String, default: "", trim: true },
    semester: { type: String, default: "", trim: true },
    examType: { type: String, default: "", trim: true },
    totalMarks: { type: Number, default: 0, min: [0, "Total marks cannot be negative"] },
    difficulty: { type: String, default: "", trim: true },
    units: { type: [String], default: [] },
  },
  { timestamps: true },
)

export const Workspace = mongoose.model("Workspace", workspaceSchema)