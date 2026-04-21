import express from "express";
import {
  getPGs,
  getPGDetails,
  createPG,
  addReview
} from "../controllers/pgController.js";

import { protect, isAdmin } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// 🌐 Public
router.get("/", getPGs);

// 🌐 Make this PUBLIC (better UX)
router.get("/:id", getPGDetails);

// 🔐 Admin only
router.post("/", protect, isAdmin, upload, createPG);

// 🔐 User review (FIXED ROUTE ✅)
router.post("/:id/review", addReview);

export default router;