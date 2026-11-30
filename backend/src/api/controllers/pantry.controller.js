const pantryService = require("../services/pantry.service");

const getPantry = async (req, res) => {
  try {
    const userId = req.user.userId;

    const pantry = await pantryService.getPantryByUserId(userId);

    res.json(pantry);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get pantry",
    });
  }
};

const addPantryItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { ingredient_id, quantity, is_low } = req.body;

    if (!ingredient_id || !quantity) {
      return res.status(400).json({
        message: "Ingredient ID and quantity are required",
      });
    }

    const pantryItem = await pantryService.addPantryItem(
      userId,
      ingredient_id,
      quantity,
      is_low,
    );

    res.status(201).json({
      message: "Pantry item added successfully",
      pantryItem,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to add pantry item",
    });
  }
};

const updatePantryItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const pantryId = req.params.id;

    const { quantity, is_low } = req.body;

    if (!quantity || is_low === undefined) {
      return res.status(400).json({
        message: "Quantity and is_low are required",
      });
    }

    const pantryItem = await pantryService.updatePantryItem(
      pantryId,
      userId,
      quantity,
      is_low,
    );

    res.json({
      message: "Pantry item updated successfully",
      pantryItem,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to update pantry item",
    });
  }
};

const deletePantryItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const pantryId = req.params.id;

    const result = await pantryService.deletePantryItem(pantryId, userId);

    res.json({
      message: "Pantry item deleted successfully",
      pantryItem: result,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to delete pantry item",
    });
  }
};

module.exports = {
  getPantry,
  addPantryItem,
  updatePantryItem,
  deletePantryItem,
};
