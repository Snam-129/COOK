const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const pool = require("../../config/database");

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
);

const googleLogin = async (code) => {
  const { tokens } = await googleClient.getToken({
    code,
    redirect_uri: "postmessage",
  });

  const ticket = await googleClient.verifyIdToken({
    idToken: tokens.id_token,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const {
    email,
    name,
    picture,
    sub: googleId,
    email_verified,
  } = ticket.getPayload();

  if (!email || !email_verified) {
    const error = new Error("Email Google chưa được xác minh");
    error.status = 401;
    throw error;
  }

  const [existingUsers] = await pool.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
  );

  let user;

  if (existingUsers.length > 0) {
    user = existingUsers[0];
    if (!user.google_id) {
      await pool.query(
        "UPDATE users SET google_id = ?, avatar = ?, provider = 'google' WHERE id = ?",
        [googleId, picture, user.id],
      );
    }
  } else {
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, provider, google_id, avatar) VALUES (?, ?, NULL, 'google', ?, ?)",
      [name, email, googleId, picture],
    );
    user = { id: result.insertId, name, email, avatar: picture };
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar || picture,
    },
  };
};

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
    `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`,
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
    `SELECT id, name, email, password FROM users WHERE email = ?`,
    [email],
  );

  if (rows.length === 0) {
    const error = new Error("Invalid email or password");
    error.status = 401;
    throw error;
  }

  const user = rows[0];

  const isPasswordValid = user.password
    ? await bcrypt.compare(password, user.password)
    : false;

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.status = 401;
    throw error;
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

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
  googleLogin,
};
