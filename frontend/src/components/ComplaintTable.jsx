import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import PriorityBadge from "./PriorityBadge";
import { formatDate } from "../utils/helpers";

// Responsive list: a real table on md+ screens, stacked cards on phones.
// `renderActions(complaint)` lets each dashboard decide which buttons to show.
export default function ComplaintTable({ complaints, showUser = false, renderActions }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Ticket</th>
              <th className="px-4 py-3 font-semibold">Title</th>
              {showUser && <th className="px-4 py-3 font-semibold">Submitted by</th>}
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Priority</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Date</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {complaints.map((c) => (
              <tr key={c._id} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-500">{c.ticketId}</td>
                <td className="max-w-xs px-4 py-3">
                  <Link to={`/complaints/${c._id}`} className="line-clamp-2 font-medium text-slate-900 hover:text-indigo-600">
                    {c.title}
                  </Link>
                </td>
                {showUser && (
                  <td className="px-4 py-3">
                    <p className="text-slate-800">{c.user?.name || "Deleted user"}</p>
                    <p className="text-xs text-slate-500">{c.user?.email}</p>
                  </td>
                )}
                <td className="px-4 py-3 text-slate-600">{c.category}</td>
                <td className="px-4 py-3">
                  <PriorityBadge priority={c.priority} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={c.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(c.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">{renderActions(c)}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {complaints.map((c) => (
          <li key={c._id} className="space-y-2 p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-xs text-slate-500">{c.ticketId}</span>
              <StatusBadge status={c.status} />
            </div>
            <Link to={`/complaints/${c._id}`} className="block font-medium text-slate-900">
              {c.title}
            </Link>
            {showUser && <p className="text-xs text-slate-500">By {c.user?.name || "Deleted user"}</p>}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{c.category}</span>
              <PriorityBadge priority={c.priority} />
              <span>{formatDate(c.createdAt)}</span>
            </div>
            <div className="flex justify-end gap-1">{renderActions(c)}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
