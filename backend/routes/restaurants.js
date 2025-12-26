const express = require("express");
const router = express.Router();
const rc = require("../controllers/restaurantController");
router.get("/", rc.getAll);
router.get("/nearby", rc.getNearby);
router.get("/:id", rc.getDetails);
module.exports = router;
