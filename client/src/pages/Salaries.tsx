import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Plus,
  RefreshCw,
  Search,
  Wallet,
  CheckCircle,
  Clock,
} from "lucide-react";

import api from "../services/api";

import {
  createSalary,
  getSalaries,
  updateSalaryStatus,
} from "../services/salaryService";

import SalaryModal from "../components/salaries/SalaryModal";
import SalaryTable from "../components/salaries/SalaryTable";

import type {
  Salary,
  SalaryEmployeeOption,
  SalaryFormData,
  SalaryStatus,
} from "../types/salary";

const Salaries = () => {
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [employees, setEmployees] = useState<SalaryEmployeeOption[]>([]);

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | SalaryStatus>("all");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [salaryData, employeeResponse] = await Promise.all([
        getSalaries(),
        api.get("/employees", {
          params: { limit: 1000, page: 1 },
        }),
      ]);

      setSalaries(salaryData);

      const employeeData = employeeResponse.data.data;

      setEmployees(
        Array.isArray(employeeData)
          ? employeeData
          : (employeeData?.employees ?? []),
      );
    } catch {
      setError("Failed to load salary data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredSalaries = useMemo(() => {
    return salaries.filter((salary) => {
      const employeeName =
        typeof salary.employee === "string"
          ? ""
          : `${salary.employee.firstName} ${salary.employee.lastName}`;

      const employeeEmail =
        typeof salary.employee === "string" ? "" : salary.employee.email;

      const normalizedSearch = search.toLowerCase();

      const matchesSearch =
        employeeName.toLowerCase().includes(normalizedSearch) ||
        employeeEmail.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" || salary.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [salaries, search, statusFilter]);

  const pendingCount = salaries.filter(
    (salary) => salary.status === "pending",
  ).length;

  const paidCount = salaries.filter(
    (salary) => salary.status === "paid",
  ).length;

  const handleCreateSalary = async (data: SalaryFormData) => {
    try {
      setError("");
      setSuccess("");

      await createSalary(data);
      await loadData();

      setSuccess("Salary record created successfully.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create salary.";

      setError(message);
      throw err;
    }
  };

  const handleMarkAsPaid = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to mark this salary as paid?",
    );

    if (!confirmed) return;

    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      await updateSalaryStatus(id, "paid");
      await loadData();

      setSuccess("Salary marked as paid successfully.");
    } catch {
      setError("Failed to update salary status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Salary Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage employee salaries and payment records.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Salary
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Salary Records</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {salaries.length}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Wallet size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Payments</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {pendingCount}
              </h2>
            </div>

            <div className="rounded-xl bg-yellow-50 p-3 text-yellow-600">
              <Clock size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Paid Records</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {paidCount}
              </h2>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle size={23} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center md:justify-between">
          <h2 className="font-semibold text-gray-800">Salary Records</h2>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search employee..."
                className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "all" | SalaryStatus)
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
            </select>
          </div>
        </div>

        <SalaryTable
          salaries={filteredSalaries}
          loading={loading}
          onMarkAsPaid={handleMarkAsPaid}
          updatingId={updatingId}
        />
      </div>

      <SalaryModal
        isOpen={modalOpen}
        employees={employees}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateSalary}
      />
    </div>
  );
};

export default Salaries;
