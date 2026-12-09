import { Router } from "express"
import {
  createQuestion,
  getQuestions,
  getQuestion,
  updateQuestion,
  deleteQuestion,
  getSharedQuestions,
  getCnsQuestionDiagnostics,
  bulkApproveVerify,
} from "../controllers/question.controller.js"
import { protect } from "../middleware/auth.middleware.js"
import { authorizeQuestionDiagnostics } from "../middleware/questionDiagnostics.middleware.js"

const router = Router()

router.use(protect)

router.route("/").post(createQuestion).get(getQuestions)
router.get("/shared", getSharedQuestions)
router.get("/diagnostics/cns", authorizeQuestionDiagnostics, getCnsQuestionDiagnostics)
router.post("/bulk-approve-verify", bulkApproveVerify)
router.route("/:id").get(getQuestion).put(updateQuestion).delete(deleteQuestion)

export default router