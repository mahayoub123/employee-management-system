import type { Request, Response } from "express";

import Department from "../models/Department.js";
import Employee from "../models/Employee.js";

// Create Department
export const createDepartment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, description } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      res.status(400).json({
        success: false,
        message: "Department name is required",
      });
      return;
    }

    const existing = await Department.findOne({
      name: name.trim(),
    });

    if (existing) {
      res.status(409).json({
        success: false,
        message: "Department already exists",
      });
      return;
    }

    const department = await Department.create({
      name: name.trim(),
      description: description || "",
    });

    res.status(201).json({
      success: true,
      message: "Department created successfully",
      data: department,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create department",
    });
  }
};

// Get All Departments
export const getDepartments = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const departments = await Department.find()
      .populate("manager", "firstName lastName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: departments.length,
      data: departments,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve departments",
    });
  }
};

// Get Single Department
export const getDepartment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const department = await Department.findById(req.params.id).populate(
      "manager",
      "firstName lastName",
    );

    if (!department) {
      res.status(404).json({
        success: false,
        message: "Department not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: department,
    });
  } catch (error) {
    console.error(error);

    res.status(400).json({
      success: false,
      message: "Invalid department ID",
    });
  }
};

// Update Department
export const updateDepartment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, description } = req.body;

    const department = await Department.findById(req.params.id);

    if (!department) {
      res.status(404).json({
        success: false,
        message: "Department not found",
      });
      return;
    }

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        res.status(400).json({
          success: false,
          message: "Invalid department name",
        });
        return;
      }

      const duplicate = await Department.findOne({
        name: name.trim(),
        _id: { $ne: department._id },
      });

      if (duplicate) {
        res.status(409).json({
          success: false,
          message: "Department name already exists",
        });
        return;
      }

      department.name = name.trim();
    }

    if (description !== undefined) {
      department.description = description;
    }

    await department.save();

    res.status(200).json({
      success: true,
      message: "Department updated successfully",
      data: department,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to update department",
    });
  }
};

// Delete Department
export const deleteDepartment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      res.status(404).json({
        success: false,
        message: "Department not found",
      });
      return;
    }

    const employeeCount = await Employee.countDocuments({
      department: department._id,
    });

    if (employeeCount > 0) {
      res.status(409).json({
        success: false,
        message: "Cannot delete a department with employees",
      });
      return;
    }

    await department.deleteOne();

    res.status(200).json({
      success: true,
      message: "Department deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to delete department",
    });
  }
};
