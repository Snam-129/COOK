const pool = require("../../config/database");

const getUserById = async (userId) => {
  const [rows] = await pool.query(
    `
    SELECT
      id,
      name,
      email,
      created_at
    FROM users
    WHERE id = ?
    `,
    [userId],
  );

  return rows[0];
};

const updateUser = async (userId, name, email) => {
  const [existingUsers] = await pool.query(
    `
    SELECT id
    FROM users
    WHERE email = ?
      AND id != ?
    `,
    [email, userId],
  );

  if (existingUsers.length > 0) {
    const error = new Error("Email already exists");
    error.status = 409;
    throw error;
  }

  await pool.query(
    `
    UPDATE users
    SET name = ?, email = ?
    WHERE id = ?
    `,
    [name, email, userId],
  );

  return getUserById(userId);
};

module.exports = {
  getUserById,
  updateUser,
};
