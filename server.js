require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const pageRoutes = require("./routes/pageRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Serve giao dien web tai http://localhost:3000
app.use(express.static(path.join(__dirname, "public")));

// Health / info API
app.get("/info", (_req, res) => {
  res.json({
    service: "Facebook Page API",
    version: "1.0.0",
    mode: process.env.USE_FACEBOOK_API === "true" ? "Facebook Graph API" : "In-Memory DB",
  });
});

// API Routes
app.use("/api", pageRoutes);

// 404
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route khong ton tai" });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, error: "Loi server noi bo" });
});

app.listen(PORT, () => {
  console.log(`\nServer: http://localhost:${PORT}`);
  console.log(`Giao dien: http://localhost:${PORT}`);
  console.log(`Mode: ${process.env.USE_FACEBOOK_API === "true" ? "Facebook Graph API" : "In-Memory DB"}\n`);
});