// backend/routes/socialRoutes.js
const express = require("express");
const router = express.Router();
const { execute } = require("../services/oracleService");

//
// 🔹 1. FEED — show reviews from people the user follows
//
router.get("/feed/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await execute(
      `
      SELECT 
        r.review_id,
        r.rating,
        r.review_text,
        r.created_at,
        u.name AS reviewer_name,
        u.profile_pic AS reviewer_pic,
        rs.name AS restaurant_name,
        rs.cuisine_type,
        rs.price_level,
        (
          SELECT p.photo_url
          FROM restaurant_photos p
          WHERE p.restaurant_id = r.restaurant_id AND ROWNUM = 1
        ) AS restaurant_image
      FROM reviews r
      JOIN users u ON r.user_id = u.user_id
      JOIN restaurants rs ON r.restaurant_id = rs.restaurant_id
      WHERE r.user_id IN (
        SELECT following_id FROM followers WHERE follower_id = :userId
      )
      ORDER BY r.created_at DESC
    `,
      [userId]
    );

    res.json(result.rows || []);
  } catch (error) {
    console.error("❌ Error fetching feed:", error);
    res.status(500).json({ error: "Database query failed" });
  }
});

//
// 🔹 2. FOLLOWING — list of users the current user follows
//
router.get("/following/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await execute(
      `
      SELECT 
        u.user_id,
        u.name,
        u.profile_pic,
        u.member_since
      FROM followers f
      JOIN users u ON f.following_id = u.user_id
      WHERE f.follower_id = :userId
      ORDER BY u.name
    `,
      [userId]
    );

    res.json(result.rows || []);
  } catch (error) {
    console.error("❌ Error fetching following list:", error);
    res.status(500).json({ error: "Database query failed" });
  }
});

//
// 🔹 3. SEARCH — find users by name
//
router.get("/search", async (req, res) => {
  try {
    const q = req.query.q?.trim().toLowerCase();
    if (!q) return res.json([]);

    const result = await execute(
      `
      SELECT user_id, name, profile_pic
      FROM users
      WHERE LOWER(name) LIKE '%' || :q || '%'
      ORDER BY name
      FETCH FIRST 50 ROWS ONLY
    `,
      [q]
    );

    res.json(result.rows || []);
  } catch (error) {
    console.error("❌ Error searching users:", error);
    res.status(500).json({ error: "Database query failed" });
  }
});

//
// 🔹 4. FOLLOW another user
//
router.post("/follow", async (req, res) => {
  try {
    const { follower_id, following_id } = req.body;
    if (!follower_id || !following_id)
      return res.status(400).json({ error: "Missing IDs" });

    // prevent self-follow
    if (follower_id === following_id)
      return res.status(400).json({ error: "Cannot follow yourself" });

    // check if already following
    const check = await execute(
      `SELECT 1 FROM followers WHERE follower_id = :follower_id AND following_id = :following_id`,
      { follower_id, following_id }
    );

    if (check.rows.length > 0)
      return res.status(200).json({ message: "Already following" });

    await execute(
      `
      INSERT INTO followers (follower_id, following_id, created_at)
      VALUES (:follower_id, :following_id, SYSDATE)
    `,
      { follower_id, following_id },
      { autoCommit: true }
    );

    res.json({ message: "Followed successfully" });
  } catch (error) {
    console.error("❌ Error following user:", error);
    res.status(500).json({ error: "Database insert failed" });
  }
});

//
// 🔹 5. UNFOLLOW a user
//
router.delete("/unfollow", async (req, res) => {
  try {
    const { follower_id, following_id } = req.body;
    if (!follower_id || !following_id)
      return res.status(400).json({ error: "Missing IDs" });

    await execute(
      `
      DELETE FROM followers 
      WHERE follower_id = :follower_id AND following_id = :following_id
    `,
      { follower_id, following_id },
      { autoCommit: true }
    );

    res.json({ message: "Unfollowed successfully" });
  } catch (error) {
    console.error("❌ Error unfollowing user:", error);
    res.status(500).json({ error: "Database delete failed" });
  }
});

module.exports = router;
