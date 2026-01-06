const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes"); // Register/Login routes
const userRoutes = require("./routes/userRoutes"); // Profile/Admin/Moderator routes

dotenv.config();
connectDB();

const app = express();

// Middleware to parse JSON
app.use(express.json());

// Root route
app.get("/", (req, res) => {
  res.send("API is running");
});

// Public auth routes
app.use("/api/auth", authRoutes);

// Protected user routes
app.use("/api/users", userRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
