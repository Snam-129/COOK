const pool = require("../../config/database");

const ALLOWED_CATEGORIES = [
  "Thịt",
  "Hải sản",
  "Sữa và trứng",
  "Rau củ",
  "Trái cây",
  "Ngũ cốc",
  "Thực phẩm thực vật",
  "Chất béo",
  "Gia vị",
  "Các loại đậu",
];

const DEFAULT_PAGE_SIZE = 10;

const normalizeCategory = (category) => {
  if (typeof category !== "string") {
    return null;
  }

  const normalizedInput = category.trim().toLowerCase();
  if (!normalizedInput) {
    return null;
  }

  return (
    ALLOWED_CATEGORIES.find((item) => item.toLowerCase() === normalizedInput) ||
    null
  );
};

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const normalizeFilter = (filter) => {
  if (typeof filter !== "string") {
    return "all";
  }

  const normalized = filter.trim().toLowerCase();
  if (["low", "sap_het", "sắp hết"].includes(normalized)) {
    return "low";
  }
  if (["sufficient", "con_du", "còn đủ"].includes(normalized)) {
    return "sufficient";
  }
  return "all";
};

const getPantryByUserId = async (userId, options = {}) => {
  const search =
    typeof options.search === "string" ? options.search.trim() : "";
  const filter = normalizeFilter(options.filter);

  const lowPage = parsePositiveInt(
    options.lowPage ?? (filter === "low" ? options.page : undefined),
    1,
  );
  const lowLimit = parsePositiveInt(
    options.lowLimit ?? (filter === "low" ? options.limit : undefined),
    DEFAULT_PAGE_SIZE,
  );

  const sufficientPage = parsePositiveInt(
    options.sufficientPage ??
      (filter === "sufficient" ? options.page : undefined),
    1,
  );
  const sufficientLimit = parsePositiveInt(
    options.sufficientLimit ??
      (filter === "sufficient" ? options.limit : undefined),
    DEFAULT_PAGE_SIZE,
  );

  const baseConditions = ["p.user_id = ?"];
  const baseParams = [userId];

  if (search) {
    baseConditions.push("LOWER(TRIM(i.name)) LIKE LOWER(?)");
    baseParams.push(`%${search}%`);
  }

  const buildGroupData = async (isLowValue, page, limit) => {
    const conditions = [...baseConditions, "p.is_low = ?"];
    const params = [...baseParams, isLowValue];
    const whereClause = `WHERE ${conditions.join(" AND ")}`;

    const [[{ total }]] = await pool.query(
      `
      SELECT COUNT(*) AS total
      FROM pantry p
      JOIN ingredients i
        ON p.ingredient_id = i.id
      ${whereClause}
      `,
      params,
    );

    const totalPages = total > 0 ? Math.ceil(total / limit) : 0;
    const offset = (page - 1) * limit;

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
      ${whereClause}
      ORDER BY LOWER(TRIM(i.name)) ASC, p.id ASC
      LIMIT ? OFFSET ?
      `,
      [...params, limit, offset],
    );

    return {
      items: rows,
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    };
  };

  const emptyGroup = (page, limit) => ({
    items: [],
    page,
    limit,
    total: 0,
    totalPages: 0,
    hasMore: false,
  });

  const lowGroup =
    filter === "all" || filter === "low"
      ? await buildGroupData(1, lowPage, lowLimit)
      : emptyGroup(lowPage, lowLimit);

  const sufficientGroup =
    filter === "all" || filter === "sufficient"
      ? await buildGroupData(0, sufficientPage, sufficientLimit)
      : emptyGroup(sufficientPage, sufficientLimit);

  return {
    filter,
    search,
    low: lowGroup,
    sufficient: sufficientGroup,
    items: [...lowGroup.items, ...sufficientGroup.items],
  };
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

  const [existingPantryRows] = await pool.query(
    `
    SELECT id
    FROM pantry
    WHERE user_id = ?
      AND ingredient_id = ?
    `,
    [userId, ingredientId],
  );

  if (existingPantryRows.length > 0) {
    const error = new Error("Ingredient already exists in pantry");
    error.status = 409;
    throw error;
  }

  const normalizedIsLow = Boolean(isLow);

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
    [userId, ingredientId, quantity, normalizedIsLow],
  );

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
    [result.insertId, userId],
  );

  return rows[0];
};

const createAndAddPantryItem = async (
  userId,
  { name, category, quantity, isLow = false },
) => {
  const trimmedName = String(name).trim();
  const validCategory = normalizeCategory(category);

  if (!validCategory) {
    const error = new Error(
      `Invalid category. Allowed categories: ${ALLOWED_CATEGORIES.join(", ")}`,
    );
    error.status = 400;
    throw error;
  }

  const normalizedIsLow = Boolean(isLow);
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [duplicateIngredientRows] = await connection.query(
      `
      SELECT id
      FROM ingredients
      WHERE LOWER(TRIM(name)) = LOWER(?)
      `,
      [trimmedName],
    );

    if (duplicateIngredientRows.length > 0) {
      const error = new Error("Ingredient name already exists");
      error.status = 409;
      throw error;
    }

    const [ingredientResult] = await connection.query(
      `
      INSERT INTO ingredients (
        name,
        category
      )
      VALUES (?, ?)
      `,
      [trimmedName, validCategory],
    );

    const ingredientId = ingredientResult.insertId;

    const [pantryResult] = await connection.query(
      `
      INSERT INTO pantry (
        user_id,
        ingredient_id,
        quantity,
        is_low
      )
      VALUES (?, ?, ?, ?)
      `,
      [userId, ingredientId, quantity, normalizedIsLow],
    );

    await connection.commit();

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
      [pantryResult.insertId, userId],
    );

    return rows[0];
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const updatePantryItem = async (pantryId, userId, updates = {}) => {
  const [currentRows] = await pool.query(
    `
    SELECT id, quantity, is_low
    FROM pantry
    WHERE id = ?
      AND user_id = ?
    `,
    [pantryId, userId],
  );

  if (currentRows.length === 0) {
    const error = new Error("Pantry item not found");
    error.status = 404;
    throw error;
  }

  const currentItem = currentRows[0];
  const nextQuantity =
    updates.quantity !== undefined ? updates.quantity : currentItem.quantity;
  const nextIsLow =
    updates.is_low !== undefined
      ? Boolean(updates.is_low)
      : Boolean(currentItem.is_low);

  await pool.query(
    `
    UPDATE pantry
    SET
      quantity = ?,
      is_low = ?
    WHERE id = ?
      AND user_id = ?
    `,
    [nextQuantity, nextIsLow, pantryId, userId],
  );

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
    id: Number(pantryId),
  };
};

const getSuggestedDishesByUserId = async (userId) => {
  const [pantryRows] = await pool.query(
    `
    SELECT DISTINCT ingredient_id
    FROM pantry
    WHERE user_id = ?
    `,
    [userId],
  );

  const pantryIngredientIds = new Set(
    pantryRows.map((row) => Number(row.ingredient_id)),
  );

  if (pantryIngredientIds.size === 0) {
    return {
      pantry_ingredient_count: 0,
      ready_dishes: [],
      partial_dishes: [],
      suggestions: [],
    };
  }

  const [rows] = await pool.query(
    `
    SELECT
      d.id AS dish_id,
      d.name,
      d.description,
      d.cooking_time,
      d.difficulty,
      di.ingredient_id,
      di.quantity,
      di.ingredient_type,
      i.name AS ingredient_name,
      i.category AS ingredient_category
    FROM dishes d
    JOIN dish_ingredients di
      ON d.id = di.dish_id
    JOIN ingredients i
      ON di.ingredient_id = i.id
    ORDER BY d.id ASC, di.id ASC
    `,
  );

  const dishMap = new Map();

  for (const row of rows) {
    const dishId = Number(row.dish_id);
    if (!dishMap.has(dishId)) {
      dishMap.set(dishId, {
        id: dishId,
        name: row.name,
        description: row.description,
        cooking_time: row.cooking_time,
        difficulty: row.difficulty,
        total_ingredients: 0,
        matched_count: 0,
        missing_count: 0,
        match_percentage: 0,
        can_make: false,
        matched_ingredients: [],
        missing_ingredients: [],
      });
    }

    const dish = dishMap.get(dishId);
    const ingredientId = Number(row.ingredient_id);
    const ingredientInfo = {
      ingredient_id: ingredientId,
      name: row.ingredient_name,
      category: row.ingredient_category,
      quantity: row.quantity,
      ingredient_type: row.ingredient_type,
    };

    dish.total_ingredients += 1;

    if (pantryIngredientIds.has(ingredientId)) {
      dish.matched_count += 1;
      dish.matched_ingredients.push(ingredientInfo);
    } else {
      dish.missing_count += 1;
      dish.missing_ingredients.push(ingredientInfo);
    }
  }

  const suggestions = Array.from(dishMap.values())
    .filter((dish) => dish.matched_count > 0)
    .map((dish) => ({
      ...dish,
      can_make: dish.missing_count === 0,
      match_percentage:
        dish.total_ingredients > 0
          ? Math.round((dish.matched_count / dish.total_ingredients) * 100)
          : 0,
    }))
    .sort((a, b) => {
      if (a.can_make !== b.can_make) {
        return a.can_make ? -1 : 1;
      }
      if (a.missing_count !== b.missing_count) {
        return a.missing_count - b.missing_count;
      }
      if (b.match_percentage !== a.match_percentage) {
        return b.match_percentage - a.match_percentage;
      }
      return String(a.name).localeCompare(String(b.name), "vi");
    });

  return {
    pantry_ingredient_count: pantryIngredientIds.size,
    ready_dishes: suggestions.filter((dish) => dish.can_make),
    partial_dishes: suggestions.filter((dish) => !dish.can_make),
    suggestions,
  };
};

module.exports = {
  ALLOWED_CATEGORIES,
  DEFAULT_PAGE_SIZE,
  normalizeCategory,
  getPantryByUserId,
  addPantryItem,
  createAndAddPantryItem,
  updatePantryItem,
  deletePantryItem,
  getSuggestedDishesByUserId,
};
