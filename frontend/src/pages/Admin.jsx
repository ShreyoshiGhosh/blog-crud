import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

export default function Admin() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadAdmin() {
      try {
        const meRes = await api.get("/auth/me");
        if (meRes.data.role !== "admin") {
          navigate("/dashboard", { replace: true });
          return;
        }

        const usersRes = await api.get("/admin/users");
        const postsRes = await api.get("/admin/posts");

        if (!mounted) return;

        setUser(meRes.data);
        setUsers(usersRes.data);
        setPosts(postsRes.data);
      } catch {
        if (mounted) setError("Admin session expired or not authorized");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadAdmin();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  async function refreshAll() {
    setActionError("");
    try {
      const usersRes = await api.get("/admin/users");
      const postsRes = await api.get("/admin/posts");
      setUsers(usersRes.data);
      setPosts(postsRes.data);
    } catch (err) {
      setActionError(err?.response?.data?.detail || "Failed to refresh");
    }
  }

  async function deletePost(postId) {
    const confirmed = window.confirm("Delete this post as admin?");
    if (!confirmed) return;

    setActionError("");

    try {
      await api.delete(`/admin/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      setActionError(err?.response?.data?.detail || "Failed to delete post");
    }
  }

  async function setStatus(postId, statusValue) {
    setActionError("");

    try {
      await api.patch(`/admin/posts/${postId}/status`, {
        status_value: statusValue,
      });

      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, status: statusValue } : p
        )
      );
    } catch (err) {
      setActionError(err?.response?.data?.detail || "Failed to update status");
    }
  }

  async function handleLogout() {
    try {
      await api.post("/auth/logout");
    } finally {
      navigate("/login", { replace: true });
    }
  }

  if (error) {
    return (
      <div className="min-h-screen grid place-items-center px-4 bg-slate-950 text-slate-100">
        <div className="rounded-3xl bg-white/8 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/40 p-8">
          <p className="text-red-300 font-semibold">{error}</p>
          <button
            onClick={() => navigate("/login", { replace: true })}
            className="mt-4 rounded-xl bg-white text-slate-950 px-4 py-2 font-semibold"
          >
            Go to login
          </button>
        </div>
      </div>
    );
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-slate-300">
        Loading admin dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_35%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] text-slate-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-cyan-300 uppercase tracking-[0.2em]">
              Admin Dashboard
            </p>
            <h1 className="text-4xl font-bold text-white mt-2">
              Welcome, {user.name}
            </h1>
            <p className="text-slate-400 mt-2">
              Manage users and all blog posts.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-xl bg-white text-slate-950 px-5 py-3 font-semibold hover:bg-slate-200"
          >
            Logout
          </button>
        </div>

        {actionError ? (
          <div className="mb-6 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 text-sm">
            {actionError}
          </div>
        ) : null}

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white/8 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/30 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">All Users</h2>
              <button
                onClick={refreshAll}
                className="text-sm font-semibold text-cyan-300 hover:text-cyan-200"
              >
                Refresh
              </button>
            </div>

            <div className="space-y-3">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-white">{u.name}</p>
                      <p className="text-sm text-slate-400">{u.email}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs px-2 py-1 rounded-full bg-cyan-400/15 text-cyan-200 font-semibold border border-cyan-400/20">
                        {u.role}
                      </span>
                      <p className="text-xs text-slate-500 mt-2">
                        Verified: {String(u.is_email_verified)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white/8 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/30 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">All Posts</h2>
              <button
                onClick={refreshAll}
                className="text-sm font-semibold text-cyan-300 hover:text-cyan-200"
              >
                Refresh
              </button>
            </div>

            <div className="space-y-3">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-white">{post.title}</p>
                      <p className="text-sm text-slate-400 mt-1">
                        {post.summary || post.content}
                      </p>
                      <div className="mt-3 text-xs text-slate-500 flex flex-wrap gap-3">
                        <span>{post.status}</span>
                        <span>{post.category || "Uncategorized"}</span>
                        <span>{post.slug}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        onClick={() =>
                          setStatus(
                            post.id,
                            post.status === "published" ? "draft" : "published"
                          )
                        }
                        className="rounded-xl border border-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/5"
                      >
                        Toggle Status
                      </button>
                      <button
                        onClick={() => deletePost(post.id)}
                        className="rounded-xl bg-red-500 text-white px-3 py-2 text-sm font-semibold hover:bg-red-400"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}