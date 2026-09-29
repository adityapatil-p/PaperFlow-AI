import { Router } from "express"
import {
  createBlueprint,
  getBlueprints,
  getBlueprint,
  updateBlueprint,
  deleteBlueprint,
} from "../controllers/blueprint.controller.js"
import { protect } from "../middleware/auth.middleware.js"

const router = Router()

router.use(protect)

router.route("/").post(createBlueprint).get(getBlueprints)
router.route("/:id").get(getBlueprint).put(updateBlueprint).delete(deleteBlueprint)

export default router