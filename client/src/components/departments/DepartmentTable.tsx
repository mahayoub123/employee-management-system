import { Pencil, Trash2, Users } from "lucide-react";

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
      <div className="py-16 text-center">
        <Users className="mx-auto mb-3 text-slate-300" size={40} />

        <p className="text-sm font-medium text-slate-500">
          No departments found.
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Add a department to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[750px] text-left">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
            <th className="px-5 py-4">Department</th>
            <th className="px-5 py-4">Description</th>
            <th className="px-5 py-4">Department Manager</th>
            <th className="px-5 py-4">Created At</th>
            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody>
          {departments.map((department) => (
            <tr
              key={department._id}
              className="border-b border-slate-50 transition hover:bg-slate-50"
            >
              <td className="px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 font-bold text-purple-600">
                    {department.name.charAt(0).toUpperCase()}
                  </div>

                  <span className="text-sm font-semibold text-slate-800">
                    {department.name}
                  </span>
                </div>
              </td>

              <td className="max-w-xs px-5 py-5 text-sm text-slate-500">
                <p className="line-clamp-2">
                  {department.description || "No description"}
                </p>
              </td>

              <td className="px-5 py-5 text-sm text-slate-600">
                {department.manager
                  ? `${department.manager.firstName} ${department.manager.lastName}`
                  : "Not assigned"}
              </td>

              <td className="px-5 py-5 text-sm text-slate-500">
                {department.createdAt
                  ? new Date(department.createdAt).toLocaleDateString()
                  : "—"}
              </td>

              <td className="px-5 py-5">
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => onEdit(department)}
                    aria-label="Edit department"
                    className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => onDelete(department)}
                    aria-label="Delete department"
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
  );
};

export default DepartmentTable;
