import { Check, X, CalendarDays, Clock } from "lucide-react";

import type { LeaveRequest, LeaveStatus } from "../../types/leave";

interface LeaveTableProps {
  leaves: LeaveRequest[];
  loading: boolean;
  onReview: (id: string, status: "approved" | "rejected") => void;
}

const statusStyles: Record<LeaveStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
};

const LeaveTable = ({ leaves, loading, onReview }: LeaveTableProps) => {
  const formatDate = (date: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getEmployeeName = (employee: LeaveRequest["employee"]) => {
    if (typeof employee === "string") {
      return "Employee";
    }

    return `${employee.firstName} ${employee.lastName}`;
  };

  const getEmployeeEmail = (employee: LeaveRequest["employee"]) => {
    if (typeof employee === "string") {
      return "—";
    }

    return employee.email;
  };

  const getLeaveType = (type: LeaveRequest["leaveType"]) => {
    const labels: Record<LeaveRequest["leaveType"], string> = {
      annual: "Annual Leave",
      sick: "Sick Leave",
      unpaid: "Unpaid Leave",
      personal: "Personal Leave",
    };

    return labels[type] || type;
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (leaves.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
        <CalendarDays size={42} className="mb-4 text-slate-300" />

        <h3 className="text-lg font-semibold text-slate-700">
          No leave requests found
        </h3>

        <p className="mt-2 text-sm text-slate-400">
          Leave requests will appear here when employees submit them.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50">
            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Employee
            </th>

            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Leave Type
            </th>

            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Duration
            </th>

            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Reason
            </th>

            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Status
            </th>

            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {leaves.map((leave) => (
            <tr key={leave._id} className="transition hover:bg-slate-50/70">
              {/* Employee */}
              <td className="px-6 py-4">
                <p className="font-semibold text-slate-800">
                  {getEmployeeName(leave.employee)}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {getEmployeeEmail(leave.employee)}
                </p>
              </td>

              {/* Leave Type */}
              <td className="px-6 py-4">
                <span className="text-sm font-medium text-slate-700">
                  {getLeaveType(leave.leaveType)}
                </span>
              </td>

              {/* Duration */}
              <td className="px-6 py-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Clock size={15} className="text-slate-400" />

                  <div>
                    <p>{formatDate(leave.startDate)}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      to {formatDate(leave.endDate)}
                    </p>
                  </div>
                </div>
              </td>

              {/* Reason */}
              <td className="max-w-xs px-6 py-4">
                <p
                  className="truncate text-sm text-slate-600"
                  title={leave.reason}
                >
                  {leave.reason}
                </p>
              </td>

              {/* Status */}
              <td className="px-6 py-4">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    statusStyles[leave.status]
                  }`}
                >
                  {leave.status}
                </span>
              </td>

              {/* Actions */}
              <td className="px-6 py-4">
                {leave.status === "pending" ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onReview(leave._id, "approved")}
                      title="Approve leave"
                      className="rounded-lg bg-green-50 p-2 text-green-600 transition hover:bg-green-100"
                    >
                      <Check size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onReview(leave._id, "rejected")}
                      title="Reject leave"
                      className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                    >
                      <X size={17} />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">Reviewed</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeaveTable;
