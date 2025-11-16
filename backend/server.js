import express from "express";
import axios from "axios";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import { body, validationResult } from "express-validator";
import User from "./models/User.js";
import Article from "./models/Article.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());


const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/news_dashboard";
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
  });

const API_KEY = "94cb86cdc04c44828956c8bae5c90eeb";

app.get("/news", async (req, res) => {
  try {
    const country = req.query.country || "in";
    const response = await axios.get(
      `https://newsapi.org/v2/top-headlines?country=${country}&apiKey=${API_KEY}`
    );
    res.json(response.data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch news" });
  }
});


app.get("/articles", async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category: { $regex: `^${category}$`, $options: "i" } } : {};
    const articles = await Article.find(filter).sort({ publishedAt: -1, createdAt: -1 });
    return res.json({ articles });
  } catch (err) {
    console.error("List articles error:", err);
    return res.status(500).json({ error: "Failed to list articles" });
  }
});

app.get("/articles/latest", async (req, res) => {
  try {
    const limit = Number(req.query.limit || 20);
    const articles = await Article.find({}).sort({ publishedAt: -1, createdAt: -1 }).limit(limit);
    return res.json({ articles });
  } catch (err) {
    console.error("Latest articles error:", err);
    return res.status(500).json({ error: "Failed to load latest articles" });
  }
});

app.get("/articles/:id", async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ error: "Article not found" });
    return res.json({ article });
  } catch (err) {
    console.error("Get article error:", err);
    return res.status(500).json({ error: "Failed to get article" });
  }
});

app.post(
  "/articles",
  [
    body("title").trim().isLength({ min: 3 }).withMessage("Title must be at least 3 characters"),
    body("category").optional().isIn(["general", "business", "sports", "tech", "entertainment"]).withMessage("Invalid category"),
    body("imageUrl").optional().isURL().withMessage("imageUrl must be a valid URL"),
    body("url").optional().isURL().withMessage("url must be a valid URL"),
    body("publishedAt").optional().isISO8601().toDate(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map((e) => ({ field: e.path, message: e.msg })) });
    }

    try {
      const body = { ...req.body };
      if (body.category) body.category = String(body.category).toLowerCase();
      const article = await Article.create(body);
      return res.status(201).json({ message: "Article created", article });
    } catch (err) {
      console.error("Create article error:", err);
      return res.status(500).json({ error: "Failed to create article" });
    }
  }
);

app.put(
  "/articles/:id",
  [
    body("title").optional().trim().isLength({ min: 3 }).withMessage("Title must be at least 3 characters"),
    body("category").optional().isIn(["general", "business", "sports", "tech", "entertainment"]).withMessage("Invalid category"),
    body("imageUrl").optional().isURL().withMessage("imageUrl must be a valid URL"),
    body("url").optional().isURL().withMessage("url must be a valid URL"),
    body("publishedAt").optional().isISO8601().toDate(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map((e) => ({ field: e.path, message: e.msg })) });
    }

    try {
      const body = { ...req.body };
      if (body.category) body.category = String(body.category).toLowerCase();
      const article = await Article.findByIdAndUpdate(req.params.id, body, { new: true });
      if (!article) return res.status(404).json({ error: "Article not found" });
      return res.json({ message: "Article updated", article });
    } catch (err) {
      console.error("Update article error:", err);
      return res.status(500).json({ error: "Failed to update article" });
    }
  }
);

app.delete("/articles/:id", async (req, res) => {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) return res.status(404).json({ error: "Article not found" });
    return res.json({ message: "Article deleted" });
  } catch (err) {
    console.error("Delete article error:", err);
    return res.status(500).json({ error: "Failed to delete article" });
  }
});


app.get("/users", async (req, res) => {
  try {
    const users = await User.find({}, { passwordHash: 0 }).sort({ createdAt: -1 });
    return res.json({ users });
  } catch (err) {
    console.error("List users error:", err);
    return res.status(500).json({ error: "Failed to list users" });
  }
});

app.get("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id, { passwordHash: 0 });
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json({ user });
  } catch (err) {
    console.error("Get user error:", err);
    return res.status(500).json({ error: "Failed to get user" });
  }
});

app.put(
  "/users/:id",
  [
    body("username").optional().trim().isLength({ min: 3 }).withMessage("Username must be at least 3 characters"),
    body("email").optional().isEmail().withMessage("Please provide a valid email").normalizeEmail(),
    body("password").optional().isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map((e) => ({ field: e.path, message: e.msg })) });
    }

    try {
      const updates = {};
      const { username, email, password } = req.body;
      if (username) {
        const taken = await User.findOne({ username, _id: { $ne: req.params.id } });
        if (taken) return res.status(409).json({ error: "Username already exists" });
        updates.username = username;
      }
      if (email) updates.email = email;
      if (password) updates.passwordHash = await bcrypt.hash(password, 10);

      const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, projection: { passwordHash: 0 } });
      if (!user) return res.status(404).json({ error: "User not found" });
      return res.json({ message: "User updated", user });
    } catch (err) {
      console.error("Update user error:", err);
      return res.status(500).json({ error: "Failed to update user" });
    }
  }
);

app.delete("/users/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json({ message: "User deleted" });
  } catch (err) {
    console.error("Delete user error:", err);
    return res.status(500).json({ error: "Failed to delete user" });
  }
});


app.post(
  "/auth/signup",
  [
    body("username").trim().isLength({ min: 3 }).withMessage("Username must be at least 3 characters"),
    body("email").isEmail().withMessage("Please provide a valid email").normalizeEmail(),
    body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { username, email, password } = req.body;

    try {
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(409).json({ error: "Username already exists" });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = new User({ username, email, passwordHash });
      await user.save();

      return res.status(201).json({
        message: "User registered successfully",
        user: { id: user._id, username: user.username, email: user.email },
      });
    } catch (err) {
      console.error("Signup error:", err);
      return res.status(500).json({ error: "Failed to register user" });
    }
  }
);

app.post(
  "/auth/login",
  [
    body("username").trim().notEmpty().withMessage("Username is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { username, password } = req.body;

    try {
      const user = await User.findOne({ username });
      if (!user) {
        return res.status(400).json({ error: "Invalid username or password" });
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return res.status(400).json({ error: "Invalid username or password" });
      }

      return res.status(200).json({
        message: "Login successful",
        user: { id: user._id, username: user.username, email: user.email },
      });
    } catch (err) {
      console.error("Login error:", err);
      return res.status(500).json({ error: "Failed to login" });
    }
  }
);

app.listen(5000, () => console.log("✅ Server running on port 5000"));
