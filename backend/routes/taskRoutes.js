
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createTask,
    getChallengeTasks,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

// Get all tasks of a challenge
router.get("/:id", getChallengeTasks);

// Create a task
router.post("/:id", authMiddleware, createTask);

// Edit a task
router.put("/edit/:taskId", authMiddleware, updateTask);

// Delete a task
router.delete("/delete/:taskId", authMiddleware, deleteTask);

module.exports = router;
