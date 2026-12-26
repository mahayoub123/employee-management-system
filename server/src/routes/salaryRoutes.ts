import { Router } from "express";

import {
  createSalary,
  getSalaries,
  getSalary,
  updateSalaryStatus,
} from "../controllers/salaryController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);

router.post("/", authorize("admin"), createSalary);
router.get("/", getSalaries);
router.get("/:id", getSalary);

router.patch("/:id/status", authorize("admin"), updateSalaryStatus);

export default router;
