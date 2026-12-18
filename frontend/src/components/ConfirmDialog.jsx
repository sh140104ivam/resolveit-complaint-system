import { Loader2, TriangleAlert } from "lucide-react";
import Modal from "./Modal";

export default function ConfirmDialog({ title, message, confirmLabel = "Delete", loading, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel} maxWidth="max-w-md">
      <div className="flex gap-3">
        <div className="h-fit rounded-full bg-red-50 p-2">
          <TriangleAlert className="h-5 w-5 text-red-600" />
        </div>
        <p className="text-sm text-slate-600">{message}</p>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
