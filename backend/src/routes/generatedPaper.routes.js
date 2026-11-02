import { Router } from "express"
import { createGeneratedPaper, listGeneratedPapers, getGeneratedPaper, updateGeneratedPaper } from "../controllers/generatedPaper.controller.js"
import { protect } from "../middleware/auth.middleware.js"

const router = Router()

router.use(protect)

router.post("/", createGeneratedPaper)
router.get("/", listGeneratedPapers)
router.get("/:id", getGeneratedPaper)
router.put("/:id", updateGeneratedPaper)

export default router