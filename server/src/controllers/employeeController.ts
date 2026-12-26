import type { Request, Response } from "express";

import bcrypt from "bcryptjs";

import Employee from "../models/Employee.js";
import User from "../models/User.js";
import Department from "../models/Department.js";

// Create Employee
export const createEmployee = async (
  req: Request,
  res: Response,
): Promise<void> => {
  let createdUserId: string | undefined;

  try {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      position,
      department,
      hireDate,
      status,
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !email ||
      !password ||
      !phone ||
      !position ||
      !department ||
      !hireDate
    ) {
      res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
      return;
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      res.status(400).json({
        success: false,
        message: "Password must be between 8 and 72 characters",
      });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "Email already exists",
      });
      return;
    }

    const selectedDepartment = await Department.findById(department);

    if (!selectedDepartment) {
      res.status(404).json({
        success: false,
        message: "Department not found",
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: `${firstName} ${lastName}`,
      email: normalizedEmail,
      password: hashedPassword,
      role: "employee",
    });

    createdUserId = user._id.toString();

    const employee = await Employee.create({
      user: user._id,
      firstName,
      lastName,
      email: normalizedEmail,
      phone,
      position,
      department,
      hireDate,
      status: status || "active",
    });

    res.status(201).json({
      success: true,
      message: "Employee created successfully",
      data: employee,
    });
  } catch (error) {
    // Remove the User if Employee creation fails
    if (createdUserId) {
      await User.findByIdAndDelete(createdUserId);
    }

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create employee",
    });
  }
};

// Get All Employees
export const getEmployees = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);

    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};

    if (req.query.department) {
      filter.department = req.query.department;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.search) {
      const search = String(req.query.search).trim();

      if (search) {
        const regex = new RegExp(
          search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          "i",
        );

        filter.$or = [
          { firstName: regex },
          { lastName: regex },
          { email: regex },
          { position: regex },
        ];
      }
    }

    const [employees, total] = await Promise.all([
      Employee.find(filter)
        .populate("department", "name")
        .populate("user", "name email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Employee.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: employees,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve employees",
    });
  }
};

// Get Single Employee
export const getEmployee = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate("department", "name")
      .populate("user", "name email role");

    if (!employee) {
      res.status(404).json({
        success: false,
        message: "Employee not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    console.error(error);

    res.status(400).json({
      success: false,
      message: "Invalid employee ID",
    });
  }
};

// Update Employee
export const updateEmployee = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      res.status(404).json({
        success: false,
        message: "Employee not found",
      });
      return;
    }

    const allowedFields = [
      "firstName",
      "lastName",
      "phone",
      "position",
      "hireDate",
      "status",
    ] as const;

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string" || !req.body[field].trim()) {
          res.status(400).json({
            success: false,
            message: `Invalid value for ${field}`,
          });
          return;
        }

        employee.set(field, req.body[field].trim());
      }
    }

    if (req.body.department !== undefined) {
      const selectedDepartment = await Department.findById(req.body.department);

      if (!selectedDepartment) {
        res.status(404).json({
          success: false,
          message: "Department not found",
        });
        return;
      }

      employee.department = selectedDepartment._id;
    }

    await employee.save();

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: employee,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to update employee",
    });
  }
};

// Delete Employee

export const deleteEmployee = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      res.status(404).json({
        success: false,
        message: "Employee not found",
      });
      return;
    }

    const managedDepartment = await Department.findOne({
      manager: employee._id,
    });

    if (managedDepartment) {
      res.status(409).json({
        success: false,
        message:
          "Reassign the department manager before deactivating this employee",
      });
      return;
    }

    employee.status = "inactive";
    await employee.save();

    await User.findByIdAndUpdate(employee.user, {
      isActive: false,
    });

    res.status(200).json({
      success: true,
      message: "Employee deactivated successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to deactivate employee",
    });
  }
};
