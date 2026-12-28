import { useCallback, useEffect, useState } from "react";

import {
  Users,
  Building2,
  CalendarDays,
  Wallet,
  RefreshCw,
} from "lucide-react";

import StatCard from "../components/StatCard";
import DepartmentChart from "../components/charts/DepartmentChart";
import SalaryChart from "../components/charts/SalaryChart";

import {
  getDashboardOverview,
  getDepartmentAnalytics,
  getMonthlySalaryAnalytics,
} from "../services/dashboardService";

import type {
  DashboardOverview,
  DepartmentAnalytics,
  MonthlySalaryAnalytics,
} from "../types/dashboard";

const Dashboard = () => {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);

  const [departments, setDepartments] = useState<DepartmentAnalytics[]>([]);

  const [monthlySalaries, setMonthlySalaries] = useState<
    MonthlySalaryAnalytics[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [overviewData, departmentData, salaryData] = await Promise.all([
        getDashboardOverview(),
        getDepartmentAnalytics(),
        getMonthlySalaryAnalytics(),
      ]);

      setOverview(overviewData);
      setDepartments(departmentData);
      setMonthlySalaries(salaryData);
    } catch {
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "active":
      case "approved":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "inactive":
      case "rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatLeaveType = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center sm:min-h-[400px]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !overview) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-5 text-center shadow-sm sm:p-8">
        <p className="mb-4 text-sm text-red-600">
          {error || "Dashboard data is unavailable."}
        </p>

        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-gray-800 sm:text-2xl">
            Dashboard
          </h1>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Welcome back! Here is your organization overview.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 sm:w-auto"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Main Statistics */}
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatCard
          title="Total Employees"
          value={overview.employees.total}
          description={`${overview.employees.active} active employees`}
          icon={Users}
          color="blue"
          trend={0}
        />

        <StatCard
          title="Departments"
          value={overview.departments.total}
          description={`${departments.length} departments in the system`}
          icon={Building2}
          color="purple"
          trend={0}
        />

        <StatCard
          title="Pending Leaves"
          value={overview.leaves.pending}
          description={`${overview.leaves.total} total leave requests`}
          icon={CalendarDays}
          color="orange"
          trend={0}
        />

        <StatCard
          title="Salary Records"
          value={overview.payroll.totalRecords}
          description={`${overview.payroll.paidRecords} paid records`}
          icon={Wallet}
          color="green"
          trend={0}
        />
      </div>

      {/* Additional Statistics */}
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:grid-cols-3 sm:gap-4">
        <div className="min-w-0 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
          <p className="text-xs text-gray-500 sm:text-sm">Active Employees</p>

          <h3 className="mt-2 text-2xl font-bold text-green-600">
            {overview.employees.active}
          </h3>
        </div>

        <div className="min-w-0 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
          <p className="text-xs text-gray-500 sm:text-sm">Inactive Employees</p>

          <h3 className="mt-2 text-2xl font-bold text-gray-600">
            {overview.employees.inactive}
          </h3>
        </div>

        <div className="min-w-0 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:col-span-2 sm:p-5 lg:col-span-1">
          <p className="text-xs text-gray-500 sm:text-sm">
            Pending Salary Records
          </p>

          <h3 className="mt-2 text-2xl font-bold text-yellow-600">
            {overview.payroll.pendingRecords}
          </h3>
        </div>
      </div>

      {/* Charts */}
      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2 sm:gap-6">
        <div className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-5">
          <div className="mb-3 sm:mb-5">
            <h2 className="text-sm font-semibold text-gray-800 sm:text-base">
              Employees by Department
            </h2>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Employee distribution across departments.
            </p>
          </div>

          <DepartmentChart data={departments} />
        </div>

        <div className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white p-3 shadow-sm sm:p-5">
          <div className="mb-3 sm:mb-5">
            <h2 className="text-sm font-semibold text-gray-800 sm:text-base">
              Monthly Salary Records
            </h2>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Number of salary records created each month.
            </p>
          </div>

          <SalaryChart data={monthlySalaries} />
        </div>
      </div>

      {/* Recent Employees */}
      <div className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-gray-800 sm:text-base">
            Recent Employees
          </h2>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Latest employees added to the system.
          </p>
        </div>

        {overview.recentEmployees.length === 0 ? (
          <div className="p-6 text-center text-sm text-gray-500 sm:p-8">
            No employees found.
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                    Employee
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                    Position
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                    Department
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                    Hire Date
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {overview.recentEmployees.map((employee) => (
                  <tr
                    key={employee._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 sm:px-5 sm:py-4">
                      <p className="whitespace-nowrap text-sm font-medium text-gray-800">
                        {employee.firstName} {employee.lastName}
                      </p>

                      <p className="mt-1 whitespace-nowrap text-xs text-gray-500">
                        {employee.email}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600 sm:px-5 sm:py-4">
                      {employee.position}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600 sm:px-5 sm:py-4">
                      {employee.department?.name || "Unassigned"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600 sm:px-5 sm:py-4">
                      {formatDate(employee.hireDate)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(employee.status)}`}
                      >
                        {employee.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Leave Requests */}
      <div className="min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-gray-800 sm:text-base">
            Recent Leave Requests
          </h2>

          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Latest leave requests submitted by employees.
          </p>
        </div>

        {overview.recentLeaves.length === 0 ? (
          <div className="p-6 text-center text-sm text-gray-500 sm:p-8">
            No leave requests found.
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                    Employee
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                    Leave Type
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                    Start Date
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                    End Date
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {overview.recentLeaves.map((leave) => (
                  <tr key={leave._id} className="transition hover:bg-gray-50">
                    <td className="px-4 py-3 sm:px-5 sm:py-4">
                      <p className="whitespace-nowrap text-sm font-medium text-gray-800">
                        {leave.employee
                          ? `${leave.employee.firstName} ${leave.employee.lastName}`
                          : "Unknown Employee"}
                      </p>

                      <p className="mt-1 whitespace-nowrap text-xs text-gray-500">
                        {leave.employee?.email || "—"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600 sm:px-5 sm:py-4">
                      {formatLeaveType(leave.leaveType)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600 sm:px-5 sm:py-4">
                      {formatDate(leave.startDate)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600 sm:px-5 sm:py-4">
                      {formatDate(leave.endDate)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 sm:px-5 sm:py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(leave.status)}`}
                      >
                        {leave.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
