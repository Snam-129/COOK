const ingredientsService = require("../services/ingredients.service");

const getIngredients = async (req, res) => {
  try {
    const ingredients = await ingredientsService.getIngredients();

    res.json(ingredients);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get ingredients",
    });
  }
};

const getPopularIngredients = async (req, res) => {
  try {
    const ingredients = await ingredientsService.getPopularIngredients();

    res.json(ingredients);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get popular ingredients",
    });
  }
};

const getIngredientById = async (req, res) => {
  try {
    const { id } = req.params;

    const ingredient = await ingredientsService.getIngredientById(id);

    if (!ingredient) {
      return res.status(404).json({
        message: "Ingredient not found",
      });
    }

    res.json(ingredient);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get ingredient",
    });
  }
};

module.exports = {
  getIngredients,
  getPopularIngredients,
  getIngredientById,
};
