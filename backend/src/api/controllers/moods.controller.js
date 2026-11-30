const moodsService = require("../services/moods.service");

const getMoods = async (req, res) => {
  try {
    const moods = await moodsService.getMoods();

    res.json(moods);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get moods",
    });
  }
};

const getDishesByMood = async (req, res) => {
  try {
    const { id } = req.params;

    const dishes = await moodsService.getDishesByMood(id);

    res.json(dishes);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get dishes by mood",
    });
  }
};

module.exports = {
  getMoods,
  getDishesByMood,
};
