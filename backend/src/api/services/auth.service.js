const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const pool = require("../../config/database");

const register = async (name, email, password) => {
  const [existingUsers] = await pool.query(
    "SELECT id FROM users WHERE email = ?",
    [email],
  );

  if (existingUsers.length > 0) {
    const error = new Error("Email already exists");
    error.status = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const [result] = await pool.query(
    `
    INSERT INTO users (name, email, password)
    VALUES (?, ?, ?)
    `,
    [name, email, hashedPassword],
  );

  return {
    id: result.insertId,
    name,
    email,
  };
};

const login = async (email, password) => {
  const [rows] = await pool.query(
    `
    SELECT id, name, email, password
    FROM users
    WHERE email = ?
    `,
    [email],
  );

  if (rows.length === 0) {
    const error = new Error("Invalid email or password");
    error.status = 401;
    throw error;
  }

  const user = rows[0];

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.status = 401;
    throw error;
  }

  const token = jwt.sign(
    {
      userId: user.id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  };
};

module.exports = {
  register,
  login,
};
