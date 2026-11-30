const shoppingListService = require("../services/shoppingList.service");

const getShoppingList = async (req, res) => {
  try {
    const userId = req.user.userId;

    const shoppingList =
      await shoppingListService.getShoppingListByUserId(userId);

    res.json(shoppingList);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get shopping list",
    });
  }
};

const addShoppingListItem = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { ingredient_id, quantity } = req.body;

    if (!ingredient_id || !quantity) {
      return res.status(400).json({
        message: "Ingredient ID and quantity are required",
      });
    }

    const shoppingListItem = await shoppingListService.addShoppingListItem(
      userId,
      ingredient_id,
      quantity,
    );

    res.status(201).json({
      message: "Shopping list item added successfully",
      shoppingListItem,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to add shopping list item",
    });
  }
};

const updateShoppingListItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const shoppingListId = req.params.id;

    const { quantity, is_completed } = req.body;

    if (!quantity || is_completed === undefined) {
      return res.status(400).json({
        message: "Quantity and is_completed are required",
      });
    }

    const shoppingListItem = await shoppingListService.updateShoppingListItem(
      shoppingListId,
      userId,
      quantity,
      is_completed,
    );

    res.json({
      message: "Shopping list item updated successfully",
      shoppingListItem,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to update shopping list item",
    });
  }
};

const deleteShoppingListItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const shoppingListId = req.params.id;

    const result = await shoppingListService.deleteShoppingListItem(
      shoppingListId,
      userId,
    );

    res.json({
      message: "Shopping list item deleted successfully",
      shoppingListItem: result,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to delete shopping list item",
    });
  }
};

module.exports = {
  getShoppingList,
  addShoppingListItem,
  updateShoppingListItem,
  deleteShoppingListItem,
};
