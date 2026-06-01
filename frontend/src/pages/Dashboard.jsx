import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

const emptyForm = {
  title: "",
  summary: "",
  content: "",
  cover_image_url: "",
  read_time_minutes: 3,
  status: "draft",
  category: "",
  featured: false,
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [loadingUser, setLoadingUser] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingPostId, setEditingPostId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      try {
        const meRes = await api.get("/auth/me");
        const postsRes = await api.get("/posts");

        if (!mounted) return;

        if (meRes.data.role === "admin") {
          navigate("/admin", { replace: true });
          return;
        }

        setUser(meRes.data);
        setPosts(postsRes.data);
      } catch {
        if (mounted) setError("Session expired or not authenticated");
      } finally {
        if (mounted) {
          setLoadingUser(false);
          setLoadingPosts(false);
        }
      }
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  function handleChange(e) {
    const { name, type, checked, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function canManagePost(post) {
    if (!user) return false;
    return user.role === "admin" || String(post.author_id) === String(user.id);
  }

  function startEdit(post) {
    setEditingPostId(post.id);
    setForm({
      title: post.title || "",
      summary: post.summary || "",
      content: post.content || "",
      cover_image_url: post.cover_image_url || "",
      read_time_minutes: post.read_time_minutes || 3,
      status: post.status || "draft",
      category: post.category || "",
      featured: post.featured || false,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingPostId(null);
    setActionError("");
  }

  async function refreshPosts() {
    const res = await api.get("/posts");
    setPosts(res.data);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setActionError("");

    const payload = {
      ...form,
      read_time_minutes: Number(form.read_time_minutes) || 3,
    };

    try {
      if (editingPostId) {
        await api.put(`/posts/${editingPostId}`, payload);
      } else {
        await api.post("/posts", payload);
      }

      await refreshPosts();
      resetForm();
    } catch (err) {
      setActionError(err?.response?.data?.detail || "Failed to save post");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(postId) {
    const confirmed = window.confirm("Delete this post?");
    if (!confirmed) return;

    setActionError("");

    try {
      await api.delete(`/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      if (editingPostId === postId) resetForm();
    } catch (err) {
      setActionError(err?.response?.data?.detail || "Failed to delete post");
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

  if (loadingUser || !user) {
    return (
      <div className="min-h-screen grid place-items-center bg-slate-950 text-slate-300">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.16),_transparent_34%),radial-gradient(circle_at_80%_20%,_rgba(168,85,247,0.12),_transparent_28%),linear-gradient(180deg,_#020617_0%,_#0f172a_100%)] text-slate-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-cyan-300 uppercase tracking-[0.2em]">
              Dashboard
            </p>
            <h1 className="text-4xl font-bold text-white mt-2">
              Welcome, {user.name}
            </h1>
            <p className="text-slate-400 mt-2">
              Manage your blog posts from one place.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-xl bg-white text-slate-950 px-5 py-3 font-semibold hover:bg-slate-200"
          >
            Logout
          </button>
        </div>

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
          <div className="rounded-3xl bg-white/8 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/30 p-6">
            <h2 className="text-2xl font-bold mb-4 text-white">
              {editingPostId ? "Edit Post" : "Create Post"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-200">Title</label>
                <input
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400"
                  placeholder="Post title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-200">Summary</label>
                <textarea
                  name="summary"
                  value={form.summary}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400 min-h-24"
                  placeholder="Short summary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-200">Content</label>
                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400 min-h-40"
                  placeholder="Write your post content here..."
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-200">
                    Cover Image URL
                  </label>
                  <input
                    name="cover_image_url"
                    type="text"
                    value={form.cover_image_url}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-200">
                    Category
                  </label>
                  <input
                    name="category"
                    type="text"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400"
                    placeholder="General"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-200">
                    Read Time
                  </label>
                  <input
                    name="read_time_minutes"
                    type="number"
                    min="1"
                    value={form.read_time_minutes}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-200">
                    Status
                  </label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none text-white focus:ring-2 focus:ring-cyan-400"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-200">
                    <input
                      name="featured"
                      type="checkbox"
                      checked={form.featured}
                      onChange={handleChange}
                      className="h-4 w-4 accent-cyan-400"
                    />
                    Featured
                  </label>
                </div>
              </div>

              {actionError ? (
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 text-sm">
                  {actionError}
                </div>
              ) : null}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-cyan-400 text-slate-950 px-5 py-3 font-semibold hover:bg-cyan-300 disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingPostId
                    ? "Update Post"
                    : "Create Post"}
                </button>

                {editingPostId ? (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-white/10 px-5 py-3 font-semibold text-white hover:bg-white/5"
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl bg-white/8 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/30 p-6">
              <h2 className="text-2xl font-bold mb-3 text-white">Account</h2>
              <div className="space-y-2 text-slate-300">
                <p>
                  <span className="font-semibold text-white">Email:</span> {user.email}
                </p>
                <p>
                  <span className="font-semibold text-white">Role:</span> {user.role}
                </p>
                <p>
                  <span className="font-semibold text-white">Verified:</span>{" "}
                  {String(user.is_email_verified)}
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-white/8 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/30 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-white">Your Posts</h2>
                <button
                  onClick={refreshPosts}
                  className="text-sm font-semibold text-cyan-300 hover:text-cyan-200"
                >
                  Refresh
                </button>
              </div>

              {loadingPosts ? (
                <p className="text-slate-400">Loading posts...</p>
              ) : posts.length === 0 ? (
                <p className="text-slate-500">No posts found yet.</p>
              ) : (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 hover:border-cyan-400/20 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-lg font-bold text-white">
                              {post.title}
                            </h3>
                            <span
                              className={`text-xs px-2 py-1 rounded-full font-semibold border ${
                                post.status === "published"
                                  ? "bg-emerald-400/10 text-emerald-300 border-emerald-400/20"
                                  : "bg-amber-400/10 text-amber-300 border-amber-400/20"
                              }`}
                            >
                              {post.status}
                            </span>
                            {post.featured ? (
                              <span className="text-xs px-2 py-1 rounded-full font-semibold bg-cyan-400/10 text-cyan-300 border border-cyan-400/20">
                                featured
                              </span>
                            ) : null}
                          </div>

                          <p className="text-slate-400 mt-2">
                            {post.summary || post.content}
                          </p>

                          <div className="mt-3 text-xs text-slate-500 flex flex-wrap gap-3">
                            <span>{post.category || "Uncategorized"}</span>
                            <span>{post.read_time_minutes} min read</span>
                            <span>{post.slug}</span>
                          </div>
                        </div>

                        {canManagePost(post) ? (
                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => startEdit(post)}
                              className="rounded-xl border border-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/5"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(post.id)}
                              className="rounded-xl bg-red-500 text-white px-3 py-2 text-sm font-semibold hover:bg-red-400"
                            >
                              Delete
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}