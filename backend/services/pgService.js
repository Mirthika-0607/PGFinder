import PG from "../models/pgModel.js";


// ➕ Add PG (Admin only)
export const createPG = async (data) => {
  if (!data.name || !data.phoneNumber || !data.rent || !data.location || !data.sharingType || !data.roomType) {
  throw new Error("All required fields must be provided");
}

  const pg = new PG(data);
  return await pg.save();
};


// 📄 Get all PGs
export const getAllPGs = async () => {
  return await PG.find().sort({ createdAt: -1 }); // latest first
};


// ⭐ Add Review (User)
export const addReview = async (pgId, reviewData) => {
  const pg = await PG.findById(pgId);

  if (!pg) throw new Error("PG not found");

  if (!pg.reviews) {
    pg.reviews = [];
  }

  // ✅ Validate rating
  if (reviewData.rating < 1 || reviewData.rating > 5) {
    throw new Error("Rating must be between 1 and 5");
  }

  pg.reviews.push(reviewData);

  // ✅ Safe calculation
  const total = pg.reviews.reduce((acc, item) => acc + item.rating, 0);
  pg.averageRating = pg.reviews.length > 0 ? total / pg.reviews.length : 0;

  return await pg.save();
};


// ❌ Delete PG
export const deletePG = async (id) => {
  const pg = await PG.findByIdAndDelete(id);

  if (!pg) {
    throw new Error("PG not found");
  }

  return pg;
};