import mongoose from "mongoose";

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    content: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    url: { type: String, trim: true },
    author: { type: String, trim: true },
    category: {
      type: String,
      enum: ["general", "business", "sports", "tech", "entertainment"],
      default: "general",
      index: true,
      lowercase: true,
      trim: true,
    },
    publishedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true, collection: "articles" }
);

const Article = mongoose.model("Article", articleSchema);

export default Article;


