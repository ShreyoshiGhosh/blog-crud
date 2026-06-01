import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password.length < 10) {
      setError("Password must be at least 10 characters.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", form);
      const meRes = await api.get("/auth/me");

      if (meRes.data.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(err?.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4 bg-slate-950 text-slate-100">
      <div className="w-full max-w-md rounded-3xl bg-white/8 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/40 p-8">
        <div className="mb-8">
          <p className="text-sm font-semibold text-cyan-300 uppercase tracking-wider">
            Create account
          </p>
          <h1 className="text-3xl font-bold text-white mt-2">
            Sign up in seconds
          </h1>
          <p className="text-slate-400 mt-2">
            Your account will be created and logged in automatically.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-200">Name</label>
            <input
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 outline-none text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400"
              placeholder="Test User"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-slate-200">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 outline-none text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400"
              placeholder="test@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-slate-200">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              minLength={10}
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 outline-none text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400"
              placeholder="Minimum 10 characters"
              required
            />
            <p className="text-xs text-slate-400 mt-1">
              Minimum 10 characters.
            </p>
          </div>

          {error ? (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 text-sm">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-cyan-400 text-slate-950 py-3 font-semibold hover:bg-cyan-300 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-sm text-slate-400 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-cyan-300 font-semibold">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}