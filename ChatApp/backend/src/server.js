import dotenv from "dotenv";
import express from "express";
import connectDB from "./database/database.js";

dotenv.config();

const app = express();

// Health check PHẢI đăng ký trước connectDB
// để healthcheck pass ngay cả khi DB đang connect
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Listen trước, connect DB sau
app.listen(process.env.BACKEND_PORT || 5000, () => {
  console.log(`Server running on port ${process.env.BACKEND_PORT || 5000}`);
});

// Connect DB độc lập — không block server startup
connectDB();