const express = require("express");

const {
  getIngredients,
  getPopularIngredients,
  getIngredientById,
} = require("../controllers/ingredients.controller");

const router = express.Router();

router.get("/", getIngredients);

router.get("/popular", getPopularIngredients);

router.get("/:id", getIngredientById);

module.exports = router;
