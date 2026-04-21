import mongoose from "mongoose";
import PG from "./models/pgModel.js";

const MONGO_URI = "mongodb://127.0.0.1:27017/PG";

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB Connected");

    // 🔥 Clear old data
    await PG.deleteMany();

    const pgs = [];

    for (let i = 0; i < 20; i++) {
      const isNonAC = i % 2 === 0;

      // 📸 Images based on sharing
      const sharingImages = {
        "3 Sharing": [
          "https://4.imimg.com/data4/XP/JB/MY-29402471/pg-rooms.jpg",
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRn4edG_RAx5WH-3LoAO628OIhANCwIUf4fsQ&s"
        ],
        "2 Sharing": [
          "https://i0.wp.com/stanzaliving.wpcomstaging.com/wp-content/uploads/2022/04/d601b-hostels-vs-pgs-min.jpg",
          "https://websiteupload.s3.ap-south-1.amazonaws.com/2024/05/omi01986-hdr.jpg"
        ],
        "1 Sharing": [
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjHcqY5a4hKO7lz3p_VZXop0SKQoT-w-d7kw&s",
          "https://roomrentjaipur.com/wp-content/uploads/2024/02/93245718-51ad-42ea-817d-1cee1bce63de.jpeg"
        ]
      };

      const sharingType = ["1 Sharing", "2 Sharing", "3 Sharing"][i % 3];

      const reviews = [
        { user: "User1", rating: 4, comment: "Good stay" },
        { user: "User2", rating: 5, comment: "Nice PG" },
        { user: "User3", rating: 3, comment: "Average" }
      ];

      const avgRating =
        reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

      pgs.push({
        name: `PG ${i + 1}`,
        phoneNumber: "9" + Math.floor(100000000 + Math.random() * 900000000),
        rent: isNonAC ? 6000 + i * 200 : 9000 + i * 300,
        location: "Salem",

        sharingType,
        roomType: isNonAC ? "Non-AC" : "AC",

        // 🔥 YOUR RULE APPLIED
        genderType: isNonAC
          ? "Female"
          : (i % 3 === 0 ? "Male" : "Unisex"),

        amenities: ["WiFi", "Food", "Laundry", "Parking"],

        images: sharingImages[sharingType],

        reviews,
        averageRating: Number(avgRating.toFixed(1))
      });
    }

    await PG.insertMany(pgs);

    console.log("🔥 20 PGs inserted successfully with gender + reviews");
    process.exit();

  } catch (error) {
    console.log("❌ SEED ERROR:", error);
    process.exit(1);
  }
};

seedData();