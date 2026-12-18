import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homePathFor } from "../utils/constants";
import Navbar from "./Navbar";
import Loader from "./Loader";

// Wraps every private page.
//  - not logged in            -> redirect to /login
//  - logged in, wrong role    -> redirect to that user's own dashboard
//  - otherwise                -> render the page inside the common layout (navbar + container)
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader fullScreen label="Checking your session..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homePathFor(user.role)} replace />;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
