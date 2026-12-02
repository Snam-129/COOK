const pantryService = require("../services/pantry.service");

const getPantry = async (req, res) => {
  try {
    const userId = req.user.userId;
    const {
      search,
      filter,
      low_page,
      lowPage,
      low_limit,
      lowLimit,
      sufficient_page,
      sufficientPage,
      sufficient_limit,
      sufficientLimit,
      page,
      limit,
    } = req.query;

    const pantry = await pantryService.getPantryByUserId(userId, {
      search,
      filter,
      lowPage: low_page ?? lowPage,
      lowLimit: low_limit ?? lowLimit,
      sufficientPage: sufficient_page ?? sufficientPage,
      sufficientLimit: sufficient_limit ?? sufficientLimit,
      page,
      limit,
    });

    res.json(pantry);
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to get pantry",
    });
  }
};

const addPantryItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { ingredient_id, quantity, is_low } = req.body;

    if (!ingredient_id || !quantity || !String(quantity).trim()) {
      return res.status(400).json({
        message: "Ingredient ID and quantity are required",
      });
    }

    const pantryItem = await pantryService.addPantryItem(
      userId,
      ingredient_id,
      String(quantity).trim(),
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

const createAndAddPantryItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, category, quantity, is_low } = req.body;

    if (
      !name ||
      !String(name).trim() ||
      !quantity ||
      !String(quantity).trim()
    ) {
      return res.status(400).json({
        message: "Name, category, and quantity are required",
      });
    }

    const validCategory = pantryService.normalizeCategory(category);
    if (!validCategory) {
      return res.status(400).json({
        message: `Invalid category. Allowed categories: ${pantryService.ALLOWED_CATEGORIES.join(", ")}`,
        allowed_categories: pantryService.ALLOWED_CATEGORIES,
      });
    }

    const pantryItem = await pantryService.createAndAddPantryItem(userId, {
      name: String(name).trim(),
      category: validCategory,
      quantity: String(quantity).trim(),
      isLow: is_low,
    });

    res.status(201).json({
      message: "Ingredient created and added to pantry successfully",
      pantryItem,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to create and add pantry item",
    });
  }
};

const updatePantryItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const pantryId = req.params.id;
    const { quantity, is_low } = req.body;

    if (quantity === undefined && is_low === undefined) {
      return res.status(400).json({
        message: "At least one of quantity or is_low is required",
      });
    }

    if (quantity !== undefined && !String(quantity).trim()) {
      return res.status(400).json({
        message: "Quantity cannot be empty",
      });
    }

    const updates = {};
    if (quantity !== undefined) {
      updates.quantity = String(quantity).trim();
    }
    if (is_low !== undefined) {
      updates.is_low = is_low;
    }

    const pantryItem = await pantryService.updatePantryItem(
      pantryId,
      userId,
      updates,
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

const suggestDishes = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await pantryService.getSuggestedDishesByUserId(userId);

    res.json(result);
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to suggest dishes",
    });
  }
};

module.exports = {
  getPantry,
  addPantryItem,
  createAndAddPantryItem,
  updatePantryItem,
  deletePantryItem,
  suggestDishes,
};
