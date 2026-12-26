import { useEffect, useState } from "react";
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
      setForm(initialForm);
    }

    setError("");
  }, [department, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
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
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {department ? "Edit Department" : "Add Department"}
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Enter the department information.
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              Department Name
            </label>

            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Human Resources"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              Description
            </label>

            <textarea
              rows={4}
              maxLength={500}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe the department's responsibilities..."
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !form.name.trim()}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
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
