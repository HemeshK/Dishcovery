// controllers/reviewController.js
const { getConnection } = require("../config/db");

exports.addReview = async (req, res) => {
  const { user_id } = req.user; // from JWT
  const { restaurant_id, rating, review_text } = req.body;

  let conn;
  try {
    conn = await getConnection();
    await conn.execute(
      `BEGIN add_review(:u, :r, :rating, :text); END;`,
      { u: user_id, r: restaurant_id, rating, text: review_text },
      { autoCommit: true }
    );
    res.status(201).send({ message: "Review added successfully." });
  } catch (err) {
    console.error("Add review error:", err);
    res.status(500).send({ error: err.message });
  } finally {
    if (conn) await conn.close();
  }
};
