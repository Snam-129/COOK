const express = require("express");

const authMiddleware = require("../../middleware/auth.middleware");

const {
  getPantry,
  addPantryItem,
  updatePantryItem,
  deletePantryItem,
} = require("../controllers/pantry.controller");

const router = express.Router();

router.get("/", authMiddleware, getPantry);
router.post("/", authMiddleware, addPantryItem);
router.patch("/:id", authMiddleware, updatePantryItem);
router.delete("/:id", authMiddleware, deletePantryItem);

module.exports = router;
