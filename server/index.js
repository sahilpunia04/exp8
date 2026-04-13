const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(express.json());

const users = [
  { id: 1, email: "admin@gmail.com", password: bcrypt.hashSync("1234", 8), role: "admin" },
  { id: 2, email: "user@gmail.com", password: bcrypt.hashSync("1234", 8), role: "user" }
];

// LOGIN API
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email);
  if (!user) return res.status(404).json({ message: "User not found" });

  const isValid = bcrypt.compareSync(password, user.password);
  if (!isValid) return res.status(401).json({ message: "Invalid password" });

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ token, role: user.role });
});

// Middleware
const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"];
  if (!token) return res.status(403).json({ message: "No token" });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Unauthorized" });
    req.user = decoded;
    next();
  });
};

// Protected route
app.get("/api/dashboard", verifyToken, (req, res) => {
  res.json({ message: "Welcome to Dashboard", user: req.user });
});

// RBAC route
app.get("/api/admin", verifyToken, (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Access denied" });

  res.json({ message: "Admin Panel" });
});

// Serve React build
app.use(express.static(path.join(__dirname, "../client/build")));

// ✅ FIXED PART (IMPORTANT)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "../client/build/index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Server running on port", PORT));