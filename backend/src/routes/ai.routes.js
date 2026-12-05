import { Router } from "express"
import { classifyBloom, mapCourseOutcome } from "../controllers/ai.controller.js"
import { protect } from "../middleware/auth.middleware.js"

const router = Router()

router.use(protect)

router.post("/classify-bloom", classifyBloom)
router.post("/map-co", mapCourseOutcome)

export default router