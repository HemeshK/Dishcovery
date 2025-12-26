const { execute } = require("../services/oracleService");

// GET /api/restaurants?lat=..&lng=..&radius=5
exports.getNearby = async (req, res) => {
  const { lat, lng, radius = 5 } = req.query;
  // simplest approach: bounding box (fast). For production use Haversine / spatial index.
  const latN = Number(lat), lngN = Number(lng);
  const delta = radius / 111; // approx degrees per km
  const sql = `SELECT * FROM restaurants
               WHERE latitude BETWEEN :lat1 AND :lat2
                 AND longitude BETWEEN :lng1 AND :lng2`;
  const binds = { lat1: latN - delta, lat2: latN + delta, lng1: lngN - delta, lng2: lngN + delta };
  const r = await execute(sql, binds);
  res.send(r.rows);
};

exports.getDetails = async (req, res) => {
  const { id } = req.params;
  // restaurant + photos + reviews (small example)
  const sqlRest = `SELECT * FROM restaurants WHERE restaurant_id = :id`;
  const sqlPhotos = `SELECT photo_url FROM restaurant_photos WHERE restaurant_id = :id`;
  const sqlReviews = `SELECT r.review_id, r.rating, r.review_text, r.created_at, u.name as reviewer
                      FROM reviews r JOIN users u ON r.user_id = u.user_id
                      WHERE r.restaurant_id = :id ORDER BY r.created_at DESC`;
  const [rest, photos, reviews] = await Promise.all([
    execute(sqlRest, { id }),
    execute(sqlPhotos, { id }),
    execute(sqlReviews, { id })
  ]);
  res.send({
    restaurant: rest.rows[0] || null,
    photos: photos.rows,
    reviews: reviews.rows
  });
};

exports.getAll = async (req, res) => {
  const r = await execute("SELECT * FROM restaurants ORDER BY rating DESC");
  res.send(r.rows);
};
