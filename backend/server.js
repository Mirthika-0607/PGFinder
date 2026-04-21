import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import pgRoutes from "./routes/pgRoutes.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();
const app = express();

// middleware
app.use(cors());
app.use(express.json());

// ✅ ADD THIS HERE 👇
app.use("/uploads", express.static("uploads"));

// connect DB
connectDB();

// routes
app.use("/api/auth", authRoutes);
app.use("/api/pg", pgRoutes);

// server start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});