const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
    submitTask,
    getMyAchievements
} = require("../controllers/submissionController");

// Get achievements of logged-in user
router.get("/achievements", authMiddleware, getMyAchievements);

// Submit task proof
router.post("/:taskId", authMiddleware, upload.single("proof"), submitTask);

module.exports = router;