import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, Eye, FilePlus2, FolderOpen, ListChecks, Pencil, Trash2 } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useDebounce from "../utils/useDebounce";
import { getErrorMessage } from "../utils/helpers";
import StatCard from "../components/StatCard";
import FilterBar, { EMPTY_FILTERS } from "../components/FilterBar";
import ComplaintTable from "../components/ComplaintTable";
import ComplaintFormModal from "../components/ComplaintFormModal";
import ConfirmDialog from "../components/ConfirmDialog";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";

const iconBtn = "rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600";

export default function UserDashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [reload, setReload] = useState(0); // bump to refetch after create/edit/delete

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const debouncedSearch = useDebounce(filters.search);

  // Fetch the list whenever the (debounced) search, status filter or reload counter changes
  useEffect(() => {
    let cancelled = false; // ignore out-of-order responses while the user is typing
    setLoading(true);
    api
      .get("/complaints", { params: { search: debouncedSearch, status: filters.status } })
      .then((res) => !cancelled && setComplaints(res.data.complaints))
      .catch((err) => !cancelled && toast.error(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, filters.status, reload, toast]);

  useEffect(() => {
    api
      .get("/complaints/stats")
      .then((res) => setStats(res.data.stats))
      .catch(() => {});
  }, [reload]);

  const refresh = () => setReload((n) => n + 1);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (complaint) => {
    setEditing(complaint);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/complaints/${deleting._id}`);
      toast.success(`${deleting.ticketId} deleted`);
      setDeleting(null);
      refresh();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  const hasFilters = Boolean(filters.search || filters.status);

  const renderActions = (c) => (
    <>
      <Link to={`/complaints/${c._id}`} className={iconBtn} title="View details" aria-label={`View ${c.ticketId}`}>
        <Eye className="h-4 w-4" />
      </Link>
      {c.status === "Open" && (
        <>
          <button onClick={() => openEdit(c)} className={iconBtn} title="Edit" aria-label={`Edit ${c.ticketId}`}>
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => setDeleting(c)}
            className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
            title="Delete"
            aria-label={`Delete ${c.ticketId}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </>
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hello, {user.name.split(" ")[0]} 👋</h1>
          <p className="text-sm text-slate-500">Track the complaints you have submitted and see how they are being handled.</p>
        </div>
        <button onClick={openCreate} className="btn btn-primary">
          <FilePlus2 className="h-4 w-4" /> New complaint
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="My complaints" value={stats.total} icon={ListChecks} tone="indigo" />
          <StatCard label="Open" value={stats.open} icon={FolderOpen} tone="blue" />
          <StatCard label="In progress" value={stats.inProgress} icon={Clock} tone="amber" />
          <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="emerald" />
        </div>
      )}

      <div className="card">
        <div className="border-b border-slate-200 p-4">
          <FilterBar filters={filters} onChange={setFilters} />
        </div>

        {loading ? (
          <Loader label="Loading your complaints..." />
        ) : complaints.length === 0 ? (
          hasFilters ? (
            <EmptyState title="No matching complaints" message="Try a different search term or clear the filters." />
          ) : (
            <EmptyState
              title="No complaints yet"
              message="When something goes wrong, submit a complaint and follow its progress here."
              action={
                <button onClick={openCreate} className="btn btn-primary">
                  <FilePlus2 className="h-4 w-4" /> Submit your first complaint
                </button>
              }
            />
          )
        ) : (
          <ComplaintTable complaints={complaints} renderActions={renderActions} />
        )}
      </div>

      {formOpen && (
        <ComplaintFormModal
          complaint={editing}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            refresh();
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete complaint?"
          message={`"${deleting.title}" (${deleting.ticketId}) will be permanently removed. This cannot be undone.`}
          loading={deleteLoading}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
