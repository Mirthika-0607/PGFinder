import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../config/jwt.js";


// 📝 REGISTER
export const registerUser = async (req, res) => {
  const { email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match" });
  }

  const userExists = await User.findOne({ email });

  if (userExists) {
    return res.status(400).json({ message: "User already exists. Please login." });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const role = email === "mirthika0607@gmail.com" ? "admin" : "user";

  const user = await User.create({
    email,
    password: hashedPassword,
    role
  });

  res.json({
    token: generateToken(user),
    email: user.email,
    role: user.role
  });
};


// 🔐 LOGIN
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({ message: "User not found. Please register." });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(400).json({ message: "Invalid password" });
  }

  res.json({
    token: generateToken(user),
    email: user.email,
    role: user.role
  });
};