import { Router } from "express"
import {
  createQuestion,
  getQuestions,
  getQuestion,
  updateQuestion,
  deleteQuestion,
} from "../controllers/question.controller.js"
import { protect } from "../middleware/auth.middleware.js"

const router = Router()

router.use(protect)

router.route("/").post(createQuestion).get(getQuestions)
router.route("/:id").get(getQuestion).put(updateQuestion).delete(deleteQuestion)

export default router