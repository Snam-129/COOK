const express = require("express");

const authRoutes = require("./auth.routes");
const usersRoutes = require("./users.routes");
const ingredientsRoutes = require("./ingredients.routes");
const dishesRoutes = require("./dishes.routes");
const moodsRoutes = require("./moods.routes");
const pantryRoutes = require("./pantry.routes");
const shoppingListRoutes = require("./shoppingList.routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/ingredients", ingredientsRoutes);
router.use("/dishes", dishesRoutes);
router.use("/moods", moodsRoutes);
router.use("/pantry", pantryRoutes);
router.use("/shopping-list", shoppingListRoutes);

router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Cook API is running",
  });
});

module.exports = router;
