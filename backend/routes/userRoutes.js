const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { execute } = require("../services/oracleService");
const authMiddleware = require("../middleware/auth"); // if using JWT auth

// ✅ Get profile info for logged-in user
router.get("/profile", auth, async (req, res) => {
  try {
    const { user_id } = req.user;

    // Basic info
    const userResult = await execute(
      `SELECT user_id, name, email, TO_CHAR(member_since, 'Month YYYY') AS join_date 
       FROM users WHERE user_id = :id`,
      { id: user_id }
    );

    if (userResult.rows.length === 0)
      return res.status(404).send({ error: "User not found" });

    const user = userResult.rows[0];

    // Counts
    const [reviews, followers, following, favorites] = await Promise.all([
      execute(`SELECT COUNT(*) AS count FROM reviews WHERE user_id = :id`, { id: user_id }),
      execute(`SELECT COUNT(*) AS count FROM followers WHERE following_id = :id`, { id: user_id }),
      execute(`SELECT COUNT(*) AS count FROM followers WHERE follower_id = :id`, { id: user_id }),
      execute(`SELECT COUNT(*) AS count FROM favourites WHERE user_id = :id`, { id: user_id }),
    ]);

    const profile = {
      name: user.NAME || user.name,
      email: user.EMAIL || user.email,
      joinDate: `Member since ${user.JOIN_DATE || user.join_date}`,
      avatar: (user.NAME || user.name).substring(0, 2).toUpperCase(),
      stats: {
        reviews: reviews.rows[0].COUNT,
        followers: followers.rows[0].COUNT,
        following: following.rows[0].COUNT,
        favorites: favorites.rows[0].COUNT,
      },
    };

    res.send(profile);
  } catch (err) {
    console.error("PROFILE ERROR:", err);
    res.status(500).send({ error: "Server error", details: err.message });
  }
});

router.get("/reviews", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.user_id;

    const result = await execute(
      `
      SELECT 
        rv.review_id,
        r.name AS restaurant_name,
        rv.rating,
        rv.review_text,
        rv.created_at
      FROM reviews rv
      JOIN restaurants r ON r.restaurant_id = rv.restaurant_id
      WHERE rv.user_id = :userId
      ORDER BY rv.created_at DESC
      `,
      { userId }
    );

    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching user reviews:", err);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});
module.exports = router;
