const pool = require("../../config/database");

const getPantryByUserId = async (userId) => {
  const [rows] = await pool.query(
    `
    SELECT
      p.id,
      p.ingredient_id,
      i.name AS ingredient_name,
      i.category,
      p.quantity,
      p.is_low
    FROM pantry p
    JOIN ingredients i
      ON p.ingredient_id = i.id
    WHERE p.user_id = ?
    ORDER BY p.id
    `,
    [userId],
  );

  return rows;
};

const addPantryItem = async (userId, ingredientId, quantity, isLow = false) => {
  const [ingredientRows] = await pool.query(
    `
    SELECT id
    FROM ingredients
    WHERE id = ?
    `,
    [ingredientId],
  );

  if (ingredientRows.length === 0) {
    const error = new Error("Ingredient not found");
    error.status = 404;
    throw error;
  }

  const [result] = await pool.query(
    `
    INSERT INTO pantry (
      user_id,
      ingredient_id,
      quantity,
      is_low
    )
    VALUES (?, ?, ?, ?)
    `,
    [userId, ingredientId, quantity, isLow],
  );

  return {
    id: result.insertId,
    user_id: userId,
    ingredient_id: ingredientId,
    quantity,
    is_low: isLow,
  };
};

const updatePantryItem = async (pantryId, userId, quantity, isLow) => {
  const [result] = await pool.query(
    `
    UPDATE pantry
    SET
      quantity = ?,
      is_low = ?
    WHERE id = ?
      AND user_id = ?
    `,
    [quantity, isLow, pantryId, userId],
  );

  if (result.affectedRows === 0) {
    const error = new Error("Pantry item not found");
    error.status = 404;
    throw error;
  }

  const [rows] = await pool.query(
    `
    SELECT
      p.id,
      p.ingredient_id,
      i.name AS ingredient_name,
      i.category,
      p.quantity,
      p.is_low
    FROM pantry p
    JOIN ingredients i
      ON p.ingredient_id = i.id
    WHERE p.id = ?
      AND p.user_id = ?
    `,
    [pantryId, userId],
  );

  return rows[0];
};

const deletePantryItem = async (pantryId, userId) => {
  const [result] = await pool.query(
    `
    DELETE FROM pantry
    WHERE id = ?
      AND user_id = ?
    `,
    [pantryId, userId],
  );

  if (result.affectedRows === 0) {
    const error = new Error("Pantry item not found");
    error.status = 404;
    throw error;
  }

  return {
    id: pantryId,
  };
};

module.exports = {
  getPantryByUserId,
  addPantryItem,
  createAndAddPantryItem,
  updatePantryItem,
  deletePantryItem,
};
