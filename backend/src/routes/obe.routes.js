import express from "express";
import { getObeQuestions, getObeGeneratedPapers } from "../controllers/obe.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/questions", getObeQuestions);
router.get("/generated-papers", getObeGeneratedPapers);

export default router;