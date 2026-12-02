const express = require("express");

const authMiddleware = require("../../middleware/auth.middleware");

const {
  getDishes,
  getDishById,
  createDish,
  updateDish,
  deleteDish,
} = require("../controllers/dishes.controller");

const router = express.Router();

router.get("/", authMiddleware, getDishes);

router.get("/:id", authMiddleware, getDishById);

router.post("/", authMiddleware, createDish);

router.patch("/:id", authMiddleware, updateDish);

router.delete("/:id", authMiddleware, deleteDish);

module.exports = router;
