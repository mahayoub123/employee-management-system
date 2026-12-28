import { Search, Filter, X } from "lucide-react";

interface EmployeeFiltersProps {
  search: string;
  status: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
}

const EmployeeFilters = ({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: EmployeeFiltersProps) => {
  const clearFilters = () => {
    onSearchChange("");
    onStatusChange("all");
  };

  const hasActiveFilters = search.trim() !== "" || status !== "all";

  return (
    <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
      {/* Search */}
      <div className="relative min-w-0 flex-1">
        <Search
          size={18}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name or email..."
          aria-label="Search employees by name or email"
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
        />
      </div>

      {/* Status Filter */}
      <div className="flex min-w-0 gap-2 sm:shrink-0">
        <div className="relative min-w-0 flex-1 sm:w-48 sm:flex-none">
          <Filter
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter employees by status"
            className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-8 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            title="Clear filters"
            aria-label="Clear search and status filters"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
          >
            <X size={16} />
            <span className="hidden min-[480px]:inline">Clear</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default EmployeeFilters;
