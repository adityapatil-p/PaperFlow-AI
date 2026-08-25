import { Router } from "express"
import {
  createWorkspace,
  getWorkspaces,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
} from "../controllers/workspace.controller.js"
import { protect } from "../middleware/auth.middleware.js"

const router = Router()

router.use(protect)

router.route("/").post(createWorkspace).get(getWorkspaces)
router.route("/:id").get(getWorkspace).put(updateWorkspace).delete(deleteWorkspace)

export default router