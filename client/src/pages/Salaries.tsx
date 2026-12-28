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

      const normalizedSearch = search.trim().toLowerCase();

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

  const statCards = [
    {
      title: "Salary Records",
      value: salaries.length,
      icon: Wallet,
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending Payments",
      value: pendingCount,
      icon: Clock,
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      title: "Paid Records",
      value: paidCount,
      icon: CheckCircle,
      iconClass: "bg-green-50 text-green-600",
    },
  ];

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
            Salary Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage employee salaries and payment records.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:px-4"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 sm:px-4"
          >
            <Plus size={18} />
            Add Salary
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void loadData()}
            className="self-start font-semibold underline sm:self-auto"
          >
            Try again
          </button>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-800">
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.iconClass}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Salary Records */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-5">
          <div>
            <h2 className="font-bold text-slate-800">Salary Records</h2>
            <p className="mt-1 text-sm text-slate-400">
              {filteredSalaries.length} records displayed
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
            <div className="relative min-w-0">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search employee..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "all" | SalaryStatus)
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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

      {/* Modal */}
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
