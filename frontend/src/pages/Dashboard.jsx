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
      <div className="min-h-screen grid place-items-center px-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
          <p className="text-red-600 font-semibold">{error}</p>
          <button
            onClick={() => navigate("/login", { replace: true })}
            className="mt-4 rounded-xl bg-slate-900 text-white px-4 py-2"
          >
            Go to login
          </button>
        </div>
      </div>
    );
  }

  if (loadingUser || !user) {
    return (
      <div className="min-h-screen grid place-items-center text-slate-600">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-wider">
              Dashboard
            </p>
            <h1 className="text-4xl font-bold text-slate-900 mt-2">
              Welcome, {user.name}
            </h1>
            <p className="text-slate-600 mt-2">
              Manage your blog posts from one place.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-xl bg-slate-900 text-white px-5 py-3 font-semibold hover:bg-slate-800"
          >
            Logout
          </button>
        </div>

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingPostId ? "Edit Post" : "Create Post"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Post title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Summary</label>
                <textarea
                  name="summary"
                  value={form.summary}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 min-h-24"
                  placeholder="Short summary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Content</label>
                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 min-h-40"
                  placeholder="Write your post content here..."
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Cover Image URL
                  </label>
                  <input
                    name="cover_image_url"
                    type="text"
                    value={form.cover_image_url}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Category
                  </label>
                  <input
                    name="category"
                    type="text"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="General"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Read Time
                  </label>
                  <input
                    name="read_time_minutes"
                    type="number"
                    min="1"
                    value={form.read_time_minutes}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Status
                  </label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input
                      name="featured"
                      type="checkbox"
                      checked={form.featured}
                      onChange={handleChange}
                      className="h-4 w-4"
                    />
                    Featured
                  </label>
                </div>
              </div>

              {actionError ? (
                <div className="rounded-xl bg-red-50 text-red-700 px-4 py-3 text-sm">
                  {actionError}
                </div>
              ) : null}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-slate-900 text-white px-5 py-3 font-semibold hover:bg-slate-800 disabled:opacity-60"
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
                    className="rounded-xl border border-slate-300 px-5 py-3 font-semibold hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-3">Account</h2>
              <div className="space-y-2 text-white/90">
                <p>
                  <span className="font-semibold">Email:</span> {user.email}
                </p>
                <p>
                  <span className="font-semibold">Role:</span> {user.role}
                </p>
                <p>
                  <span className="font-semibold">Verified:</span>{" "}
                  {String(user.is_email_verified)}
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-slate-200 shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Your Posts</h2>
                <button
                  onClick={refreshPosts}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Refresh
                </button>
              </div>

              {loadingPosts ? (
                <p className="text-slate-600">Loading posts...</p>
              ) : posts.length === 0 ? (
                <p className="text-slate-500">No posts found yet.</p>
              ) : (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="rounded-2xl border border-slate-200 p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-lg font-bold text-slate-900">
                              {post.title}
                            </h3>
                            <span
                              className={`text-xs px-2 py-1 rounded-full font-semibold ${
                                post.status === "published"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {post.status}
                            </span>
                            {post.featured ? (
                              <span className="text-xs px-2 py-1 rounded-full font-semibold bg-blue-100 text-blue-700">
                                featured
                              </span>
                            ) : null}
                          </div>

                          <p className="text-slate-600 mt-2">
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
                              className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(post.id)}
                              className="rounded-xl bg-red-600 text-white px-3 py-2 text-sm font-semibold hover:bg-red-500"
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