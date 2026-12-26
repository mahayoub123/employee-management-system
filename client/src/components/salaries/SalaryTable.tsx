import { CheckCircle, Clock, DollarSign } from "lucide-react";

import type { Salary } from "../../types/salary";

interface SalaryTableProps {
  salaries: Salary[];
  loading: boolean;
  onMarkAsPaid: (id: string) => void;
  updatingId: string | null;
}

const getEmployeeName = (salary: Salary) => {
  if (typeof salary.employee === "string") {
    return "Employee";
  }

  return `${salary.employee.firstName} ${salary.employee.lastName}`;
};

const getEmployeeEmail = (salary: Salary) => {
  if (typeof salary.employee === "string") {
    return "—";
  }

  return salary.employee.email;
};

const formatMonth = (month: number) =>
  new Date(2000, month - 1).toLocaleString("en", {
    month: "long",
  });

const SalaryTable = ({
  salaries,
  loading,
  onMarkAsPaid,
  updatingId,
}: SalaryTableProps) => {
  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (salaries.length === 0) {
    return (
      <div className="py-16 text-center">
        <DollarSign className="mx-auto mb-3 text-gray-400" size={36} />
        <h3 className="font-semibold text-gray-700">No salary records found</h3>
        <p className="mt-1 text-sm text-gray-500">
          Add a salary record to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left">
        <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
          <tr>
            <th className="px-5 py-4">Employee</th>
            <th className="px-5 py-4">Period</th>
            <th className="px-5 py-4">Amount</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Payment Date</th>
            <th className="px-5 py-4">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {salaries.map((salary) => (
            <tr key={salary._id} className="transition hover:bg-gray-50">
              <td className="px-5 py-4">
                <p className="font-semibold text-gray-800">
                  {getEmployeeName(salary)}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {getEmployeeEmail(salary)}
                </p>
              </td>

              <td className="px-5 py-4 text-sm text-gray-700">
                {formatMonth(salary.month)} {salary.year}
              </td>

              <td className="px-5 py-4 font-semibold text-gray-800">
                {salary.amount.toLocaleString()} {salary.currency}
              </td>

              <td className="px-5 py-4">
                {salary.status === "paid" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                    <CheckCircle size={14} />
                    Paid
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700">
                    <Clock size={14} />
                    Pending
                  </span>
                )}
              </td>

              <td className="px-5 py-4 text-sm text-gray-600">
                {salary.paymentDate
                  ? new Date(salary.paymentDate).toLocaleDateString()
                  : "—"}
              </td>

              <td className="px-5 py-4">
                {salary.status === "pending" ? (
                  <button
                    type="button"
                    disabled={updatingId === salary._id}
                    onClick={() => onMarkAsPaid(salary._id)}
                    className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100 disabled:opacity-50"
                  >
                    {updatingId === salary._id ? "Updating..." : "Mark as Paid"}
                  </button>
                ) : (
                  <span className="text-xs text-gray-400">Completed</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SalaryTable;
