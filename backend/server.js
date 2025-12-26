require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const oracledb = require("oracledb");

const app = express();

// ✅ Middleware
app.use(cors());
app.use(bodyParser.json());

// ✅ Import all route modules
const restaurantRoutes = require("./routes/restaurantRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const socialRoutes = require("./routes/socialRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");

// ✅ Mount routes (NO DUPLICATES)
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/social", socialRoutes);
app.use("/api/recommendations", recommendationRoutes);

const favouriteRoutes = require("./routes/favouriteRoutes");
app.use("/api/favourites", favouriteRoutes);

// ✅ Initialize Oracle DB connection pool
async function initOracle() {
  try {
    await oracledb.createPool({
      user: process.env.DB_USER || "GAUTAM",
      password: process.env.DB_PASS || "gautam",
      connectString: process.env.DB_CONNSTRING || "localhost:1521/XEPDB1",
    });
    console.log("✅ Connected to Oracle Database");
  } catch (err) {
    console.error("❌ DB Connection Failed: ", err);
  }
}
initOracle();

// ✅ Default route (optional sanity check)
app.get("/", (req, res) => {
  res.send("🚀 Dishcovery API is running!");
});

// ✅ Server listen
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
