import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { homePathFor } from "../utils/constants";
import { getErrorMessage, isValidEmail } from "../utils/helpers";

const DEMO = {
  user: { email: "user@resolveit.com", password: "User@123" },
  admin: { email: "admin@resolveit.com", password: "Admin@123" },
};

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.email.trim()) found.email = "Email is required";
    else if (!isValidEmail(form.email.trim())) found.email = "Enter a valid email address";
    if (!form.password) found.password = "Password is required";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const user = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${user.name}!`);
      // Go back to the page the user originally wanted, otherwise to their dashboard
      const from = location.state?.from?.pathname;
      navigate(from && from !== "/login" ? from : homePathFor(user.role), { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-slate-100 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <ShieldCheck className="mx-auto h-12 w-12 text-indigo-600" />
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Resolve<span className="text-indigo-600">IT</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">Submit, track and resolve complaints transparently</p>
        </div>

        <div className="card p-6 sm:p-8">
          <h2 className="mb-6 text-xl font-semibold text-slate-900">Sign in to your account</h2>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="email" className="label">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={`input ${errors.email ? "input-error" : ""}`}
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                placeholder="Your password"
                className={`input ${errors.password ? "input-error" : ""}`}
              />
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign in
            </button>
          </form>

          <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Demo accounts</p>
            <div className="flex gap-2">
              <button type="button" className="btn btn-secondary flex-1 !py-1.5 !text-xs" onClick={() => setForm(DEMO.user)}>
                Fill user login
              </button>
              <button type="button" className="btn btn-secondary flex-1 !py-1.5 !text-xs" onClick={() => setForm(DEMO.admin)}>
                Fill admin login
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500">
            New here?{" "}
            <Link to="/signup" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
