import express from "express"
import cors from "cors"
import authRoutes from "./routes/auth.routes.js"
import workspaceRoutes from "./routes/workspace.routes.js"
import { notFound, errorHandler } from "./middleware/error.middleware.js"

const app = express()

app.use(cors())
app.use(express.json())

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "PaperFlow API is running" })
})

app.use("/api/auth", authRoutes)
app.use("/api/workspaces", workspaceRoutes)

app.use(notFound)
app.use(errorHandler)

export default app