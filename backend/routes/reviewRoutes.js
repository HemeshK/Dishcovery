const express = require("express");
const router = express.Router();
const { execute } = require("../services/oracleService");

// ✅ POST: Add a new review
router.post("/", async (req, res) => {
  try {
    const { restaurant_id, user_id, rating, review_text } = req.body;

    if (!restaurant_id || !user_id || !rating || !review_text) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    await execute(
      `
      INSERT INTO reviews (review_id, restaurant_id, user_id, rating, review_text, created_at)
      VALUES (
        reviews_seq.NEXTVAL, 
        :restaurant_id, 
        :user_id, 
        :rating, 
        :review_text, 
        SYSDATE
      )
    `,
      { restaurant_id, user_id, rating, review_text },
      { autoCommit: true }
    );

    // ✅ Update restaurant average rating and review count
    await execute(
      `
      UPDATE restaurants r
      SET 
        r.rating = (
          SELECT ROUND(AVG(rating), 1)
          FROM reviews 
          WHERE restaurant_id = :restaurant_id
        ),
        r.total_reviews = (
          SELECT COUNT(*)
          FROM reviews
          WHERE restaurant_id = :restaurant_id
        )
      WHERE r.restaurant_id = :restaurant_id
    `,
      { restaurant_id },
      { autoCommit: true }
    );

    res.json({ message: "Review added successfully!" });
  } catch (error) {
    console.error("❌ Error adding review:", error);
    res.status(500).json({ error: "Database insert failed" });
  }
});

// ✅ Toggle like/unlike for a review
router.post("/:reviewId/toggle-like", async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { isLiked } = req.body; // true if user has already liked it

    // Determine query based on state
    const sql = isLiked
      ? `UPDATE reviews 
         SET likes = CASE WHEN likes > 0 THEN likes - 1 ELSE 0 END 
         WHERE review_id = :reviewId`
      : `UPDATE reviews 
         SET likes = NVL(likes, 0) + 1 
         WHERE review_id = :reviewId`;

    await execute(sql, { reviewId }, { autoCommit: true });

    // Fetch updated count
    const result = await execute(
      `SELECT likes FROM reviews WHERE review_id = :reviewId`,
      { reviewId }
    );

    const updatedLikes = result.rows.length ? result.rows[0].LIKES || 0 : 0;

    res.json({
      success: true,
      likes: updatedLikes,
      message: isLiked ? "Unliked" : "Liked",
    });
  } catch (error) {
    console.error("❌ Error toggling like:", error);
    res.status(500).json({ error: "Failed to toggle like" });
  }
});




module.exports = router;
