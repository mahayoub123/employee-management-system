import { useState, type ChangeEvent, type FormEvent } from "react";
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
  const now = new Date();

  const [formData, setFormData] = useState<SalaryFormData>({
    employee: "",
    amount: 0,
    currency: "USD",
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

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

    if (formData.amount <= 0) {
      setError("Salary amount must be greater than zero.");
      return;
    }

    try {
      setSubmitting(true);

      await onSubmit(formData);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Add New Salary</h2>

            <p className="mt-1 text-sm text-gray-500">
              Create a monthly salary record.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Employee
            </label>

            <select
              name="employee"
              value={formData.employee}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select employee</option>

              {employees
                .filter((employee) => employee.status === "active")
                .map((employee) => (
                  <option key={employee._id} value={employee._id}>
                    {employee.firstName} {employee.lastName} — {employee.email}
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Amount
              </label>

              <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                value={formData.amount || ""}
                onChange={handleChange}
                required
                placeholder="500"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Currency
              </label>

              <select
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="SYP">SYP</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Month
              </label>

              <select
                name="month"
                value={formData.month}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Year
              </label>

              <input
                type="number"
                name="year"
                min="2000"
                max="2100"
                value={formData.year}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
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
