// routes/recommendationRoutes.js
const express = require("express");
const router = express.Router();
const { execute } = require("../services/oracleService");

/**
 * GET /api/recommendations/foryou?lat=...&lon=...
 * Returns nearby restaurants ordered by distance (km)
 */
// ✅ FOR YOU: Nearby restaurants sorted by distance
router.get("/foryou", async (req, res) => {
  try {
    const userLat = parseFloat(req.query.lat) || 13.3528;
    const userLon = parseFloat(req.query.lon) || 74.7884;

    const result = await execute(
      `
      SELECT 
        r.restaurant_id,
        r.name,
        r.cuisine_type,
        r.rating,
        r.total_reviews,
        r.price_level,
        r.about_restaurant,
        r.latitude,
        r.longitude,
        (
          SELECT p.photo_url 
          FROM restaurant_photos p 
          WHERE p.restaurant_id = r.restaurant_id 
          AND ROWNUM = 1
        ) AS image_url,
        ROUND(
          6371 * ACOS(
            CASE 
              WHEN ABS(
                COS(:ulat * 3.141592653589793 / 180) * COS(r.latitude * 3.141592653589793 / 180) *
                COS((:ulon * 3.141592653589793 / 180) - (r.longitude * 3.141592653589793 / 180)) +
                SIN(:ulat * 3.141592653589793 / 180) * SIN(r.latitude * 3.141592653589793 / 180)
              ) > 1 THEN 1
              ELSE ABS(
                COS(:ulat * 3.141592653589793 / 180) * COS(r.latitude * 3.141592653589793 / 180) *
                COS((:ulon * 3.141592653589793 / 180) - (r.longitude * 3.141592653589793 / 180)) +
                SIN(:ulat * 3.141592653589793 / 180) * SIN(r.latitude * 3.141592653589793 / 180)
              )
            END
          ), 2
        ) AS distance_km
      FROM restaurants r
      WHERE r.latitude IS NOT NULL AND r.longitude IS NOT NULL
      ORDER BY distance_km ASC
      FETCH FIRST 20 ROWS ONLY
      `,
      { ulat: userLat, ulon: userLon }
    );

    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching For You recommendations:", err);
    res.status(500).json({ error: "Database error" });
  }
});

/**
 * GET /api/recommendations/trending
 * Returns restaurants that satisfy simple trending criteria
 */
router.get("/trending", async (req, res) => {
  try {
    const result = await execute(
      `
      SELECT 
        r.restaurant_id,
        r.name,
        r.cuisine_type,
        r.rating,
        r.total_reviews,
        r.price_level,
        r.about_restaurant,
        (
          SELECT p.photo_url 
          FROM restaurant_photos p 
          WHERE p.restaurant_id = r.restaurant_id 
            AND ROWNUM = 1
        ) AS image_url
      FROM restaurants r
      WHERE r.rating >= 4.3 AND r.total_reviews >= 50
      ORDER BY (r.rating * r.total_reviews) DESC
      FETCH FIRST 20 ROWS ONLY
    `
    );

    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching trending restaurants:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
