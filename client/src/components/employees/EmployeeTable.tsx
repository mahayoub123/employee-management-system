import { Pencil, Trash2 } from "lucide-react";
import type { Employee } from "../../types/employee";

interface EmployeeTableProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

const EmployeeTable = ({ employees, onEdit, onDelete }: EmployeeTableProps) => {
  if (employees.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-slate-400">
        No employees found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
            <th className="px-5 py-4">Employee</th>
            <th className="px-5 py-4">Position</th>
            <th className="px-5 py-4">Department</th>
            <th className="px-5 py-4">Hire Date</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody>
          {employees.map((employee) => (
            <tr
              key={employee._id}
              className="border-b border-slate-50 transition hover:bg-slate-50"
            >
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                    {employee.firstName.charAt(0)}
                    {employee.lastName.charAt(0)}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {employee.firstName} {employee.lastName}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {employee.email}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {employee.position}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {employee.department?.name || "Unassigned"}
              </td>

              <td className="px-5 py-4 text-sm text-slate-500">
                {new Date(employee.hireDate).toLocaleDateString()}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    employee.status === "active"
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {employee.status}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => onEdit(employee)}
                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                    aria-label="Edit employee"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => onDelete(employee)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    aria-label="Delete employee"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeTable;
