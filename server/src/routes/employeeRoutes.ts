import { Router } from "express";

import {
  createEmployee,
  getEmployees,
  getEmployee,
  updateEmployee,
  deleteEmployee,
} from "../controllers/employeeController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect, authorize("admin"));

router.post("/", createEmployee);

router.get("/", getEmployees);

router.get("/:id", getEmployee);

router.put("/:id", updateEmployee);

router.delete("/:id", deleteEmployee);

export default router;
