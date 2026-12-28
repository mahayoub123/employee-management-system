import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";

import type { Department, DepartmentFormData } from "../../types/department";

interface DepartmentModalProps {
  isOpen: boolean;
  department: Department | null;
  onClose: () => void;
  onSubmit: (data: DepartmentFormData) => Promise<void>;
}

const initialForm: DepartmentFormData = {
  name: "",
  description: "",
};

const inputClassName =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

const labelClassName = "mb-2 block text-sm font-medium text-slate-600";

const DepartmentModal = ({
  isOpen,
  department,
  onClose,
  onSubmit,
}: DepartmentModalProps) => {
  const [form, setForm] = useState<DepartmentFormData>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (department) {
      setForm({
        name: department.name,
        description: department.description || "",
      });
    } else {
      setForm({ ...initialForm });
    }

    setError("");
    setLoading(false);
  }, [department, isOpen]);

  // Prevent background scrolling while the modal is open.
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await onSubmit({
        name: form.name.trim(),
        description: form.description.trim(),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save department",
      );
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
        aria-labelledby="department-modal-title"
        className="my-auto flex max-h-[calc(100dvh-1rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[90dvh]"
      >
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2
              id="department-modal-title"
              className="text-lg font-bold text-slate-800 sm:text-xl"
            >
              {department ? "Edit Department" : "Add Department"}
            </h2>

            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Enter the department information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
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

            {/* Department Name */}
            <div>
              <label htmlFor="department-name" className={labelClassName}>
                Department Name
              </label>

              <input
                id="department-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={form.name}
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    name: e.target.value,
                  }))
                }
                placeholder="e.g. Human Resources"
                className={inputClassName}
              />

              <p className="mt-1.5 text-xs text-slate-400">
                Enter a name between 2 and 100 characters.
              </p>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="department-description"
                className={labelClassName}
              >
                Description
              </label>

              <textarea
                id="department-description"
                rows={5}
                maxLength={500}
                value={form.description}
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    description: e.target.value,
                  }))
                }
                placeholder="Describe the department's responsibilities..."
                className={`${inputClassName} min-h-32 resize-y`}
              />

              <div className="mt-1 flex justify-end">
                <p className="text-xs text-slate-400">
                  {form.description.length}/500
                </p>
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
              type="submit"
              disabled={loading || !form.name.trim()}
              className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:py-2.5"
            >
              {loading ? "Saving..." : "Save Department"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DepartmentModal;
