import { Router } from "express";

import {
  createLeave,
  getLeaves,
  getLeave,
  reviewLeave,
} from "../controllers/leaveController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.post("/", authorize("employee"), createLeave);
router.get("/", getLeaves);
router.get("/:id", getLeave);

router.patch("/:id/review", authorize("admin"), reviewLeave);

export default router;
