import mongoose from "mongoose";
import PG from "./models/pgModel.js";

const MONGO_URI = "mongodb://127.0.0.1:27017/PG";

const images = {
  Single: [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjHcqY5a4hKO7lz3p_VZXop0SKQoT-w-d7kw&s",
    "https://roomrentjaipur.com/wp-content/uploads/2024/02/93245718-51ad-42ea-817d-1cee1bce63de.jpeg"
  ],
  Double: [
    "https://i0.wp.com/stanzaliving.wpcomstaging.com/wp-content/uploads/2022/04/d601b-hostels-vs-pgs-min.jpg",
    "https://websiteupload.s3.ap-south-1.amazonaws.com/2024/05/omi01986-hdr.jpg"
  ],
  Triple: [
    "https://4.imimg.com/data4/XP/JB/MY-29402471/pg-rooms.jpg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRn4edG_RAx5WH-3LoAO628OIhANCwIUf4fsQ&s"
  ]
};

const names = ["Sunrise", "Green Leaf", "Royal Stay", "Elite PG", "Comfort Nest"];

const generatePG = (i) => {
  const sharingTypes = ["Single", "Double", "Triple"];
  const roomTypes = ["AC", "Non-AC"];

  const sharingType = sharingTypes[i % 3];
  const roomType = roomTypes[i % 2];

  const reviews = [
    { user: `user${i}@mail.com`, rating: 4, comment: "Good stay" },
    { user: `user${i+1}@mail.com`, rating: 5, comment: "Excellent!" }
  ];

  return {
    name: `${names[i % names.length]} PG ${i}`,
    phoneNumber: "9" + Math.floor(100000000 + Math.random() * 900000000),
    rent: 4000 + i * 300,
    location: "Salem",
    sharingType,
    roomType,
    amenities: ["WiFi", "Food", "Parking"],
    images: images[sharingType],
    reviews,
    averageRating: 4.5
  };
};

const seedDB = async () => {
  await mongoose.connect(MONGO_URI);

  await PG.deleteMany();

  const data = [];
  for (let i = 1; i <= 20; i++) {
    data.push(generatePG(i));
  }

  await PG.insertMany(data);

  console.log("✅ 20 PGs inserted");
  process.exit();
};

seedDB();