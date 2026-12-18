import { useState } from "react";
import { Loader2 } from "lucide-react";
import Modal from "./Modal";
import api from "../api/axios";
import { useToast } from "../context/ToastContext";
import { CATEGORIES, PRIORITIES } from "../utils/constants";
import { getErrorMessage, getFieldErrors } from "../utils/helpers";

// Used for both "New complaint" (no `complaint` prop) and "Edit complaint".
// The parent only renders this component while it is open, so state starts fresh each time.
export default function ComplaintFormModal({ complaint, onClose, onSaved }) {
  const isEdit = Boolean(complaint);
  const toast = useToast();

  const [form, setForm] = useState({
    title: complaint?.title || "",
    category: complaint?.category || "",
    priority: complaint?.priority || "Medium",
    description: complaint?.description || "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    const title = form.title.trim();
    const description = form.description.trim();
    if (!title) e.title = "Title is required";
    else if (title.length < 5) e.title = "Title must be at least 5 characters";
    else if (title.length > 100) e.title = "Title must be at most 100 characters";
    if (!form.category) e.category = "Please select a category";
    if (!form.priority) e.priority = "Please select a priority";
    if (!description) e.description = "Description is required";
    else if (description.length < 20) e.description = "Description must be at least 20 characters";
    else if (description.length > 1000) e.description = "Description must be at most 1000 characters";
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined })); // clear the error once the user edits the field
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const payload = { ...form, title: form.title.trim(), description: form.description.trim() };
      const res = isEdit
        ? await api.put(`/complaints/${complaint._id}`, payload)
        : await api.post("/complaints", payload);
      toast.success(isEdit ? "Complaint updated" : `Complaint submitted (${res.data.complaint.ticketId})`);
      onSaved(res.data.complaint);
    } catch (err) {
      const fieldErrors = getFieldErrors(err);
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass = (name) => `input ${errors[name] ? "input-error" : ""}`;
  const FieldError = ({ name }) =>
    errors[name] ? <p className="mt-1 text-xs text-red-600">{errors[name]}</p> : null;

  return (
    <Modal title={isEdit ? `Edit ${complaint.ticketId}` : "Submit a new complaint"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="title" className="label">
            Title
          </label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Short summary of the problem"
            className={fieldClass("title")}
            maxLength={100}
          />
          <FieldError name="title" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="label">
              Category
            </label>
            <select id="category" name="category" value={form.category} onChange={handleChange} className={fieldClass("category")}>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <FieldError name="category" />
          </div>
          <div>
            <label htmlFor="priority" className="label">
              Priority
            </label>
            <select id="priority" name="priority" value={form.priority} onChange={handleChange} className={fieldClass("priority")}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <FieldError name="priority" />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="label">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the issue in detail: what happened, when, and what you expect."
            className={fieldClass("description")}
            maxLength={1000}
          />
          <div className="mt-1 flex justify-between text-xs">
            <span className="text-red-600">{errors.description}</span>
            <span className="text-slate-400">{form.description.length}/1000</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? "Save changes" : "Submit complaint"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
