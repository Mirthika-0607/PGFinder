import jwt from "jsonwebtoken";

export const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    console.log("TOKEN RECEIVED:", authHeader);

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token" });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    console.log("DECODED:", decoded); // ✅ DEBUG

    req.user = decoded; // ✅ VERY IMPORTANT

    next();
  } catch (error) {
    console.log("AUTH ERROR:", error.message);
    res.status(401).json({ message: "Invalid token" });
  }
};


// 🔐 Admin only
export const isAdmin = (req, res, next) => {
  if (req.user.email === "mirthika0607@gmail.com") {
    return next();
  }
  res.status(403).json({ message: "Admin only" });
};