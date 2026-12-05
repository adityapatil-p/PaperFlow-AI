import express from "express"
import cors from "cors"
import authRoutes from "./routes/auth.routes.js"
import workspaceRoutes from "./routes/workspace.routes.js"
import questionRoutes from "./routes/question.routes.js"
import blueprintRoutes from "./routes/blueprint.routes.js"
import extractionRoutes from "./routes/extraction.routes.js"
import obeRoutes from "./routes/obe.routes.js"
import generatedPaperRoutes from "./routes/generatedPaper.routes.js"
import aiRoutes from "./routes/ai.routes.js"
import aiGenerateQuestionsRoutes from "./routes/aiGenerateQuestions.routes.js"
import aiBatchRoutes from "./routes/aiBatch.routes.js"
import { notFound, errorHandler } from "./middleware/error.middleware.js"

const app = express()

app.use(cors())
app.use(express.json())

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "PaperFlow API is running" })
})

app.use("/api/auth", authRoutes)
app.use("/api/workspaces", workspaceRoutes)
app.use("/api/questions", questionRoutes)
app.use("/api/blueprints", blueprintRoutes)
app.use("/api/extraction", extractionRoutes)
app.use("/api/obe", obeRoutes)
app.use("/api/generated-papers", generatedPaperRoutes)
app.use("/api/ai", aiRoutes)
app.use("/api/ai", aiGenerateQuestionsRoutes)
app.use("/api/ai/batch", aiBatchRoutes)

app.use(notFound)
app.use(errorHandler)

export default app