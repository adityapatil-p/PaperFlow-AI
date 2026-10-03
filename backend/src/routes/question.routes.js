import { Router } from "express"
import {
  createQuestion,
  getQuestions,
  getQuestion,
  updateQuestion,
  deleteQuestion,
  getSharedQuestions,
  bulkApproveVerify,
} from "../controllers/question.controller.js"
import { protect } from "../middleware/auth.middleware.js"

const router = Router()

router.use(protect)

router.route("/").post(createQuestion).get(getQuestions)
router.get("/shared", getSharedQuestions)
router.post("/bulk-approve-verify", bulkApproveVerify)
router.route("/:id").get(getQuestion).put(updateQuestion).delete(deleteQuestion)

export default router