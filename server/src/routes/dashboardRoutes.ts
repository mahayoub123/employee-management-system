import { Router } from "express";

import {
  getDashboardOverview,
  getDepartmentAnalytics,
  getMonthlySalaryAnalytics,
} from "../controllers/dashboardController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

// All dashboard endpoints require admin access
router.use(protect, authorize("admin"));

router.get("/overview", getDashboardOverview);

router.get("/departments", getDepartmentAnalytics);

router.get("/monthly-salaries", getMonthlySalaryAnalytics);

export default router;
