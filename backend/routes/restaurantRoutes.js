const express = require("express");
const router = express.Router();
const { execute } = require("../services/oracleService");

// ✅ Get all restaurants with their primary photo
router.get("/", async (req, res) => {
  try {
    const result = await execute(`
      SELECT 
        r.restaurant_id,
        r.name,
        r.cuisine_type,
        r.price_level,
        r.rating,
        r.total_reviews,
        r.about_restaurant,
        r.address,
        r.phone_number,
        r.open_hours,
        r.close_hours,
        r.latitude,
        r.longitude,
        (
          SELECT p.photo_url 
          FROM restaurant_photos p 
          WHERE p.restaurant_id = r.restaurant_id 
          AND ROWNUM = 1
        ) AS image_url
      FROM restaurants r
    `);

    // ✅ Format Oracle rows into normal JS objects
    const formatted = result.rows.map((r) => ({
      restaurant_id: r.RESTAURANT_ID,
      name: r.NAME,
      cuisine_type: r.CUISINE_TYPE,
      price_level: r.PRICE_LEVEL,
      rating: r.RATING,
      total_reviews: r.TOTAL_REVIEWS,
      about_restaurant: r.ABOUT_RESTAURANT,
      address: r.ADDRESS,
      phone_number: r.PHONE_NUMBER,
      open_hours: r.OPEN_HOURS,
      close_hours: r.CLOSE_HOURS,
      latitude: Number(r.LATITUDE),
      longitude: Number(r.LONGITUDE),
      image_url: r.IMAGE_URL,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("❌ Error fetching restaurants:", error);
    res.status(500).json({ error: "Database query failed" });
  }
});


// ✅ Get restaurant by ID — returns restaurant, photos, and reviews
router.get("/:id", async (req, res) => {
  try {
    const restaurantId = req.params.id;

    // 1️⃣ Get restaurant details
    const restaurantResult = await execute(
      `
      SELECT 
        r.restaurant_id,
        r.name,
        r.cuisine_type,
        r.price_level,
        r.rating,
        r.total_reviews,
        r.about_restaurant,
        r.address,
        r.phone_number,
        r.open_hours,
        r.close_hours,
        r.latitude,
        r.longitude
      FROM restaurants r
      WHERE r.restaurant_id = :id
      `,
      [restaurantId]
    );

    if (restaurantResult.rows.length === 0) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    const restaurant = restaurantResult.rows[0];

    // 2️⃣ Get restaurant photos
    const photosResult = await execute(
      `
      SELECT photo_url 
      FROM restaurant_photos
      WHERE restaurant_id = :id
      `,
      [restaurantId]
    );

    const photos = photosResult.rows.map((p) => ({
      PHOTO_URL: p.PHOTO_URL,
    }));

    // 3️⃣ Get restaurant reviews (join users for reviewer name)
    const reviewsResult = await execute(
      `
      SELECT 
        rv.review_id,
        rv.rating,
        rv.review_text,
        rv.created_at,
        u.name AS reviewer
      FROM reviews rv
      JOIN users u ON rv.user_id = u.user_id
      WHERE rv.restaurant_id = :id
      ORDER BY rv.created_at DESC
      `,
      [restaurantId]
    );

    const reviews = reviewsResult.rows.map((r) => ({
      REVIEW_ID: r.REVIEW_ID,
      RATING: r.RATING,
      REVIEW_TEXT: r.REVIEW_TEXT,
      CREATED_AT: r.CREATED_AT,
      REVIEWER: r.REVIEWER,
    }));

    // ✅ Combine all into one JSON
    res.json({
      restaurant,
      photos,
      reviews,
    });
  } catch (error) {
    console.error("❌ Error fetching restaurant details:", error);
    res.status(500).json({ error: "Database query failed" });
  }
});



// ✅ Optional: Get all photos for a restaurant (for carousel later)
router.get("/:id/photos", async (req, res) => {
  try {
    const restaurantId = req.params.id;
    const result = await execute(`
      SELECT photo_url
      FROM restaurant_photos
      WHERE restaurant_id = :id
    `, [restaurantId]);

    res.json(result.rows.map((row) => row.PHOTO_URL));
  } catch (error) {
    console.error("❌ Error fetching restaurant photos:", error);
    res.status(500).json({ error: "Database query failed" });
  }
});


// ✅ Export router
module.exports = router;
