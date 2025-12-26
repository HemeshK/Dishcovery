const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const jwt = require("jsonwebtoken");
const { execute } = require("../services/oracleService");

// ✅ Signup
router.post("/signup", authController.signup);

// ✅ Login
router.post("/login", authController.login);

// ✅ /me (Get user info using JWT)
router.get("/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader)
      return res.status(401).json({ error: "No token provided" });

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const sql = `
      SELECT user_id, name, email, profile_pic, member_since
      FROM users
      WHERE user_id = :id
    `;
    const result = await execute(sql, { id: decoded.user_id });

    if (!result.rows || result.rows.length === 0)
      return res.status(404).json({ error: "User not found" });

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Auth /me error:", err);
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

module.exports = router;
