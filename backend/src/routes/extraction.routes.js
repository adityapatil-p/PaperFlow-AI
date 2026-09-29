import { Router } from "express"
import multer from "multer"
import {
  extractQuestions,
  getExtractionStatus,
} from "../controllers/extraction.controller.js"
import { protect } from "../middleware/auth.middleware.js"

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true)
    } else {
      cb(new Error("Only PDF files are allowed"), false)
    }
  },
})

const router = Router()

router.use(protect)

router.post("/extract", upload.single("pdf"), extractQuestions)
router.get("/status/:sourcePaperId", getExtractionStatus)

export default router