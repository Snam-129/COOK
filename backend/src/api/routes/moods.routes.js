const express = require("express");

const {
  getMoods,
  getDishesByMood,
} = require("../controllers/moods.controller");

const router = express.Router();

router.get("/", getMoods);

router.get("/:id/dishes", getDishesByMood);

module.exports = router;
