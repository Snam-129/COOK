const express = require("express");

const authMiddleware = require("../../middleware/auth.middleware");

const {
  getPantry,
  addPantryItem,
  createAndAddPantryItem,
  updatePantryItem,
  deletePantryItem,
  suggestDishes,
} = require("../controllers/pantry.controller");

const router = express.Router();

router.get("/", authMiddleware, getPantry);
router.get("/suggestions", authMiddleware, suggestDishes);
router.post("/", authMiddleware, addPantryItem);
router.post("/custom", authMiddleware, createAndAddPantryItem);
router.patch("/:id", authMiddleware, updatePantryItem);
router.delete("/:id", authMiddleware, deletePantryItem);

module.exports = router;
