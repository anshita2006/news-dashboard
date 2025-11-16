import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import banner from "../assets/banner.jpg"; 
import "./Home.css";

const Home = () => {
  const [articles, setArticles] = useState([]);

  useEffect(() => {
    const fetchNews = async () => {
      
      try {
        const resDb = await fetch("http://localhost:5000/articles/latest?limit=24");
        if (resDb.ok) {
          const dataDb = await resDb.json();
          if (Array.isArray(dataDb.articles) && dataDb.articles.length > 0) {
            setArticles(dataDb.articles);
            return;
          }
        }
      } catch (e) {
        
      }

      
      try {
        const response = await fetch(
          `https://newsapi.org/v2/top-headlines?country=in&apiKey=94cb86cdc04c44828956c8bae5c90eeb`
        );
        const data = await response.json();
        setArticles(data.articles || []);
      } catch (error) {
        console.error("Error fetching news:", error);
      }
    };

    fetchNews();
  }, []);

  return (
    <div className="home-container">
      
      <img
        src={banner}
        alt="News Banner"
        className="page-banner"
        loading="lazy"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = "https://via.placeholder.com/1200x300?text=News+Banner";
        }}
      />

      <h1 className="page-title">📰 Top Headlines</h1>

      <div className="news-grid">
        {articles.length > 0 ? (
          articles.map((article, index) => (
            <div className="news-card" key={index}>
              <img
                src={
                  article.urlToImage || article.imageUrl ||
                  "https://via.placeholder.com/640x360?text=No+Image"
                }
                alt={article.title}
                className="news-img"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "https://via.placeholder.com/640x360?text=No+Image";
                }}
              />
              <div className="news-content">
                <h3>{article.title}</h3>
                <p>{article.description || "No description available."}</p>
                {article._id ? (
                  <Link to={`/article/${article._id}`} className="read-more">Read More →</Link>
                ) : (
                  <a href={article.url} target="_blank" rel="noopener noreferrer" className="read-more">Read More →</a>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="loading-text">Loading news...</p>
        )}
      </div>
    </div>
  );
};

export default Home;
