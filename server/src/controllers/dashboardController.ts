import type { Request, Response } from "express";

import Employee from "../models/Employee.js";
import Department from "../models/Department.js";
import Leave from "../models/Leave.js";
import Salary from "../models/Salary.js";

// 1. Dashboard Overview
export const getDashboardOverview = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [
      totalEmployees,
      activeEmployees,
      inactiveEmployees,
      totalDepartments,
      totalLeaves,
      pendingLeaves,
      approvedLeaves,
      rejectedLeaves,
      salaryStats,
      recentEmployees,
      recentLeaves,
    ] = await Promise.all([
      Employee.countDocuments(),

      Employee.countDocuments({
        status: "active",
      }),

      Employee.countDocuments({
        status: "inactive",
      }),

      Department.countDocuments(),

      Leave.countDocuments(),

      Leave.countDocuments({
        status: "pending",
      }),

      Leave.countDocuments({
        status: "approved",
      }),

      Leave.countDocuments({
        status: "rejected",
      }),

      Salary.aggregate([
        {
          $group: {
            _id: null,

            totalPayroll: {
              $sum: "$amount",
            },

            paidPayroll: {
              $sum: {
                $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0],
              },
            },

            pendingPayroll: {
              $sum: {
                $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0],
              },
            },

            totalSalaryRecords: {
              $sum: 1,
            },

            paidSalaryRecords: {
              $sum: {
                $cond: [{ $eq: ["$status", "paid"] }, 1, 0],
              },
            },

            pendingSalaryRecords: {
              $sum: {
                $cond: [{ $eq: ["$status", "pending"] }, 1, 0],
              },
            },
          },
        },
      ]),

      Employee.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("department", "name")
        .select("firstName lastName email position status hireDate department"),

      Leave.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("employee", "firstName lastName email")
        .select("employee leaveType startDate endDate status createdAt"),
    ]);

    const payroll = salaryStats[0] || {
      totalPayroll: 0,
      paidPayroll: 0,
      pendingPayroll: 0,
      totalSalaryRecords: 0,
      paidSalaryRecords: 0,
      pendingSalaryRecords: 0,
    };

    res.status(200).json({
      success: true,
      data: {
        employees: {
          total: totalEmployees,
          active: activeEmployees,
          inactive: inactiveEmployees,
        },

        departments: {
          total: totalDepartments,
        },

        leaves: {
          total: totalLeaves,
          pending: pendingLeaves,
          approved: approvedLeaves,
          rejected: rejectedLeaves,
        },

        payroll: {
          totalAmount: payroll.totalPayroll,
          paidAmount: payroll.paidPayroll,
          pendingAmount: payroll.pendingPayroll,
          totalRecords: payroll.totalSalaryRecords,
          paidRecords: payroll.paidSalaryRecords,
          pendingRecords: payroll.pendingSalaryRecords,
        },

        recentEmployees,
        recentLeaves,
      },
    });
  } catch (error) {
    console.error("Dashboard Overview Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard overview",
    });
  }
};

// 2. Department Analytics
export const getDepartmentAnalytics = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const departments = await Department.find().select("name description");

    const employeeCounts = await Employee.aggregate([
      {
        $group: {
          _id: "$department",

          totalEmployees: {
            $sum: 1,
          },

          activeEmployees: {
            $sum: {
              $cond: [{ $eq: ["$status", "active"] }, 1, 0],
            },
          },

          inactiveEmployees: {
            $sum: {
              $cond: [{ $eq: ["$status", "inactive"] }, 1, 0],
            },
          },
        },
      },
    ]);

    const countMap = new Map(
      employeeCounts.map((item) => [item._id.toString(), item]),
    );

    const departmentData = departments.map((department) => {
      const counts = countMap.get(department._id.toString());

      return {
        id: department._id,
        name: department.name,
        description: department.description,

        totalEmployees: counts?.totalEmployees || 0,
        activeEmployees: counts?.activeEmployees || 0,
        inactiveEmployees: counts?.inactiveEmployees || 0,
      };
    });

    res.status(200).json({
      success: true,
      count: departmentData.length,
      data: departmentData,
    });
  } catch (error) {
    console.error("Department Analytics Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve department analytics",
    });
  }
};

// 3. Monthly Salary Analytics
export const getMonthlySalaryAnalytics = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const currentYear = new Date().getFullYear();

    const year =
      req.query.year === undefined ? currentYear : Number(req.query.year);

    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      res.status(400).json({
        success: false,
        message: "Invalid year",
      });
      return;
    }

    const monthlyData = await Salary.aggregate([
      {
        $match: {
          year,
        },
      },
      {
        $group: {
          _id: "$month",

          totalAmount: {
            $sum: "$amount",
          },

          paidAmount: {
            $sum: {
              $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0],
            },
          },

          pendingAmount: {
            $sum: {
              $cond: [{ $eq: ["$status", "pending"] }, "$amount", 0],
            },
          },

          records: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]);

    const monthlyMap = new Map(monthlyData.map((item) => [item._id, item]));

    const months = Array.from({ length: 12 }, (_, index) => {
      const month = index + 1;
      const data = monthlyMap.get(month);

      return {
        month,
        totalAmount: data?.totalAmount || 0,
        paidAmount: data?.paidAmount || 0,
        pendingAmount: data?.pendingAmount || 0,
        records: data?.records || 0,
      };
    });

    res.status(200).json({
      success: true,
      year,
      data: months,
    });
  } catch (error) {
    console.error("Monthly Salary Analytics Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve monthly salary analytics",
    });
  }
};
