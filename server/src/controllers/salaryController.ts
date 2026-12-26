import type { Request, Response } from "express";
import mongoose from "mongoose";

import Salary from "../models/Salary.js";
import Employee from "../models/Employee.js";

import {
  createSalarySchema,
  updateSalaryStatusSchema,
} from "../validators/salaryValidation.js";

export const createSalary = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const validation = createSalarySchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
      return;
    }

    const employee = await Employee.findById(validation.data.employee);

    if (!employee) {
      res.status(404).json({
        success: false,
        message: "Employee not found",
      });
      return;
    }

    const existingSalary = await Salary.findOne({
      employee: employee._id,
      month: validation.data.month,
      year: validation.data.year,
    });

    if (existingSalary) {
      res.status(409).json({
        success: false,
        message: "Salary record already exists for this month",
      });
      return;
    }

    const salary = await Salary.create({
      ...validation.data,
      employee: employee._id,
      currency: validation.data.currency.toUpperCase(),
    });

    res.status(201).json({
      success: true,
      message: "Salary record created successfully",
      data: salary,
    });
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      res.status(409).json({
        success: false,
        message: "Salary record already exists for this month",
      });
      return;
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create salary record",
    });
  }
};

export const getSalaries = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const filter: Record<string, unknown> = {};

    if (req.user!.role === "employee") {
      const employee = await Employee.findOne({
        user: req.user!.userId,
      });

      if (!employee) {
        res.status(404).json({
          success: false,
          message: "Employee profile not found",
        });
        return;
      }

      filter.employee = employee._id;
    } else if (req.query.employee) {
      if (
        typeof req.query.employee !== "string" ||
        !mongoose.isValidObjectId(req.query.employee)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid employee ID",
        });
        return;
      }

      filter.employee = req.query.employee;
    }

    if (req.query.month !== undefined) {
      const month = Number(req.query.month);

      if (!Number.isInteger(month) || month < 1 || month > 12) {
        res.status(400).json({
          success: false,
          message: "Invalid month",
        });
        return;
      }

      filter.month = month;
    }

    if (req.query.year !== undefined) {
      const year = Number(req.query.year);

      if (!Number.isInteger(year) || year < 2000 || year > 2100) {
        res.status(400).json({
          success: false,
          message: "Invalid year",
        });
        return;
      }

      filter.year = year;
    }

    if (req.query.status !== undefined) {
      if (req.query.status !== "pending" && req.query.status !== "paid") {
        res.status(400).json({
          success: false,
          message: "Invalid salary status",
        });
        return;
      }

      filter.status = req.query.status;
    }

    const salaries = await Salary.find(filter)
      .populate("employee", "firstName lastName email position")
      .sort({ year: -1, month: -1 });

    res.status(200).json({
      success: true,
      count: salaries.length,
      data: salaries,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve salary records",
    });
  }
};

export const getSalary = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({
        success: false,
        message: "Invalid salary ID",
      });
      return;
    }

    const salary = await Salary.findById(req.params.id).populate(
      "employee",
      "firstName lastName email position",
    );

    if (!salary) {
      res.status(404).json({
        success: false,
        message: "Salary record not found",
      });
      return;
    }

    if (req.user!.role === "employee") {
      const employee = await Employee.findOne({
        user: req.user!.userId,
      });

      const salaryEmployee = salary.employee as unknown as {
        _id: mongoose.Types.ObjectId;
      };

      if (
        !employee ||
        salaryEmployee._id.toString() !== employee._id.toString()
      ) {
        res.status(403).json({
          success: false,
          message: "You cannot access this salary record",
        });
        return;
      }
    }

    res.status(200).json({
      success: true,
      data: salary,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve salary record",
    });
  }
};

export const updateSalaryStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({
        success: false,
        message: "Invalid salary ID",
      });
      return;
    }

    const validation = updateSalaryStatusSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
      return;
    }

    const salary = await Salary.findById(req.params.id);

    if (!salary) {
      res.status(404).json({
        success: false,
        message: "Salary record not found",
      });
      return;
    }

    salary.status = validation.data.status;
    salary.paymentDate =
      validation.data.status === "paid" ? new Date() : undefined;

    await salary.save();

    res.status(200).json({
      success: true,
      message: "Salary status updated successfully",
      data: salary,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to update salary status",
    });
  }
};
