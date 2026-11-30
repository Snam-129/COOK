const express = require("express");

const authMiddleware = require("../../middleware/auth.middleware");

const { getMe, updateMe } = require("../controllers/users.controller");

const router = express.Router();

router.get("/me", authMiddleware, getMe);
router.patch("/me", authMiddleware, updateMe);

module.exports = router;
