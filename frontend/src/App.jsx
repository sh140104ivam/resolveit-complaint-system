import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { homePathFor } from "./utils/constants";
import ProtectedRoute from "./components/ProtectedRoute";
import Loader from "./components/Loader";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ComplaintDetail from "./pages/ComplaintDetail";
import NotFound from "./pages/NotFound";

// Login/Signup are for guests only: logged-in users are sent to their dashboard
function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader fullScreen label="Loading..." />;
  if (user) return <Navigate to={homePathFor(user.role)} replace />;
  return children;
}

// "/" sends everyone to the right place
function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <Loader fullScreen label="Loading..." />;
  return <Navigate to={user ? homePathFor(user.role) : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
      <Route path="/signup" element={<PublicOnlyRoute><Signup /></PublicOnlyRoute>} />

      <Route path="/dashboard" element={<ProtectedRoute roles={["user"]}><UserDashboard /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/complaints/:id" element={<ProtectedRoute><ComplaintDetail /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
