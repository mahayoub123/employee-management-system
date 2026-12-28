import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Building2, RefreshCw, X } from "lucide-react";
import axios from "axios";

import DepartmentTable from "../components/departments/DepartmentTable";
import DepartmentModal from "../components/departments/DepartmentModal";

import type { Department, DepartmentFormData } from "../types/department";

import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "../services/departmentService";

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "An error occurred while communicating with the server."
    );
  }

  return error instanceof Error ? error.message : "Something went wrong.";
};

const Departments = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDepartments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDepartments();
      setDepartments(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  const filteredDepartments = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return departments.filter((department) =>
      department.name.toLowerCase().includes(searchValue),
    );
  }, [departments, search]);

  const handleSubmit = async (data: DepartmentFormData) => {
    try {
      setError("");
      setSuccess("");

      if (selectedDepartment) {
        await updateDepartment(selectedDepartment._id, data);
        setSuccess("Department updated successfully.");
      } else {
        await createDepartment(data);
        setSuccess("Department created successfully.");
      }

      setIsModalOpen(false);
      setSelectedDepartment(null);

      await loadDepartments();
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  const handleDelete = async (department: Department) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${department.name}"?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteDepartment(department._id);

      setSuccess("Department deleted successfully.");
      await loadDepartments();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleAdd = () => {
    setError("");
    setSuccess("");
    setSelectedDepartment(null);
    setIsModalOpen(true);
  };

  const handleEdit = (department: Department) => {
    setError("");
    setSuccess("");
    setSelectedDepartment(department);
    setIsModalOpen(true);
  };

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
            Departments
          </h2>

          <p className="mt-1.5 text-sm text-slate-500 sm:mt-2">
            Organize and manage your company departments.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 sm:w-auto"
        >
          <Plus size={18} />
          Add Department
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="shrink-0 rounded-xl bg-purple-50 p-3 text-purple-600">
            <Building2 size={22} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-400 sm:text-sm">
              Total Departments
            </p>

            <p className="mt-1 text-xl font-bold text-slate-800 sm:text-2xl">
              {departments.length}
            </p>
          </div>
        </div>
      </div>

      {/* Success Notification */}
      {success && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700 sm:items-center sm:p-4"
        >
          <span className="min-w-0 break-words">{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
            className="shrink-0 rounded-lg p-1 transition hover:bg-emerald-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Error Notification */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600 min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between sm:p-4"
        >
          <span className="min-w-0 break-words">{error}</span>

          <div className="flex shrink-0 items-center gap-2 self-start min-[480px]:self-auto">
            <button
              type="button"
              onClick={() => void loadDepartments()}
              className="rounded-lg px-3 py-2 font-medium transition hover:bg-red-100"
            >
              Retry
            </button>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error message"
              className="rounded-lg p-2 transition hover:bg-red-100"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Departments Content */}
      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 lg:p-6">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search departments..."
            aria-label="Search departments"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
          />
        </div>

        {/* Loading / Table */}
        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-slate-400">
            <RefreshCw size={18} className="animate-spin" />
            Loading departments...
          </div>
        ) : (
          <div className="mt-4 sm:mt-5">
            <DepartmentTable
              departments={filteredDepartments}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        )}

        {/* Results Count */}
        {!loading && (
          <div className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-400">
            Showing {filteredDepartments.length} of {departments.length}{" "}
            departments
          </div>
        )}
      </div>

      {/* Modal */}
      <DepartmentModal
        isOpen={isModalOpen}
        department={selectedDepartment}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedDepartment(null);
        }}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default Departments;
