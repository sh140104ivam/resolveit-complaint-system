import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, Eye, FolderOpen, ListChecks, RefreshCw, SquarePen } from "lucide-react";
import api from "../api/axios";
import { useToast } from "../context/ToastContext";
import useDebounce from "../utils/useDebounce";
import { getErrorMessage } from "../utils/helpers";
import StatCard from "../components/StatCard";
import FilterBar, { EMPTY_FILTERS } from "../components/FilterBar";
import ComplaintTable from "../components/ComplaintTable";
import StatusUpdateModal from "../components/StatusUpdateModal";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";

const iconBtn = "rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600";

export default function AdminDashboard() {
  const toast = useToast();

  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [reload, setReload] = useState(0);
  const [updating, setUpdating] = useState(null);

  const debouncedSearch = useDebounce(filters.search);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get("/complaints", {
        params: {
          search: debouncedSearch,
          status: filters.status,
          category: filters.category,
          priority: filters.priority,
        },
      })
      .then((res) => !cancelled && setComplaints(res.data.complaints))
      .catch((err) => !cancelled && toast.error(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, filters.status, filters.category, filters.priority, reload, toast]);

  useEffect(() => {
    api
      .get("/complaints/stats")
      .then((res) => setStats(res.data.stats))
      .catch(() => {});
  }, [reload]);

  const refresh = () => setReload((n) => n + 1);
  const hasFilters = Object.values(filters).some(Boolean);

  const renderActions = (c) => (
    <>
      <Link to={`/complaints/${c._id}`} className={iconBtn} title="View details" aria-label={`View ${c.ticketId}`}>
        <Eye className="h-4 w-4" />
      </Link>
      <button onClick={() => setUpdating(c)} className={iconBtn} title="Update status" aria-label={`Update ${c.ticketId}`}>
        <SquarePen className="h-4 w-4" />
      </button>
    </>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin dashboard</h1>
          <p className="text-sm text-slate-500">Review every complaint, update its status and leave a resolution note.</p>
        </div>
        <button onClick={refresh} className="btn btn-secondary">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total complaints" value={stats?.total ?? "-"} icon={ListChecks} tone="indigo" />
        <StatCard label="Open" value={stats?.open ?? "-"} icon={FolderOpen} tone="blue" />
        <StatCard label="In progress" value={stats?.inProgress ?? "-"} icon={Clock} tone="amber" />
        <StatCard label="Resolved" value={stats?.resolved ?? "-"} icon={CheckCircle2} tone="emerald" />
      </div>

      <div className="card">
        <div className="border-b border-slate-200 p-4">
          <FilterBar filters={filters} onChange={setFilters} showAdvanced />
        </div>

        {loading ? (
          <Loader label="Loading complaints..." />
        ) : complaints.length === 0 ? (
          <EmptyState
            title={hasFilters ? "No matching complaints" : "No complaints yet"}
            message={hasFilters ? "Try a different search term or clear the filters." : "New complaints from users will show up here."}
          />
        ) : (
          <ComplaintTable complaints={complaints} showUser renderActions={renderActions} />
        )}
      </div>

      {updating && (
        <StatusUpdateModal
          complaint={updating}
          onClose={() => setUpdating(null)}
          onUpdated={() => {
            setUpdating(null);
            refresh();
          }}
        />
      )}
    </div>
  );
}
