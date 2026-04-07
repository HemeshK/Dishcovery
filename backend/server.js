require("dotenv").config();

const express = require("express");
const cors = require("cors");
const oracledb = require("oracledb");

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ Import all route modules
const restaurantRoutes = require("./routes/restaurantRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const socialRoutes = require("./routes/socialRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const favouriteRoutes = require("./routes/favouriteRoutes");

// ✅ Mount routes
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/social", socialRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/favourites", favouriteRoutes);

// ✅ Default route
app.get("/", (req, res) => {
  res.send("🚀 Dishcovery API is running!");
});

// ✅ Global error handler (Express 5 requires this for async errors)
app.use((err, req, res, next) => {
  console.error("❌ Unhandled error:", err);
  res.status(500).json({ error: err.message || "Internal server error" });
});

// ✅ Start server first (keeps event loop alive), then connect to Oracle
const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);

  // Now initialize Oracle
  try {
    await oracledb.createPool({
      user: process.env.DB_USER || "GAUTAM",
      password: process.env.DB_PASS || "gautam",
      connectString: process.env.DB_CONNSTRING || "localhost:1521/XEPDB1",
    });
    console.log("✅ Connected to Oracle Database");
  } catch (err) {
    console.error("❌ DB Connection Failed:", err.message);
    console.error("   Server is running but database queries will fail.");
  }
});
