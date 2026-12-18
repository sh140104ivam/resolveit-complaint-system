export const CATEGORIES = ["Technical", "Billing", "Service", "Infrastructure", "Other"];
export const PRIORITIES = ["Low", "Medium", "High"];
export const STATUSES = ["Open", "In Progress", "Resolved", "Closed"];

export const STATUS_STYLES = {
  Open: "bg-blue-50 text-blue-700 ring-blue-600/20",
  "In Progress": "bg-amber-50 text-amber-700 ring-amber-600/20",
  Resolved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Closed: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export const PRIORITY_STYLES = {
  Low: "bg-slate-100 text-slate-600 ring-slate-500/20",
  Medium: "bg-orange-50 text-orange-700 ring-orange-600/20",
  High: "bg-red-50 text-red-700 ring-red-600/20",
};

// Where each role lands after login
export const homePathFor = (role) => (role === "admin" ? "/admin" : "/dashboard");
