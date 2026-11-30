const express = require("express");

const {
  getDishes,
  getDishById,
  createDish,
  updateDish,
  deleteDish,
} = require("../controllers/dishes.controller");

const router = express.Router();

router.get("/", getDishes);

router.get("/:id", getDishById);

router.post("/", createDish);

router.patch("/:id", updateDish);

router.delete("/:id", deleteDish);

module.exports = router;
