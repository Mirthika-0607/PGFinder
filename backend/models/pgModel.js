import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  user: String,
  rating: Number,
  comment: String
});

const pgSchema = new mongoose.Schema({
  name: String,
  phoneNumber: String,
  rent: Number,
  location: String,
  sharingType: String,
  roomType: String,
  genderType: {
  type: String,
  enum: ["Male", "Female", "Unisex"],
  required: true
  },
  amenities: [String],
  images: [String],

  reviews: [reviewSchema], // ✅ now works

  averageRating: {
    type: Number,
    default: 0
  }
}, { timestamps: true });


export default mongoose.model("PG", pgSchema);