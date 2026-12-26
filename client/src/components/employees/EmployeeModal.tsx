import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { X } from "lucide-react";

import type {
  Employee,
  EmployeeFormData,
  Department,
} from "../../types/employee";

interface EmployeeModalProps {
  isOpen: boolean;
  employee: Employee | null;
  departments: Department[];
  onClose: () => void;
  onSubmit: (data: EmployeeFormData) => Promise<void>;
}

const initialForm: EmployeeFormData = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  phone: "",
  position: "",
  department: "",
  hireDate: "",
};

const EmployeeModal = ({
  isOpen,
  employee,
  departments,
  onClose,
  onSubmit,
}: EmployeeModalProps) => {
  const [form, setForm] = useState<EmployeeFormData>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (employee) {
      setForm({
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        password: "",
        phone: employee.phone || "",
        position: employee.position,
        department:
          typeof employee.department === "string"
            ? employee.department
            : employee.department?._id || "",
        hireDate: employee.hireDate ? employee.hireDate.slice(0, 10) : "",
      });
    } else {
      setForm(initialForm);
    }

    setError("");
  }, [employee, isOpen]);

  if (!isOpen) return null;

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      // Do not send password when editing an existing employee.
      const formData: EmployeeFormData = employee
        ? {
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phone: form.phone,
            position: form.position,
            department: form.department,
            hireDate: form.hireDate,
          }
        : form;

      await onSubmit(formData);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {employee ? "Edit Employee" : "Add New Employee"}
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Enter employee information below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* First Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                First Name
              </label>

              <input
                required
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Last Name
              </label>

              <input
                required
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Email Address
              </label>

              <input
                required
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* Password - Create Only */}
            {!employee && (
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-600">
                  Password
                </label>

                <input
                  required
                  type="password"
                  name="password"
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={form.password || ""}
                  onChange={handleChange}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />

                <p className="mt-1 text-xs text-slate-400">
                  The employee will use this password to sign in.
                </p>
              </div>
            )}

            {/* Phone */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Phone
              </label>

              <input
                required
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* Position */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Position
              </label>

              <input
                required
                type="text"
                name="position"
                value={form.position}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* Department */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Department
              </label>

              <select
                required
                name="department"
                value={form.department}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="">Select Department</option>

                {departments.map((department) => (
                  <option key={department._id} value={department._id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Hire Date */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-600">
                Hire Date
              </label>

              <input
                required
                type="date"
                name="hireDate"
                value={form.hireDate}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              disabled={loading}
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Saving..." : "Save Employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeModal;
