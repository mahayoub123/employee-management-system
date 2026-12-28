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

const inputClassName =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

const labelClassName = "mb-2 block text-sm font-medium text-slate-600";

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
      setForm({ ...initialForm });
    }

    setError("");
    setLoading(false);
  }, [employee, isOpen]);

  // Prevent the page behind the modal from scrolling.
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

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
      // Password is required only when creating a new employee.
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
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-slate-900/60 p-2 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-modal-title"
        className="my-auto flex max-h-[calc(100dvh-1rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[90dvh] sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2
              id="employee-modal-title"
              className="text-lg font-bold text-slate-800 sm:text-xl"
            >
              {employee ? "Edit Employee" : "Add New Employee"}
            </h2>

            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Enter employee information below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Form */}
        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
          <div className="space-y-5 p-4 sm:p-6">
            {error && (
              <div
                role="alert"
                className="break-words rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* First Name */}
              <div className="min-w-0">
                <label htmlFor="firstName" className={labelClassName}>
                  First Name
                </label>

                <input
                  id="firstName"
                  required
                  type="text"
                  name="firstName"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={handleChange}
                  className={inputClassName}
                  placeholder="Enter first name"
                />
              </div>

              {/* Last Name */}
              <div className="min-w-0">
                <label htmlFor="lastName" className={labelClassName}>
                  Last Name
                </label>

                <input
                  id="lastName"
                  required
                  type="text"
                  name="lastName"
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={handleChange}
                  className={inputClassName}
                  placeholder="Enter last name"
                />
              </div>

              {/* Email */}
              <div className="min-w-0">
                <label htmlFor="email" className={labelClassName}>
                  Email Address
                </label>

                <input
                  id="email"
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  className={inputClassName}
                  placeholder="name@example.com"
                />
              </div>

              {/* Password - Create Only */}
              {!employee && (
                <div className="min-w-0">
                  <label htmlFor="password" className={labelClassName}>
                    Password
                  </label>

                  <input
                    id="password"
                    required
                    type="password"
                    name="password"
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    value={form.password || ""}
                    onChange={handleChange}
                    placeholder="At least 8 characters"
                    className={inputClassName}
                  />

                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    The employee will use this password to sign in.
                  </p>
                </div>
              )}

              {/* Phone */}
              <div className="min-w-0">
                <label htmlFor="phone" className={labelClassName}>
                  Phone
                </label>

                <input
                  id="phone"
                  required
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={handleChange}
                  className={inputClassName}
                  placeholder="Enter phone number"
                />
              </div>

              {/* Position */}
              <div className="min-w-0">
                <label htmlFor="position" className={labelClassName}>
                  Position
                </label>

                <input
                  id="position"
                  required
                  type="text"
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  className={inputClassName}
                  placeholder="Enter job position"
                />
              </div>

              {/* Department */}
              <div className="min-w-0">
                <label htmlFor="department" className={labelClassName}>
                  Department
                </label>

                <select
                  id="department"
                  required
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  className={inputClassName}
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
              <div className="min-w-0">
                <label htmlFor="hireDate" className={labelClassName}>
                  Hire Date
                </label>

                <input
                  id="hireDate"
                  required
                  type="date"
                  name="hireDate"
                  value={form.hireDate}
                  onChange={handleChange}
                  className={inputClassName}
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 py-4 sm:flex-row sm:justify-end sm:gap-3 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:py-2.5"
            >
              Cancel
            </button>

            <button
              disabled={loading}
              type="submit"
              className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:py-2.5"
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
