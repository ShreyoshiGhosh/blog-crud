import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      try {
        const res = await api.get("/auth/me");
        if (mounted) setUser(res.data);
      } catch (err) {
        if (mounted) setError("Session expired or not authenticated");
      }
    }

    loadUser();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleLogout() {
    try {
      await api.post("/auth/logout");
      navigate("/login");
    } catch {
      navigate("/login");
    }
  }

  if (error) {
    return (
      <div className="min-h-screen grid place-items-center px-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
          <p className="text-red-600 font-semibold">{error}</p>
          <button
            onClick={() => navigate("/login")}
            className="mt-4 rounded-xl bg-slate-900 text-white px-4 py-2"
          >
            Go to login
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen grid place-items-center text-slate-600">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-wider">
              Dashboard
            </p>
            <h1 className="text-4xl font-bold text-slate-900 mt-2">
              Welcome, {user.name}
            </h1>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-xl bg-slate-900 text-white px-5 py-3 font-semibold hover:bg-slate-800"
          >
            Logout
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">Your Profile</h2>
            <div className="space-y-2 text-slate-700">
              <p><span className="font-semibold">ID:</span> {user.id}</p>
              <p><span className="font-semibold">Email:</span> {user.email}</p>
              <p><span className="font-semibold">Role:</span> {user.role}</p>
              <p><span className="font-semibold">Active:</span> {String(user.is_active)}</p>
              <p><span className="font-semibold">Verified:</span> {String(user.is_email_verified)}</p>
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">Next Step</h2>
            <p className="text-white/90 leading-7">
              This dashboard is protected by your cookie-based JWT auth. Next we
              will add the blog CRUD module here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}