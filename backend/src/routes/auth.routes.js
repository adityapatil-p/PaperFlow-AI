import { Router } from "express"
import { register, login, googleLogin, getMe, updateProfile, changePassword } from "../controllers/auth.controller.js"
import { protect } from "../middleware/auth.middleware.js"

const router = Router()

router.post("/register", register)
router.post("/login", login)
router.post("/google", googleLogin)
router.get("/me", protect, getMe)
router.put("/profile", protect, updateProfile)
router.put("/password", protect, changePassword)

export default router