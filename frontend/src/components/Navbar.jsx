import { Link } from "react-router-dom";
import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { homePathFor } from "../utils/constants";

export default function Navbar() {
  const { user, logout } = useAuth();
  const toast = useToast();

  const handleLogout = () => {
    logout();
    toast.info("You have been logged out");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to={homePathFor(user.role)} className="flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-indigo-600" />
          <span className="text-lg font-bold tracking-tight text-slate-900">
            Resolve<span className="text-indigo-600">IT</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium leading-tight text-slate-900">{user.name}</p>
            <p className="text-xs capitalize text-slate-500">{user.role}</p>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize sm:hidden ${
              user.role === "admin" ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600"
            }`}
          >
            {user.role}
          </span>
          <button onClick={handleLogout} className="btn btn-secondary !px-3 !py-1.5">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
