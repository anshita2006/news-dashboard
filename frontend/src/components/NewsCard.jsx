import React from "react";
import "./NewsCard.css";

const NewsCard = ({ article }) => (
  <div className="news-card">
    {article.urlToImage && (
      <img src={article.urlToImage} alt={article.title} className="news-img" />
    )}
    <div className="news-info">
      <h3>{article.title}</h3>
      <p>{article.description}</p>
      <a href={article.url} target="_blank" rel="noopener noreferrer">
        Read more →
      </a>
    </div>
  </div>
);

export default NewsCard;
