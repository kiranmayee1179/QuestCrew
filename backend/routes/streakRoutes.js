
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getMyStreak } = require("../controllers/streakController");

router.get("/my", authMiddleware, getMyStreak);

module.exports = router;
