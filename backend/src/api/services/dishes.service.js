const pool = require("../../config/database");

const getDishes = async () => {
  const [rows] = await pool.query(`
    SELECT
      id,
      name,
      description,
      cooking_time,
      difficulty
    FROM dishes
    ORDER BY id
  `);

  return rows;
};

const getDishById = async (id) => {
  const [dishRows] = await pool.query(
    `
    SELECT
      id,
      name,
      description,
      cooking_time,
      difficulty
    FROM dishes
    WHERE id = ?
    `,
    [id],
  );

  if (dishRows.length === 0) {
    return null;
  }

  const dish = dishRows[0];

  const [ingredientRows] = await pool.query(
    `
    SELECT
      i.id,
      i.name,
      i.category,
      di.quantity,
      di.ingredient_type
    FROM dish_ingredients di
    JOIN ingredients i
      ON di.ingredient_id = i.id
    WHERE di.dish_id = ?
    ORDER BY di.id
    `,
    [id],
  );

  const [stepRows] = await pool.query(
    `
    SELECT
      step_number,
      instruction
    FROM dish_steps
    WHERE dish_id = ?
    ORDER BY step_number
    `,
    [id],
  );

  const [moodRows] = await pool.query(
    `
    SELECT
      m.id,
      m.name
    FROM dish_moods dm
    JOIN moods m
      ON dm.mood_id = m.id
    WHERE dm.dish_id = ?
    ORDER BY m.id
    `,
    [id],
  );

  return {
    ...dish,
    ingredients: ingredientRows,
    steps: stepRows,
    moods: moodRows,
  };
};

const createDish = async (
  name,
  description,
  cookingTime,
  difficulty,
  ingredients,
  steps,
  moods,
) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [dishResult] = await connection.query(
      `
      INSERT INTO dishes (
        name,
        description,
        cooking_time,
        difficulty
      )
      VALUES (?, ?, ?, ?)
      `,
      [name, description, cookingTime, difficulty],
    );

    const dishId = dishResult.insertId;

    for (const ingredient of ingredients) {
      await connection.query(
        `
        INSERT INTO dish_ingredients (
          dish_id,
          ingredient_id,
          quantity,
          ingredient_type
        )
        VALUES (?, ?, ?, ?)
        `,
        [
          dishId,
          ingredient.ingredient_id,
          ingredient.quantity,
          ingredient.ingredient_type,
        ],
      );
    }

    for (const step of steps) {
      await connection.query(
        `
        INSERT INTO dish_steps (
          dish_id,
          step_number,
          instruction
        )
        VALUES (?, ?, ?)
        `,
        [dishId, step.step_number, step.instruction],
      );
    }

    for (const moodId of moods) {
      await connection.query(
        `
        INSERT INTO dish_moods (
          dish_id,
          mood_id
        )
        VALUES (?, ?)
        `,
        [dishId, moodId],
      );
    }

    await connection.commit();

    return getDishById(dishId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const updateDish = async (
  dishId,
  name,
  description,
  cookingTime,
  difficulty,
  ingredients,
  steps,
  moods,
) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [dishRows] = await connection.query(
      `
      SELECT id
      FROM dishes
      WHERE id = ?
      `,
      [dishId],
    );

    if (dishRows.length === 0) {
      const error = new Error("Dish not found");
      error.status = 404;
      throw error;
    }

    await connection.query(
      `
      UPDATE dishes
      SET
        name = ?,
        description = ?,
        cooking_time = ?,
        difficulty = ?
      WHERE id = ?
      `,
      [name, description, cookingTime, difficulty, dishId],
    );

    await connection.query(`DELETE FROM dish_ingredients WHERE dish_id = ?`, [
      dishId,
    ]);

    await connection.query(`DELETE FROM dish_steps WHERE dish_id = ?`, [
      dishId,
    ]);

    if (moods !== undefined) {
      await connection.query(`DELETE FROM dish_moods WHERE dish_id = ?`, [
        dishId,
      ]);
    }

    for (const ingredient of ingredients) {
      await connection.query(
        `
        INSERT INTO dish_ingredients (
          dish_id,
          ingredient_id,
          quantity,
          ingredient_type
        )
        VALUES (?, ?, ?, ?)
        `,
        [
          dishId,
          ingredient.ingredient_id,
          ingredient.quantity,
          ingredient.ingredient_type,
        ],
      );
    }

    for (const step of steps) {
      await connection.query(
        `
        INSERT INTO dish_steps (
          dish_id,
          step_number,
          instruction
        )
        VALUES (?, ?, ?)
        `,
        [dishId, step.step_number, step.instruction],
      );
    }

    if (moods !== undefined) {
      for (const moodId of moods) {
        await connection.query(
          `
          INSERT INTO dish_moods (
            dish_id,
            mood_id
          )
          VALUES (?, ?)
          `,
          [dishId, moodId],
        );
      }
    }

    await connection.commit();

    return getDishById(dishId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const deleteDish = async (dishId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [dishRows] = await connection.query(
      `
      SELECT id
      FROM dishes
      WHERE id = ?
      `,
      [dishId],
    );

    if (dishRows.length === 0) {
      const error = new Error("Dish not found");
      error.status = 404;
      throw error;
    }

    await connection.query(`DELETE FROM dish_ingredients WHERE dish_id = ?`, [
      dishId,
    ]);

    await connection.query(`DELETE FROM dish_steps WHERE dish_id = ?`, [
      dishId,
    ]);

    await connection.query(`DELETE FROM dish_moods WHERE dish_id = ?`, [
      dishId,
    ]);

    await connection.query(`DELETE FROM dishes WHERE id = ?`, [dishId]);

    await connection.commit();

    return {
      id: dishId,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  getDishes,
  getDishById,
  createDish,
  updateDish,
  deleteDish,
};
