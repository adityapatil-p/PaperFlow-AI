import { Router } from "express"
import { generateQuestions } from "../controllers/aiGenerateQuestions.controller.js"
import { protect } from "../middleware/auth.middleware.js"

const router = Router()

router.use(protect)

router.post("/generate-questions", generateQuestions)

export default router