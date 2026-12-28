import { CheckCircle, Clock, DollarSign } from "lucide-react";

import type { Salary } from "../../types/salary";

interface SalaryTableProps {
  salaries: Salary[];
  loading: boolean;
  onMarkAsPaid: (id: string) => void;
  updatingId: string | null;
}

const getEmployeeName = (salary: Salary) => {
  if (typeof salary.employee === "string") return "Employee";

  return `${salary.employee.firstName} ${salary.employee.lastName}`;
};

const getEmployeeEmail = (salary: Salary) => {
  if (typeof salary.employee === "string") return "—";

  return salary.employee.email;
};

const formatMonth = (month: number) =>
  new Date(2000, month - 1).toLocaleString("en", {
    month: "long",
  });

const formatDate = (date: string) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const SalaryTable = ({
  salaries,
  loading,
  onMarkAsPaid,
  updatingId,
}: SalaryTableProps) => {
  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (salaries.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
        <DollarSign className="mb-3 text-slate-300" size={40} />
        <h3 className="font-semibold text-slate-700">
          No salary records found
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Add a salary record to get started.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Cards */}
      <div className="space-y-3 p-3 md:hidden">
        {salaries.map((salary) => (
          <article
            key={salary._id}
            className="rounded-xl border border-slate-100 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-slate-800">
                  {getEmployeeName(salary)}
                </h3>
                <p className="mt-1 break-all text-xs text-slate-400">
                  {getEmployeeEmail(salary)}
                </p>
              </div>

              {salary.status === "paid" ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                  <CheckCircle size={13} />
                  Paid
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                  <Clock size={13} />
                  Pending
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
              <div>
                <p className="text-xs text-slate-400">Period</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {formatMonth(salary.month)} {salary.year}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Amount</p>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  {salary.amount.toLocaleString()} {salary.currency}
                </p>
              </div>

              <div className="col-span-2">
                <p className="text-xs text-slate-400">Payment Date</p>
                <p className="mt-1 text-sm text-slate-700">
                  {salary.paymentDate
                    ? formatDate(salary.paymentDate)
                    : "Not paid yet"}
                </p>
              </div>
            </div>

            <div className="mt-3 border-t border-slate-100 pt-3">
              {salary.status === "pending" ? (
                <button
                  type="button"
                  disabled={updatingId === salary._id}
                  onClick={() => onMarkAsPaid(salary._id)}
                  className="w-full rounded-lg bg-green-50 px-3 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updatingId === salary._id ? "Updating..." : "Mark as Paid"}
                </button>
              ) : (
                <p className="text-center text-xs font-medium text-slate-400">
                  Payment completed
                </p>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-4 lg:px-6">Employee</th>
              <th className="px-5 py-4 lg:px-6">Period</th>
              <th className="px-5 py-4 lg:px-6">Amount</th>
              <th className="px-5 py-4 lg:px-6">Status</th>
              <th className="px-5 py-4 lg:px-6">Payment Date</th>
              <th className="px-5 py-4 lg:px-6">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {salaries.map((salary) => (
              <tr key={salary._id} className="transition hover:bg-slate-50">
                <td className="px-5 py-4 lg:px-6">
                  <p className="font-semibold text-slate-800">
                    {getEmployeeName(salary)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {getEmployeeEmail(salary)}
                  </p>
                </td>

                <td className="px-5 py-4 text-sm text-slate-700 lg:px-6">
                  {formatMonth(salary.month)} {salary.year}
                </td>

                <td className="px-5 py-4 font-semibold text-slate-800 lg:px-6">
                  {salary.amount.toLocaleString()} {salary.currency}
                </td>

                <td className="px-5 py-4 lg:px-6">
                  {salary.status === "paid" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                      <CheckCircle size={14} />
                      Paid
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                      <Clock size={14} />
                      Pending
                    </span>
                  )}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600 lg:px-6">
                  {salary.paymentDate ? formatDate(salary.paymentDate) : "—"}
                </td>

                <td className="px-5 py-4 lg:px-6">
                  {salary.status === "pending" ? (
                    <button
                      type="button"
                      disabled={updatingId === salary._id}
                      onClick={() => onMarkAsPaid(salary._id)}
                      className="whitespace-nowrap rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {updatingId === salary._id
                        ? "Updating..."
                        : "Mark as Paid"}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Completed</span>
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

export default SalaryTable;
