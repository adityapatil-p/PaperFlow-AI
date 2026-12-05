import { Router } from "express"
import {
  batchClassifyQuestions,
  reviewAISuggestion,
  getAISuggestions,
} from "../controllers/aiBatch.controller.js"
import { protect } from "../middleware/auth.middleware.js"

const router = Router()

router.use(protect)

router.post("/batch-classify", batchClassifyQuestions)
router.get("/suggestions", getAISuggestions)
router.put("/suggestions/:id/review", reviewAISuggestion)

export default router