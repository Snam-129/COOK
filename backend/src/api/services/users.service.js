const pool = require("../../config/database");

const getUserById = async (userId) => {
  const [rows] = await pool.query(
    `
    SELECT
      id,
      name,
      email,
      avatar,
      created_at
    FROM users
    WHERE id = ?
    `,
    [userId],
  );

  return rows[0];
};

const updateUser = async (userId, name) => {
  await pool.query(
    `
    UPDATE users
    SET name = ?
    WHERE id = ?
    `,
    [name, userId],
  );

  return getUserById(userId);
};

module.exports = {
  getUserById,
  updateUser,
};
