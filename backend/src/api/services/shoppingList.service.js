const pool = require("../../config/database");

const getShoppingListByUserId = async (userId) => {
  const [rows] = await pool.query(
    `
    SELECT
      s.id,
      s.ingredient_id,
      i.name AS ingredient_name,
      i.category,
      s.quantity,
      s.is_completed
    FROM shopping_list s
    JOIN ingredients i
      ON s.ingredient_id = i.id
    WHERE s.user_id = ?
    ORDER BY s.id
    `,
    [userId],
  );

  return rows;
};

const addShoppingListItem = async (userId, ingredientId, quantity) => {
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
    INSERT INTO shopping_list (
      user_id,
      ingredient_id,
      quantity,
      is_completed
    )
    VALUES (?, ?, ?, FALSE)
    `,
    [userId, ingredientId, quantity],
  );

  return {
    id: result.insertId,
    user_id: userId,
    ingredient_id: ingredientId,
    quantity,
    is_completed: false,
  };
};

const updateShoppingListItem = async (
  shoppingListId,
  userId,
  quantity,
  isCompleted,
) => {
  const [result] = await pool.query(
    `
    UPDATE shopping_list
    SET
      quantity = ?,
      is_completed = ?
    WHERE id = ?
      AND user_id = ?
    `,
    [quantity, isCompleted, shoppingListId, userId],
  );

  if (result.affectedRows === 0) {
    const error = new Error("Shopping list item not found");
    error.status = 404;
    throw error;
  }

  const [rows] = await pool.query(
    `
    SELECT
      s.id,
      s.ingredient_id,
      i.name AS ingredient_name,
      i.category,
      s.quantity,
      s.is_completed
    FROM shopping_list s
    JOIN ingredients i
      ON s.ingredient_id = i.id
    WHERE s.id = ?
      AND s.user_id = ?
    `,
    [shoppingListId, userId],
  );

  return rows[0];
};

const deleteShoppingListItem = async (shoppingListId, userId) => {
  const [result] = await pool.query(
    `
    DELETE FROM shopping_list
    WHERE id = ?
      AND user_id = ?
    `,
    [shoppingListId, userId],
  );

  if (result.affectedRows === 0) {
    const error = new Error("Shopping list item not found");
    error.status = 404;
    throw error;
  }

  return {
    id: shoppingListId,
  };
};

module.exports = {
  getShoppingListByUserId,
  addShoppingListItem,
  updateShoppingListItem,
  deleteShoppingListItem,
};
