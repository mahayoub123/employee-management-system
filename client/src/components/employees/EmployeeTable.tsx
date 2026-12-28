import {
  Pencil,
  Trash2,
  CalendarDays,
  Building2,
  BriefcaseBusiness,
} from "lucide-react";
import type { Employee } from "../../types/employee";

interface EmployeeTableProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

const EmployeeTable = ({ employees, onEdit, onDelete }: EmployeeTableProps) => {
  if (employees.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-12 text-center sm:py-16">
        <div className="mb-3 rounded-full bg-slate-100 p-4">
          <Building2 size={24} className="text-slate-400" />
        </div>

        <p className="text-sm font-semibold text-slate-600">
          No employees found
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Try changing your search or filter.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {employees.map((employee) => (
          <article
            key={employee._id}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300"
          >
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                {employee.firstName.charAt(0)}
                {employee.lastName.charAt(0)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-semibold text-slate-800">
                  {employee.firstName} {employee.lastName}
                </p>

                <p className="mt-1 break-all text-xs text-slate-400">
                  {employee.email}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  employee.status === "active"
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {employee.status}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 min-[400px]:grid-cols-2">
              <div className="flex min-w-0 items-start gap-2">
                <BriefcaseBusiness
                  size={15}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400">Position</p>
                  <p className="break-words text-xs font-medium text-slate-700">
                    {employee.position}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-2">
                <Building2
                  size={15}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400">Department</p>
                  <p className="break-words text-xs font-medium text-slate-700">
                    {employee.department?.name || "Unassigned"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-2 min-[400px]:col-span-2">
                <CalendarDays
                  size={15}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400">Hire Date</p>
                  <p className="text-xs font-medium text-slate-700">
                    {new Date(employee.hireDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => onEdit(employee)}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                aria-label={`Edit ${employee.firstName} ${employee.lastName}`}
              >
                <Pencil size={15} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => onDelete(employee)}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-100"
                aria-label={`Deactivate ${employee.firstName} ${employee.lastName}`}
              >
                <Trash2 size={15} />
                Deactivate
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Tablet and Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400 lg:text-xs">
              <th className="whitespace-nowrap px-4 py-4 font-semibold lg:px-5">
                Employee
              </th>
              <th className="whitespace-nowrap px-4 py-4 font-semibold lg:px-5">
                Position
              </th>
              <th className="whitespace-nowrap px-4 py-4 font-semibold lg:px-5">
                Department
              </th>
              <th className="whitespace-nowrap px-4 py-4 font-semibold lg:px-5">
                Hire Date
              </th>
              <th className="whitespace-nowrap px-4 py-4 font-semibold lg:px-5">
                Status
              </th>
              <th className="whitespace-nowrap px-4 py-4 text-right font-semibold lg:px-5">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {employees.map((employee) => (
              <tr
                key={employee._id}
                className="border-b border-slate-50 transition hover:bg-slate-50"
              >
                <td className="px-4 py-4 lg:px-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                      {employee.firstName.charAt(0)}
                      {employee.lastName.charAt(0)}
                    </div>

                    <div className="min-w-0">
                      <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                        {employee.firstName} {employee.lastName}
                      </p>

                      <p className="mt-1 max-w-52 truncate text-xs text-slate-400">
                        {employee.email}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-4 text-sm text-slate-600 lg:px-5">
                  {employee.position}
                </td>

                <td className="px-4 py-4 text-sm text-slate-600 lg:px-5">
                  {employee.department?.name || "Unassigned"}
                </td>

                <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500 lg:px-5">
                  {new Date(employee.hireDate).toLocaleDateString()}
                </td>

                <td className="px-4 py-4 lg:px-5">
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

                <td className="px-4 py-4 lg:px-5">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(employee)}
                      className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                      aria-label={`Edit ${employee.firstName} ${employee.lastName}`}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(employee)}
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                      aria-label={`Deactivate ${employee.firstName} ${employee.lastName}`}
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
    </>
  );
};

export default EmployeeTable;
