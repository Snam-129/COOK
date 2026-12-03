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
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Name is required",
      });
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "email")) {
      return res.status(400).json({
        message: "Email cannot be changed",
      });
    }

    const user = await usersService.updateUser(userId, name);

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
