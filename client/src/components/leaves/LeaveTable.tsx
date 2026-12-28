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
    if (typeof employee === "string") return "Employee";
    return `${employee.firstName} ${employee.lastName}`;
  };

  const getEmployeeEmail = (employee: LeaveRequest["employee"]) => {
    if (typeof employee === "string") return "—";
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
    <>
      {/* Mobile Cards */}
      <div className="space-y-3 p-3 md:hidden">
        {leaves.map((leave) => (
          <article
            key={leave._id}
            className="rounded-xl border border-slate-100 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-slate-800">
                  {getEmployeeName(leave.employee)}
                </h3>
                <p className="mt-1 break-all text-xs text-slate-400">
                  {getEmployeeEmail(leave.employee)}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  statusStyles[leave.status]
                }`}
              >
                {leave.status}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
              <div>
                <p className="text-xs text-slate-400">Leave Type</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {getLeaveType(leave.leaveType)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Duration</p>
                <div className="mt-1 flex items-start gap-1.5 text-sm text-slate-700">
                  <Clock size={15} className="mt-0.5 shrink-0 text-slate-400" />
                  <div>
                    <p>{formatDate(leave.startDate)}</p>
                    <p className="text-xs text-slate-400">
                      to {formatDate(leave.endDate)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 border-t border-slate-100 pt-3">
              <p className="text-xs text-slate-400">Reason</p>
              <p className="mt-1 break-words text-sm leading-relaxed text-slate-600">
                {leave.reason || "—"}
              </p>
            </div>

            {leave.status === "pending" ? (
              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => onReview(leave._id, "approved")}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-50 px-3 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-100"
                >
                  <Check size={16} />
                  Approve
                </button>

                <button
                  type="button"
                  onClick={() => onReview(leave._id, "rejected")}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                >
                  <X size={16} />
                  Reject
                </button>
              </div>
            ) : (
              <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-400">
                This request has been reviewed.
              </p>
            )}
          </article>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[850px] text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              {[
                "Employee",
                "Leave Type",
                "Duration",
                "Reason",
                "Status",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 lg:px-6"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {leaves.map((leave) => (
              <tr key={leave._id} className="transition hover:bg-slate-50/70">
                <td className="px-5 py-4 lg:px-6">
                  <p className="font-semibold text-slate-800">
                    {getEmployeeName(leave.employee)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {getEmployeeEmail(leave.employee)}
                  </p>
                </td>

                <td className="px-5 py-4 lg:px-6">
                  <span className="text-sm font-medium text-slate-700">
                    {getLeaveType(leave.leaveType)}
                  </span>
                </td>

                <td className="px-5 py-4 lg:px-6">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock size={15} className="shrink-0 text-slate-400" />
                    <div>
                      <p>{formatDate(leave.startDate)}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        to {formatDate(leave.endDate)}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="max-w-xs px-5 py-4 lg:px-6">
                  <p
                    className="truncate text-sm text-slate-600"
                    title={leave.reason}
                  >
                    {leave.reason}
                  </p>
                </td>

                <td className="px-5 py-4 lg:px-6">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusStyles[leave.status]
                    }`}
                  >
                    {leave.status}
                  </span>
                </td>

                <td className="px-5 py-4 lg:px-6">
                  {leave.status === "pending" ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onReview(leave._id, "approved")}
                        title="Approve leave"
                        aria-label="Approve leave"
                        className="rounded-lg bg-green-50 p-2 text-green-600 transition hover:bg-green-100"
                      >
                        <Check size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onReview(leave._id, "rejected")}
                        title="Reject leave"
                        aria-label="Reject leave"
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
    </>
  );
};

export default LeaveTable;
