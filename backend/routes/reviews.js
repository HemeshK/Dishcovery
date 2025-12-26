const express = require("express");
const router = express.Router();
const rc = require("../controllers/reviewController");
const auth = require("../middleware/auth");

// POST /api/reviews
router.post("/", auth, rc.addReview);

module.exports = router;
