import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Building2 } from "lucide-react";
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

  const loadDepartments = async () => {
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
  };

  useEffect(() => {
    void loadDepartments();
  }, []);

  const filteredDepartments = useMemo(() => {
    return departments.filter((department) =>
      department.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [departments, search]);

  const handleSubmit = async (data: DepartmentFormData) => {
    try {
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
    setSelectedDepartment(null);
    setIsModalOpen(true);
  };

  const handleEdit = (department: Department) => {
    setSelectedDepartment(department);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Departments</h2>

          <p className="mt-2 text-sm text-slate-500">
            Organize and manage your company departments.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Department
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <Building2 size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-400">Total Departments</p>

            <p className="mt-1 text-2xl font-bold text-slate-800">
              {departments.length}
            </p>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {success && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          {success}

          <button onClick={() => setSuccess("")} className="font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between rounded-xl bg-red-50 p-4 text-sm text-red-600">
          <span>{error}</span>

          <button onClick={() => setError("")} className="font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Departments Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search departments..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500"
          />
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-400">
            Loading departments...
          </div>
        ) : (
          <div className="mt-5">
            <DepartmentTable
              departments={filteredDepartments}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        )}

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
