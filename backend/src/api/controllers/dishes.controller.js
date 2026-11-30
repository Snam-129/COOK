const dishesService = require("../services/dishes.service");

const getDishes = async (req, res) => {
  try {
    const dishes = await dishesService.getDishes();

    res.json(dishes);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get dishes",
    });
  }
};

const getDishById = async (req, res) => {
  try {
    const { id } = req.params;

    const dish = await dishesService.getDishById(id);

    if (!dish) {
      return res.status(404).json({
        message: "Dish not found",
      });
    }

    res.json(dish);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get dish",
    });
  }
};

const createDish = async (req, res) => {
  try {
    const {
      name,
      description,
      cooking_time,
      difficulty,
      ingredients,
      steps,
      moods,
    } = req.body;

    if (!name || !ingredients || !steps || !moods) {
      return res.status(400).json({
        message: "Name, ingredients, steps and moods are required",
      });
    }

    const dish = await dishesService.createDish(
      name,
      description,
      cooking_time,
      difficulty,
      ingredients,
      steps,
      moods,
    );

    res.status(201).json({
      message: "Dish created successfully",
      dish,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to create dish",
    });
  }
};

const updateDish = async (req, res) => {
  try {
    const dishId = req.params.id;

    const {
      name,
      description,
      cooking_time,
      difficulty,
      ingredients,
      steps,
      moods,
    } = req.body;

    if (!name || !ingredients || !steps || !moods) {
      return res.status(400).json({
        message: "Name, ingredients, steps and moods are required",
      });
    }

    const dish = await dishesService.updateDish(
      dishId,
      name,
      description,
      cooking_time,
      difficulty,
      ingredients,
      steps,
      moods,
    );

    res.json({
      message: "Dish updated successfully",
      dish,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to update dish",
    });
  }
};

const deleteDish = async (req, res) => {
  try {
    const dishId = req.params.id;

    const result = await dishesService.deleteDish(dishId);

    res.json({
      message: "Dish deleted successfully",
      dish: result,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to delete dish",
    });
  }
};

module.exports = {
  getDishes,
  getDishById,
  createDish,
  updateDish,
  deleteDish,
};
