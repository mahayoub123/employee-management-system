import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Users, UserCheck, UserX, RefreshCw } from "lucide-react";

import EmployeeFilters from "../components/employees/EmployeeFilters";
import EmployeeTable from "../components/employees/EmployeeTable";
import EmployeeModal from "../components/employees/EmployeeModal";

import type { Employee, EmployeeFormData, Department } from "../types/employee";

import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "../services/employeeService";

import api from "../services/api";

const Employees = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [employeeData, departmentResponse] = await Promise.all([
        getEmployees(),
        api.get("/departments"),
      ]);

      setEmployees(employeeData);
      setDepartments(departmentResponse.data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load employees");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const fullName =
        `${employee.firstName} ${employee.lastName}`.toLowerCase();

      const searchValue = search.toLowerCase();

      const matchesSearch =
        fullName.includes(searchValue) ||
        employee.email.toLowerCase().includes(searchValue);

      const matchesStatus = status === "all" || employee.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [employees, search, status]);

  const handleSubmit = async (data: EmployeeFormData) => {
    if (selectedEmployee) {
      await updateEmployee(selectedEmployee._id, data);
    } else {
      await createEmployee(data);
    }

    await loadData();
  };

  const handleDelete = async (employee: Employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${employee.firstName} ${employee.lastName}?`,
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteEmployee(employee._id);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to deactivate employee",
      );
    }
  };

  const handleEdit = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedEmployee(null);
    setIsModalOpen(true);
  };

  const activeEmployees = employees.filter(
    (employee) => employee.status === "active",
  ).length;

  const inactiveEmployees = employees.filter(
    (employee) => employee.status === "inactive",
  ).length;

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
            Employees
          </h2>

          <p className="mt-1.5 text-sm text-slate-500 sm:mt-2">
            Manage your organization's employees.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 sm:w-auto"
        >
          <Plus size={18} />
          Add Employee
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-3">
            <div className="shrink-0 rounded-lg bg-blue-50 p-3 text-blue-600">
              <Users size={20} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-400">
                Total Employees
              </p>
              <p className="mt-1 text-xl font-bold text-slate-800 sm:text-2xl">
                {employees.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center gap-3">
            <div className="shrink-0 rounded-lg bg-emerald-50 p-3 text-emerald-600">
              <UserCheck size={20} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-400">
                Active Employees
              </p>
              <p className="mt-1 text-xl font-bold text-emerald-600 sm:text-2xl">
                {activeEmployees}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm min-[480px]:col-span-2 xl:col-span-1 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="shrink-0 rounded-lg bg-red-50 p-3 text-red-500">
              <UserX size={20} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-400">
                Inactive Employees
              </p>
              <p className="mt-1 text-xl font-bold text-red-500 sm:text-2xl">
                {inactiveEmployees}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Employees Content */}
      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5 lg:p-6">
        <EmployeeFilters
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
        />

        {error && (
          <div
            role="alert"
            className="mt-4 flex flex-col gap-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600 min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between sm:p-4"
          >
            <span className="break-words">{error}</span>

            <button
              type="button"
              onClick={() => void loadData()}
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg px-3 py-2 font-medium transition hover:bg-red-100 min-[480px]:self-auto"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-slate-400">
            <RefreshCw size={18} className="animate-spin" />
            Loading employees...
          </div>
        ) : (
          <div className="mt-4 sm:mt-5">
            <EmployeeTable
              employees={filteredEmployees}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        )}
      </div>

      <EmployeeModal
        isOpen={isModalOpen}
        employee={selectedEmployee}
        departments={departments}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default Employees;
