const express = require("express");

const authMiddleware = require("../../middleware/auth.middleware");

const {
  getShoppingList,
  addShoppingListItem,
  updateShoppingListItem,
  deleteShoppingListItem,
} = require("../controllers/shoppingList.controller");

const router = express.Router();

router.get("/", authMiddleware, getShoppingList);
router.post("/", authMiddleware, addShoppingListItem);
router.patch("/:id", authMiddleware, updateShoppingListItem);
router.delete("/:id", authMiddleware, deleteShoppingListItem);

module.exports = router;
