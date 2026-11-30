const usersService = require("../services/users.service");

const getMe = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await usersService.getUserById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get user",
    });
  }
};

const updateMe = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    const user = await usersService.updateUser(userId, name, email);

    res.json({
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    console.error(error);

    res.status(error.status || 500).json({
      message: error.message || "Failed to update user",
    });
  }
};

module.exports = {
  getMe,
  updateMe,
};
