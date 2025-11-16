import React, { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  description: "",
  content: "",
  imageUrl: "",
  url: "",
  author: "",
  category: "general",
  publishedAt: "",
};

const API_BASE = process.env.REACT_APP_API_URL || `${window.location.protocol}//${window.location.hostname}:5000`;

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    
    const text = await res.text();
    throw new Error("Server did not return JSON. Is the backend running on " + API_BASE + "?\n" + text.slice(0, 120));
  }
  const data = await res.json();
  if (!res.ok) {
    const msg = data?.error || data?.errors?.[0]?.message || "Request failed";
    throw new Error(msg);
  }
  return data;
}

const Admin = () => {
  const [form, setForm] = useState(emptyForm);
  const [articles, setArticles] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchJson(`${API_BASE}/articles`);
      setArticles(Array.isArray(data.articles) ? data.articles : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const method = editingId ? "PUT" : "POST";
      await fetchJson(editingId ? `${API_BASE}/articles/${editingId}` : `${API_BASE}/articles`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : undefined,
        }),
      });
      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const edit = (a) => {
    setEditingId(a._id || a.id);
    setForm({
      title: a.title || "",
      description: a.description || "",
      content: a.content || "",
      imageUrl: a.imageUrl || "",
      url: a.url || "",
      author: a.author || "",
      category: a.category || "general",
      publishedAt: a.publishedAt ? a.publishedAt.substring(0, 10) : "",
    });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this article?")) return;
    try {
      await fetchJson(`${API_BASE}/articles/${id}`, { method: "DELETE" });
      await load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Admin: Manage Articles</h2>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <form onSubmit={onSubmit} className="form-grid" style={{ maxWidth: 840 }}>
        <div className="form-group">
          <label className="form-label">Title</label>
          <input className="form-input" name="title" value={form.title} onChange={handleChange} required placeholder="Headline" />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <input className="form-input" name="description" value={form.description} onChange={handleChange} placeholder="Short summary" />
        </div>
        <div className="form-group">
          <label className="form-label">Content</label>
          <textarea className="form-input" name="content" value={form.content} onChange={handleChange} placeholder="Full content" rows={4} />
        </div>
        <div className="form-group">
          <label className="form-label">Image URL</label>
          <input className="form-input" name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." />
        </div>
        <div className="form-group">
          <label className="form-label">Source URL</label>
          <input className="form-input" name="url" value={form.url} onChange={handleChange} placeholder="https://..." />
        </div>
        <div className="form-group">
          <label className="form-label">Author</label>
          <input className="form-input" name="author" value={form.author} onChange={handleChange} placeholder="Author name" />
        </div>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-input" name="category" value={form.category} onChange={handleChange}>
            <option value="general">General</option>
            <option value="business">Business</option>
            <option value="sports">Sports</option>
            <option value="tech">Tech</option>
            <option value="entertainment">Entertainment</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Published Date</label>
          <input className="form-input" type="date" name="publishedAt" value={form.publishedAt} onChange={handleChange} />
        </div>
        <button className="btn-primary" type="submit">{editingId ? "Update Article" : "Create Article"}</button>
      </form>

      <h3 style={{ marginTop: 24 }}>Existing Articles</h3>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {articles.map((a) => (
            <div key={a._id} className="news-card" style={{ background: '#fff' }}>
              {a.imageUrl && (
                <img
                  src={a.imageUrl}
                  alt={a.title}
                  className="news-img"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://via.placeholder.com/640x360?text=No+Image";
                  }}
                />
              )}
              <div className="news-content">
                <h4 style={{ margin: '0 0 6px 0' }}>{a.title}</h4>
                <p style={{ margin: '0 0 8px 0', color: '#4b5563' }}>{a.description}</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn-primary" onClick={() => edit(a)} style={{ height: 36 }}>Edit</button>
                  <button onClick={() => remove(a._id)} style={{ height: 36, borderRadius: 8 }}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Admin;


