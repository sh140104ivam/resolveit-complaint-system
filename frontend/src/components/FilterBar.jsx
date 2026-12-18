import { Search, X } from "lucide-react";
import { CATEGORIES, PRIORITIES, STATUSES } from "../utils/constants";

export const EMPTY_FILTERS = { search: "", status: "", category: "", priority: "" };

function Select({ value, onChange, label, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="input sm:w-auto sm:min-w-36"
    >
      <option value="">{`All ${label}`}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

// Search box + dropdown filters. Category/priority filters are only shown for the admin view.
export default function FilterBar({ filters, onChange, showAdvanced = false }) {
  const set = (key) => (value) => onChange({ ...filters, [key]: value });
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative flex-1 sm:min-w-64">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => set("search")(e.target.value)}
          placeholder="Search by title or ticket ID (e.g. RIT-00003)"
          aria-label="Search complaints"
          className="input !pl-9"
        />
      </div>
      <Select value={filters.status} onChange={set("status")} label="Statuses" options={STATUSES} />
      {showAdvanced && (
        <>
          <Select value={filters.category} onChange={set("category")} label="Categories" options={CATEGORIES} />
          <Select value={filters.priority} onChange={set("priority")} label="Priorities" options={PRIORITIES} />
        </>
      )}
      {hasFilters && (
        <button onClick={() => onChange(EMPTY_FILTERS)} className="btn btn-secondary">
          <X className="h-4 w-4" /> Clear
        </button>
      )}
    </div>
  );
}
