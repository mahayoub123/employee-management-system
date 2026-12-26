import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
} from "lucide-react";
import axios from "axios";

import LeaveTable from "../components/leaves/LeaveTable";
import { getLeaves, reviewLeave } from "../services/leaveService";

import type { LeaveRequest, LeaveStatusFilter } from "../types/leave";

const Leaves = () => {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [filter, setFilter] = useState<LeaveStatusFilter>("all");

  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadLeaves = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getLeaves();
      setLeaves(data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Failed to load leave requests.",
        );
      } else {
        setError("Something went wrong while loading leave requests.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLeaves();
  }, []);

  const filteredLeaves = useMemo(() => {
    if (filter === "all") return leaves;

    return leaves.filter((leave) => leave.status === filter);
  }, [leaves, filter]);

  const pendingCount = leaves.filter(
    (leave) => leave.status === "pending",
  ).length;

  const approvedCount = leaves.filter(
    (leave) => leave.status === "approved",
  ).length;

  const rejectedCount = leaves.filter(
    (leave) => leave.status === "rejected",
  ).length;

  const handleReview = async (id: string, status: "approved" | "rejected") => {
    const action = status === "approved" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this leave request?`,
    );

    if (!confirmed) return;

    setReviewingId(id);
    setError("");
    setSuccess("");

    try {
      await reviewLeave(id, status);

      setSuccess(
        status === "approved"
          ? "Leave request approved successfully."
          : "Leave request rejected successfully.",
      );

      await loadLeaves();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || `Failed to ${action} leave request.`,
        );
      } else {
        setError(`Something went wrong while trying to ${action}.`);
      }
    } finally {
      setReviewingId(null);
    }
  };

  const filters: {
    value: LeaveStatusFilter;
    label: string;
  }[] = [
    { value: "all", label: "All Requests" },
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Leave Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Review and manage employee leave requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadLeaves()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Pending Requests
              </p>

              <h3 className="mt-2 text-3xl font-bold text-slate-800">
                {pendingCount}
              </h3>
            </div>

            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Clock size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Approved Requests
              </p>

              <h3 className="mt-2 text-3xl font-bold text-slate-800">
                {approvedCount}
              </h3>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle2 size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Rejected Requests
              </p>

              <h3 className="mt-2 text-3xl font-bold text-slate-800">
                {rejectedCount}
              </h3>
            </div>

            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <XCircle size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Requests Section */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-slate-800">Leave Requests</h2>

            <p className="mt-1 text-sm text-slate-400">
              {filteredLeaves.length} requests displayed
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  filter === item.value
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <LeaveTable
          leaves={filteredLeaves}
          loading={loading || reviewingId !== null}
          onReview={handleReview}
        />
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
        <CalendarDays size={18} className="mt-0.5 shrink-0" />

        <p>
          Only pending requests can be approved or rejected. Once reviewed, the
          request cannot be reviewed again.
        </p>
      </div>
    </div>
  );
};

export default Leaves;
