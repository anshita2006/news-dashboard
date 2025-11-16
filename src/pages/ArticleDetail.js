import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

const ArticleDetail = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setError("");
      try {
        const res = await fetch(`${API_BASE}/articles/${id}`);
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          const text = await res.text();
          throw new Error("Server did not return JSON.\n" + text.slice(0, 120));
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to load article");
        setArticle(data.article);
      } catch (e) {
        setError(e.message);
      }
    };
    load();
  }, [id]);

  if (error) {
    return (
      <div className="auth-card">
        <h2 className="auth-title">Article</h2>
        <p style={{ color: "crimson" }}>{error}</p>
      </div>
    );
  }

  if (!article) return <p>Loading...</p>;

  return (
    <article className="auth-card" style={{ maxWidth: 860 }}>
      <h1 className="auth-title" style={{ marginBottom: 8 }}>{article.title}</h1>
      <p className="auth-subtitle" style={{ marginBottom: 16 }}>
        {article.author ? `${article.author} · ` : ""}{new Date(article.publishedAt || article.createdAt).toLocaleString()}
      </p>
      {article.imageUrl && (
        <img src={article.imageUrl} alt={article.title} style={{ width: "100%", borderRadius: 12, marginBottom: 16 }} />
      )}
      {article.description && <p style={{ fontSize: 16, color: "#374151" }}>{article.description}</p>}
      {article.content && <p style={{ marginTop: 12, fontSize: 16, whiteSpace: 'pre-wrap' }}>{article.content}</p>}
      {article.url && (
        <p style={{ marginTop: 20 }}>
          Source: <a href={article.url} target="_blank" rel="noopener noreferrer">{article.url}</a>
        </p>
      )}
    </article>
  );
};

export default ArticleDetail;


