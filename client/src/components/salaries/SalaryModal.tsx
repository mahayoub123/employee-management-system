import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { X } from "lucide-react";

import type { SalaryEmployeeOption, SalaryFormData } from "../../types/salary";

interface SalaryModalProps {
  isOpen: boolean;
  employees: SalaryEmployeeOption[];
  onClose: () => void;
  onSubmit: (data: SalaryFormData) => Promise<void>;
}

const SalaryModal = ({
  isOpen,
  employees,
  onClose,
  onSubmit,
}: SalaryModalProps) => {
  const [formData, setFormData] = useState<SalaryFormData>(() => {
    const now = new Date();

    return {
      employee: "",
      amount: 0,
      currency: "USD",
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    };
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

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
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "amount" || name === "month" || name === "year"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!formData.employee) {
      setError("Please select an employee.");
      return;
    }

    if (!Number.isFinite(formData.amount) || formData.amount <= 0) {
      setError("Salary amount must be greater than zero.");
      return;
    }

    if (
      !Number.isInteger(formData.month) ||
      formData.month < 1 ||
      formData.month > 12
    ) {
      setError("Please select a valid month.");
      return;
    }

    if (
      !Number.isInteger(formData.year) ||
      formData.year < 2000 ||
      formData.year > 2100
    ) {
      setError("Please enter a valid year.");
      return;
    }

    try {
      setSubmitting(true);

      await onSubmit(formData);

      const now = new Date();

      setFormData({
        employee: "",
        amount: 0,
        currency: "USD",
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      });

      onClose();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create salary.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const activeEmployees = employees.filter(
    (employee) => employee.status === "active",
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl sm:max-h-[calc(100dvh-2.5rem)]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 p-4 sm:p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
              Add New Salary
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Create a monthly salary record.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="min-h-0 space-y-4 overflow-y-auto p-4 sm:space-y-5 sm:p-5"
        >
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="salary-employee"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Employee
            </label>

            <select
              id="salary-employee"
              name="employee"
              value={formData.employee}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select employee</option>

              {activeEmployees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.firstName} {employee.lastName} — {employee.email}
                </option>
              ))}
            </select>

            {activeEmployees.length === 0 && (
              <p className="mt-2 text-xs text-amber-600">
                No active employees are currently available.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="salary-amount"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Amount
              </label>

              <input
                id="salary-amount"
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                value={formData.amount || ""}
                onChange={handleChange}
                required
                placeholder="500"
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="salary-currency"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Currency
              </label>

              <select
                id="salary-currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="SYP">SYP</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="salary-month"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Month
              </label>

              <select
                id="salary-month"
                name="month"
                value={formData.month}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {Array.from({ length: 12 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {new Date(2000, index).toLocaleString("en", {
                      month: "long",
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="salary-year"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Year
              </label>

              <input
                id="salary-year"
                type="number"
                name="year"
                min="2000"
                max="2100"
                value={formData.year}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || activeEmployees.length === 0}
              className="w-full rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {submitting ? "Creating..." : "Create Salary"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SalaryModal;
