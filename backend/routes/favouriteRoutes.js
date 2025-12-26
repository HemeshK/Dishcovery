const express = require("express");
const router = express.Router();
const { execute } = require("../services/oracleService");
const authMiddleware = require("../middleware/auth");

// ✅ Add to favourites
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { restaurant_id } = req.body;
    const userId = req.user.user_id;

    const existing = await execute(
      `SELECT * FROM favourites WHERE user_id = :userId AND restaurant_id = :restaurant_id`,
      { userId, restaurant_id }
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: "Already in favourites" });
    }

    await execute(
      `INSERT INTO favourites (user_id, restaurant_id, created_at)
       VALUES (:userId, :restaurant_id, SYSDATE)`,
      { userId, restaurant_id },
      { autoCommit: true }
    );

    res.json({ message: "Added to favourites" });
  } catch (err) {
    console.error("❌ Error adding favourite:", err);
    res.status(500).json({ error: "Failed to add favourite" });
  }
});

// ✅ Remove from favourites
router.delete("/", authMiddleware, async (req, res) => {
  try {
    const { restaurant_id } = req.body;
    const userId = req.user.user_id;

    await execute(
      `DELETE FROM favourites WHERE user_id = :userId AND restaurant_id = :restaurant_id`,
      { userId, restaurant_id },
      { autoCommit: true }
    );

    res.json({ message: "Removed from favourites" });
  } catch (err) {
    console.error("❌ Error removing favourite:", err);
    res.status(500).json({ error: "Failed to remove favourite" });
  }
});

// ✅ Check if a restaurant is in favourites
router.get("/:restaurantId", authMiddleware, async (req, res) => {
  try {
    const restaurantId = req.params.restaurantId;
    const userId = req.user.user_id;

    const result = await execute(
      `SELECT * FROM favourites WHERE user_id = :userId AND restaurant_id = :restaurantId`,
      { userId, restaurantId }
    );

    res.json({ isFavourite: result.rows.length > 0 });
  } catch (err) {
    console.error("❌ Error checking favourite:", err);
    res.status(500).json({ error: "Failed to check favourite" });
  }
});

module.exports = router;
