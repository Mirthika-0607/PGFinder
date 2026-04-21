import * as pgService from "../services/pgService.js";
import PG from "../models/pgModel.js";

// 📄 Public → list
export const getPGs = async (req, res) => {
  const data = await pgService.getAllPGs();
  res.json(data);
};


// 🔐 Protected → details
export const getPGDetails = async (req, res) => {
  try {
    const pg = await PG.findById(req.params.id);

    if (!pg) {
      return res.status(404).json({ message: "PG not found" });
    }

    res.json(pg);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
export const createPG = async (req, res) => {
  try {
    const {
      name,
      phoneNumber,
      rent,
      location,
      sharingType,
      genderType,
      roomType,
      amenities
    } = req.body;

    // ✅ Basic validation
    if (!name || !phoneNumber || !rent || !location || !sharingType || !roomType || !genderType) {
      return res.status(400).json({ message: "All required fields must be filled" });
    }

    // ✅ Handle images safely
    const images = req.files && req.files.length > 0
      ? req.files.map(file => `/uploads/${file.filename}`)
      : [];

    const data = {
      name,
      phoneNumber,
      rent: Number(rent),
      location,
      sharingType,
      roomType,
      genderType,
      amenities: amenities ? amenities.split(",") : [], // ✅ FIXED
      images
    };

    const pg = await pgService.createPG(data);

    res.status(201).json({
      message: "PG created successfully",
      pg
    });

  } catch (error) {
    console.log("CREATE PG ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};


// ⭐ User review
export const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    console.log("ADD REVIEW API HIT");
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    if (!rating || !comment) {
      return res.status(400).json({ message: "All fields required" });
    }

    const pg = await PG.findById(req.params.id);

    if (!pg) {
      return res.status(404).json({ message: "PG not found" });
    }
    if (!data.genderType) {
    throw new Error("Gender type is required");
    }

    // ensure reviews exists
    if (!pg.reviews) {
      pg.reviews = [];
    }

    const review = {
      user: req.user?.email || "anonymous",
      rating: Number(rating),
      comment
    };

    pg.reviews.push(review);

    pg.averageRating =
      pg.reviews.reduce((acc, r) => acc + r.rating, 0) /
      pg.reviews.length;

    await pg.save();

    res.json({ message: "Review added", pg });

  } catch (error) {
    console.log("REVIEW ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};