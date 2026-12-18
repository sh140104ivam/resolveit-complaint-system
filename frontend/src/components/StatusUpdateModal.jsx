import { useState } from "react";
import { Loader2 } from "lucide-react";
import Modal from "./Modal";
import api from "../api/axios";
import { useToast } from "../context/ToastContext";
import { STATUSES } from "../utils/constants";
import { getErrorMessage, getFieldErrors } from "../utils/helpers";

// Admin-only: change a complaint's status and write the resolution note the user will see.
export default function StatusUpdateModal({ complaint, onClose, onUpdated }) {
  const toast = useToast();
  const [status, setStatus] = useState(complaint.status);
  const [note, setNote] = useState(complaint.resolutionNote || "");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = {};
    const trimmed = note.trim();
    if ((status === "Resolved" || status === "Closed") && !trimmed) {
      found.note = `A resolution note is required to mark a complaint as ${status}`;
    } else if (trimmed.length > 1000) {
      found.note = "Note must be at most 1000 characters";
    }
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const res = await api.patch(`/complaints/${complaint._id}/status`, { status, resolutionNote: trimmed });
      toast.success(`${complaint.ticketId} is now "${status}"`);
      onUpdated(res.data.complaint);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (fieldErrors.resolutionNote) setErrors({ note: fieldErrors.resolutionNote });
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal title={`Update ${complaint.ticketId}`} onClose={onClose}>
      <p className="mb-4 text-sm text-slate-600">{complaint.title}</p>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="status" className="label">
            Status
          </label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className="input">
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="note" className="label">
            Resolution note
          </label>
          <textarea
            id="note"
            rows={4}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setErrors({});
            }}
            placeholder="Explain what was done or what happens next. The user can see this note."
            className={`input ${errors.note ? "input-error" : ""}`}
            maxLength={1000}
          />
          <div className="mt-1 flex justify-between text-xs">
            <span className="text-red-600">{errors.note}</span>
            <span className="text-slate-400">{note.length}/1000</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Update complaint
          </button>
        </div>
      </form>
    </Modal>
  );
}
