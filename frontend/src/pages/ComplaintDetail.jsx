import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, MessageSquareText, Pencil, SquarePen, Trash2 } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { STATUSES, homePathFor } from "../utils/constants";
import { formatDateTime, getErrorMessage } from "../utils/helpers";
import StatusBadge from "../components/StatusBadge";
import PriorityBadge from "../components/PriorityBadge";
import ComplaintFormModal from "../components/ComplaintFormModal";
import StatusUpdateModal from "../components/StatusUpdateModal";
import ConfirmDialog from "../components/ConfirmDialog";
import Loader from "../components/Loader";

// Visual progress tracker: Open -> In Progress -> Resolved -> Closed
function StatusStepper({ status }) {
  const current = STATUSES.indexOf(status);
  return (
    <ol className="flex items-center">
      {STATUSES.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={step} className={`flex items-center ${i < STATUSES.length - 1 ? "flex-1" : ""}`}>
            <div className="flex flex-col items-center gap-1">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  done
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : active
                      ? "border-indigo-600 bg-white text-indigo-600"
                      : "border-slate-300 bg-white text-slate-400"
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className={`text-center text-[11px] font-medium sm:text-xs ${active ? "text-indigo-700" : "text-slate-500"}`}>
                {step}
              </span>
            </div>
            {i < STATUSES.length - 1 && (
              <div className={`mx-1 mb-5 h-0.5 flex-1 sm:mx-2 ${done ? "bg-indigo-600" : "bg-slate-200"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{children}</dd>
    </div>
  );
}

export default function ComplaintDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get(`/complaints/${id}`)
      .then((res) => {
        if (cancelled) return;
        setComplaint(res.data.complaint);
        setError("");
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id, reload]);

  const backPath = homePathFor(user.role);

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/complaints/${id}`);
      toast.success(`${complaint.ticketId} deleted`);
      navigate(backPath, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleteLoading(false);
    }
  };

  const backLink = (
    <Link to={backPath} className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-indigo-600">
      <ArrowLeft className="h-4 w-4" /> Back to dashboard
    </Link>
  );

  if (loading) return <Loader label="Loading complaint..." />;

  if (error) {
    return (
      <div className="space-y-4">
        {backLink}
        <div className="card p-8 text-center">
          <h2 className="text-lg font-semibold text-slate-900">Unable to open this complaint</h2>
          <p className="mt-1 text-sm text-slate-500">{error}</p>
        </div>
      </div>
    );
  }

  const isOwner = user.role === "user";
  const canModify = isOwner && complaint.status === "Open";

  return (
    <div className="space-y-6">
      {backLink}

      <div className="card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-sm text-slate-500">{complaint.ticketId}</p>
            <h1 className="mt-1 break-words text-2xl font-bold text-slate-900">{complaint.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {user.role === "admin" && (
              <button onClick={() => setStatusOpen(true)} className="btn btn-primary">
                <SquarePen className="h-4 w-4" /> Update status
              </button>
            )}
            {canModify && (
              <>
                <button onClick={() => setEditOpen(true)} className="btn btn-secondary">
                  <Pencil className="h-4 w-4" /> Edit
                </button>
                <button onClick={() => setDeleteOpen(true)} className="btn btn-secondary !text-red-600 hover:!bg-red-50">
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-8 rounded-lg bg-slate-50 px-3 py-5 sm:px-6">
          <StatusStepper status={complaint.status} />
        </div>

        {isOwner && !canModify && (
          <p className="mt-4 text-xs text-slate-500">
            This complaint can no longer be edited or deleted because it is no longer "Open".
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-5 sm:p-6">
            <h2 className="mb-3 text-base font-semibold text-slate-900">Description</h2>
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{complaint.description}</p>
          </section>

          <section
            className={`card p-5 sm:p-6 ${complaint.resolutionNote ? "border-emerald-200 bg-emerald-50/50" : ""}`}
          >
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900">
              <MessageSquareText className="h-4 w-4 text-indigo-600" /> Admin resolution note
            </h2>
            {complaint.resolutionNote ? (
              <>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{complaint.resolutionNote}</p>
                <p className="mt-3 text-xs text-slate-500">
                  {complaint.handledBy?.name ? `By ${complaint.handledBy.name} · ` : ""}
                  Last updated {formatDateTime(complaint.updatedAt)}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-500">No response yet. An admin will add a note here once the complaint is reviewed.</p>
            )}
          </section>
        </div>

        <aside className="card h-fit p-5 sm:p-6">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Details</h2>
          <dl className="space-y-4">
            <Detail label="Category">{complaint.category}</Detail>
            <Detail label="Priority">{complaint.priority}</Detail>
            <Detail label="Submitted by">
              {complaint.user?.name || "Deleted user"}
              {user.role === "admin" && complaint.user?.email && (
                <span className="block text-xs text-slate-500">{complaint.user.email}</span>
              )}
            </Detail>
            <Detail label="Submitted on">{formatDateTime(complaint.createdAt)}</Detail>
            <Detail label="Last updated">{formatDateTime(complaint.updatedAt)}</Detail>
          </dl>
        </aside>
      </div>

      {editOpen && (
        <ComplaintFormModal
          complaint={complaint}
          onClose={() => setEditOpen(false)}
          onSaved={() => {
            setEditOpen(false);
            setReload((n) => n + 1);
          }}
        />
      )}
      {statusOpen && (
        <StatusUpdateModal
          complaint={complaint}
          onClose={() => setStatusOpen(false)}
          onUpdated={() => {
            setStatusOpen(false);
            setReload((n) => n + 1);
          }}
        />
      )}
      {deleteOpen && (
        <ConfirmDialog
          title="Delete complaint?"
          message={`"${complaint.title}" (${complaint.ticketId}) will be permanently removed. This cannot be undone.`}
          loading={deleteLoading}
          onConfirm={handleDelete}
          onCancel={() => setDeleteOpen(false)}
        />
      )}
    </div>
  );
}
