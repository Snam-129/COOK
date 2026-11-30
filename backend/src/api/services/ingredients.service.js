const pool = require("../../config/database");

const getIngredients = async () => {
  const [rows] = await pool.query(
    "SELECT id, name, category, is_popular FROM ingredients ORDER BY name",
  );

  return rows;
};

const getPopularIngredients = async () => {
  const [rows] = await pool.query(
    "SELECT id, name, category, is_popular FROM ingredients WHERE is_popular = TRUE ORDER BY name",
  );

  return rows;
};

const getIngredientById = async (id) => {
  const [rows] = await pool.query(
    "SELECT id, name, category, is_popular FROM ingredients WHERE id = ?",
    [id],
  );

  return rows[0];
};

module.exports = {
  getIngredients,
  getPopularIngredients,
  getIngredientById,
};
