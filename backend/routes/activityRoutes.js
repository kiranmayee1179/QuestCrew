const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getActivityHistory } = require("../controllers/activityController");

router.get("/", authMiddleware, getActivityHistory);

module.exports = router;