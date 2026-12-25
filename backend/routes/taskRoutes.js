
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createTask,
    getChallengeTasks
} = require("../controllers/taskController");

// Get all tasks of a challenge
router.get("/:id", getChallengeTasks);

// Create a task for a challenge
router.post("/:id", authMiddleware, createTask);

module.exports = router;
