import type { Request, Response } from "express";
import mongoose from "mongoose";

import Leave from "../models/Leave.js";
import Employee from "../models/Employee.js";

import {
  createLeaveSchema,
  reviewLeaveSchema,
} from "../validators/leaveValidation.js";

// Create Leave Request
export const createLeave = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const validation = createLeaveSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
      return;
    }

    const employee = await Employee.findOne({
      user: req.user!.userId,
      status: "active",
    });

    if (!employee) {
      res.status(404).json({
        success: false,
        message: "Active employee profile not found",
      });
      return;
    }

    const { startDate, endDate } = validation.data;

    const overlappingLeave = await Leave.findOne({
      employee: employee._id,
      status: { $in: ["pending", "approved"] },
      startDate: {
        $lte: new Date(`${endDate}T23:59:59.999Z`),
      },
      endDate: {
        $gte: new Date(`${startDate}T00:00:00.000Z`),
      },
    });

    if (overlappingLeave) {
      res.status(409).json({
        success: false,
        message: "An existing leave request overlaps these dates",
      });
      return;
    }

    const leave = await Leave.create({
      employee: employee._id,
      ...validation.data,
    });

    res.status(201).json({
      success: true,
      message: "Leave request submitted successfully",
      data: leave,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to submit leave request",
    });
  }
};

// Get All Leave Requests
export const getLeaves = async (req: Request, res: Response): Promise<void> => {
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
    }

    const allowedStatuses = ["pending", "approved", "rejected"];

    const status = req.query.status;

    if (typeof status === "string" && allowedStatuses.includes(status)) {
      filter.status = status;
    } else if (status !== undefined) {
      res.status(400).json({
        success: false,
        message: "Invalid leave status",
      });
      return;
    }

    const leaves = await Leave.find(filter)
      .populate("employee", "firstName lastName email position")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: leaves.length,
      data: leaves,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve leave requests",
    });
  }
};

// Get Single Leave Request
export const getLeave = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
      return;
    }

    // Find the leave request first
    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      res.status(404).json({
        success: false,
        message: "Leave request not found",
      });
      return;
    }

    // Check employee ownership before populating
    if (req.user!.role === "employee") {
      const employee = await Employee.findOne({
        user: req.user!.userId,
      });

      if (!employee || leave.employee.toString() !== employee._id.toString()) {
        res.status(403).json({
          success: false,
          message: "You cannot access this leave request",
        });
        return;
      }
    }

    // Populate only after authorization
    await leave.populate([
      {
        path: "employee",
        select: "firstName lastName email position",
      },
      {
        path: "reviewedBy",
        select: "name email",
      },
    ]);

    res.status(200).json({
      success: true,
      data: leave,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve leave request",
    });
  }
};

// Review Leave Request (Admin Only)
export const reviewLeave = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
      return;
    }

    const validation = reviewLeaveSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
      return;
    }

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      res.status(404).json({
        success: false,
        message: "Leave request not found",
      });
      return;
    }

    if (leave.status !== "pending") {
      res.status(409).json({
        success: false,
        message: "This leave request has already been reviewed",
      });
      return;
    }

    // Prevent overlapping approved leaves
    if (validation.data.status === "approved") {
      const overlappingLeave = await Leave.findOne({
        _id: { $ne: leave._id },
        employee: leave.employee,
        status: "approved",
        startDate: { $lte: leave.endDate },
        endDate: { $gte: leave.startDate },
      });

      if (overlappingLeave) {
        res.status(409).json({
          success: false,
          message: "Another approved leave overlaps these dates",
        });
        return;
      }
    }

    leave.status = validation.data.status;

    leave.reviewedBy = new mongoose.Types.ObjectId(req.user!.userId);

    leave.reviewedAt = new Date();

    await leave.save();

    res.status(200).json({
      success: true,
      message: `Leave request ${leave.status}`,
      data: leave,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to review leave request",
    });
  }
};
