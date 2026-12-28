import { Pencil, Trash2, Users, CalendarDays, UserRound } from "lucide-react";

import type { Department } from "../../types/department";

interface DepartmentTableProps {
  departments: Department[];
  onEdit: (department: Department) => void;
  onDelete: (department: Department) => void;
}

const DepartmentTable = ({
  departments,
  onEdit,
  onDelete,
}: DepartmentTableProps) => {
  if (departments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-12 text-center sm:py-16">
        <div className="mb-3 rounded-full bg-slate-100 p-4">
          <Users size={28} className="text-slate-400" />
        </div>

        <p className="text-sm font-semibold text-slate-600">
          No departments found
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Add a department or try changing your search.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {departments.map((department) => (
          <article
            key={department._id}
            className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300"
          >
            {/* Department Name */}
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-base font-bold text-purple-600">
                {department.name.charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-semibold text-slate-800">
                  {department.name}
                </p>

                <p className="mt-1 text-xs text-slate-400">Department</p>
              </div>
            </div>

            {/* Description */}
            <div className="mt-4 border-t border-slate-100 pt-3">
              <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Description
              </p>

              <p className="break-words text-xs leading-relaxed text-slate-600">
                {department.description || "No description provided."}
              </p>
            </div>

            {/* Manager and Date */}
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 min-[400px]:grid-cols-2">
              <div className="flex min-w-0 items-start gap-2">
                <UserRound
                  size={15}
                  className="mt-0.5 shrink-0 text-slate-400"
                />

                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400">
                    Department Manager
                  </p>

                  <p className="break-words text-xs font-medium text-slate-700">
                    {department.manager
                      ? `${department.manager.firstName} ${department.manager.lastName}`
                      : "Not assigned"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-2">
                <CalendarDays
                  size={15}
                  className="mt-0.5 shrink-0 text-slate-400"
                />

                <div className="min-w-0">
                  <p className="text-[11px] text-slate-400">Created At</p>

                  <p className="text-xs font-medium text-slate-700">
                    {department.createdAt
                      ? new Date(department.createdAt).toLocaleDateString()
                      : "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => onEdit(department)}
                aria-label={`Edit ${department.name}`}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
              >
                <Pencil size={15} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => onDelete(department)}
                aria-label={`Delete ${department.name}`}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-100"
              >
                <Trash2 size={15} />
                Delete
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
                Department
              </th>

              <th className="whitespace-nowrap px-4 py-4 font-semibold lg:px-5">
                Description
              </th>

              <th className="whitespace-nowrap px-4 py-4 font-semibold lg:px-5">
                Department Manager
              </th>

              <th className="whitespace-nowrap px-4 py-4 font-semibold lg:px-5">
                Created At
              </th>

              <th className="whitespace-nowrap px-4 py-4 text-right font-semibold lg:px-5">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {departments.map((department) => (
              <tr
                key={department._id}
                className="border-b border-slate-50 transition hover:bg-slate-50"
              >
                <td className="px-4 py-5 lg:px-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 font-bold text-purple-600">
                      {department.name.charAt(0).toUpperCase()}
                    </div>

                    <span className="text-sm font-semibold text-slate-800">
                      {department.name}
                    </span>
                  </div>
                </td>

                <td className="max-w-xs px-4 py-5 text-sm text-slate-500 lg:px-5">
                  <p className="line-clamp-2 break-words">
                    {department.description || "No description"}
                  </p>
                </td>

                <td className="px-4 py-5 text-sm text-slate-600 lg:px-5">
                  {department.manager
                    ? `${department.manager.firstName} ${department.manager.lastName}`
                    : "Not assigned"}
                </td>

                <td className="whitespace-nowrap px-4 py-5 text-sm text-slate-500 lg:px-5">
                  {department.createdAt
                    ? new Date(department.createdAt).toLocaleDateString()
                    : "—"}
                </td>

                <td className="px-4 py-5 lg:px-5">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(department)}
                      aria-label={`Edit ${department.name}`}
                      className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(department)}
                      aria-label={`Delete ${department.name}`}
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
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

export default DepartmentTable;
