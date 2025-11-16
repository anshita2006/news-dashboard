import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const Entertainment = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const resDb = await fetch("http://localhost:5000/articles?category=entertainment");
        if (resDb.ok) {
          const dataDb = await resDb.json();
          if (Array.isArray(dataDb.articles) && dataDb.articles.length > 0) {
            setArticles(dataDb.articles);
            setLoading(false);
            return;
          }
        }
      } catch (e) {}

      try {
        const res = await fetch("https://newsapi.org/v2/top-headlines?country=in&category=entertainment&apiKey=94cb86cdc04c44828956c8bae5c90eeb");
        const data = await res.json();
        setArticles(data.articles || []);
      } catch (e) {
        console.error("Error fetching entertainment news:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="news-container">
      <h2>Entertainment News</h2>
      {loading ? (
        <p>Loading news...</p>
      ) : (
        <div className="news-grid">
          {articles.map((article, index) => (
            <div key={article._id || index} className="news-card">
              {(article.urlToImage || article.imageUrl) && (
                <img
                  className="news-img"
                  src={article.urlToImage || article.imageUrl}
                  alt={article.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://via.placeholder.com/640x360?text=No+Image";
                  }}
                />
              )}
              <h3>{article.title}</h3>
              <p>{article.description}</p>
              {article._id ? (
                <Link to={`/article/${article._id}`}>Read more →</Link>
              ) : (
                <a href={article.url} target="_blank" rel="noopener noreferrer">Read more →</a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Entertainment;
