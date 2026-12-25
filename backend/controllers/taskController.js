
const Submission = require("../models/Submission");

// CHECK TASK MANAGEMENT PERMISSION
const canManageTask = (user, challenge) => {
    const isAdmin =
        Array.isArray(user.roles) &&
        user.roles.includes("Admin");

    const isCreator =
        Number(challenge.creator_id) === Number(user.userId);

    return isAdmin || isCreator;
};

// CREATE TASK
const createTask = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.userId;
        const challengeId = req.params.id;

        const { title, description, xp_reward } = req.body;

        if (!title || typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const challenge = await db.get(
            "SELECT * FROM Challenges WHERE challenge_id = ?",
            [challengeId]
        );

        if (!challenge) {
            return res.status(404).json({
                message: "Challenge not found"
            });
        }

        if (!canManageTask(req.user, challenge)) {
            return res.status(403).json({
                message: "Only Admin or the challenge creator can manage tasks"
            });
        }

        const reward =
            xp_reward === undefined ? 10 : Number(xp_reward);

        if (!Number.isInteger(reward) || reward < 0) {
            return res.status(400).json({
                message: "XP reward must be a non-negative integer"
            });
        }

        const result = await db.run(
            `INSERT INTO Tasks
             (challenge_id, title, description, xp_reward)
             VALUES (?, ?, ?, ?)`,
            [
                challengeId,
                title.trim(),
                description || "",
                reward
            ]
        );

        return res.status(201).json({
            message: "Task created successfully",
            taskId: result.lastID,
            challengeId: Number(challengeId),
            title: title.trim(),
            xp_reward: reward
        });

    } catch (error) {
        console.error("Create task error:", error.message);

        return res.status(500).json({
            message: "Server error while creating task"
        });
    }
};

// GET CHALLENGE TASKS
const getChallengeTasks = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const challengeId = req.params.id;

        const challenge = await db.get(
            "SELECT challenge_id FROM Challenges WHERE challenge_id = ?",
            [challengeId]
        );

        if (!challenge) {
            return res.status(404).json({
                message: "Challenge not found"
            });
        }

        const tasks = await db.all(
            `SELECT task_id, challenge_id, title, description, xp_reward
             FROM Tasks
             WHERE challenge_id = ?
             ORDER BY task_id ASC`,
            [challengeId]
        );

        return res.status(200).json({
            message: "Tasks retrieved successfully",
            challengeId: Number(challengeId),
            totalTasks: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get tasks error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving tasks"
        });
    }
};

// EDIT TASK
const updateTask = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const taskId = req.params.taskId;

        const { title, description, xp_reward } = req.body;

        const task = await db.get(
            `SELECT * FROM Tasks WHERE task_id = ?`,
            [taskId]
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const challenge = await db.get(
            `SELECT * FROM Challenges WHERE challenge_id = ?`,
            [task.challenge_id]
        );

        if (!canManageTask(req.user, challenge)) {
            return res.status(403).json({
                message: "You cannot edit this task"
            });
        }

        const updatedTitle =
            title === undefined ? task.title : title.trim();

        if (!updatedTitle) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const updatedDescription =
            description === undefined ? task.description : description;

        const updatedReward =
            xp_reward === undefined
                ? task.xp_reward
                : Number(xp_reward);

        if (!Number.isInteger(updatedReward) || updatedReward < 0) {
            return res.status(400).json({
                message: "XP reward must be a non-negative integer"
            });
        }

        await db.run(
            `UPDATE Tasks
             SET title = ?, description = ?, xp_reward = ?
             WHERE task_id = ?`,
            [
                updatedTitle,
                updatedDescription || "",
                updatedReward,
                taskId
            ]
        );

        return res.status(200).json({
            message: "Task updated successfully"
        });

    } catch (error) {
        console.error("Update task error:", error.message);

        return res.status(500).json({
            message: "Server error while updating task"
        });
    }
};

// DELETE TASK
const deleteTask = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const taskId = req.params.taskId;

        const task = await db.get(
            `SELECT * FROM Tasks WHERE task_id = ?`,
            [taskId]
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const challenge = await db.get(
            `SELECT * FROM Challenges WHERE challenge_id = ?`,
            [task.challenge_id]
        );

        if (!canManageTask(req.user, challenge)) {
            return res.status(403).json({
                message: "You cannot delete this task"
            });
        }

        // Check MongoDB submissions
        const submissionExists = await Submission.exists({
            taskId: Number(taskId)
        });

        if (submissionExists) {
            return res.status(400).json({
                message: "Cannot delete a task that has submissions"
            });
        }

        // Check XP transaction history
        const xpExists = await db.get(
            `SELECT transaction_id
             FROM XP_Transactions
             WHERE task_id = ?
             LIMIT 1`,
            [taskId]
        );

        if (xpExists) {
            return res.status(400).json({
                message: "Cannot delete a task with existing XP transactions"
            });
        }

        await db.run(
            `DELETE FROM Tasks WHERE task_id = ?`,
            [taskId]
        );

        return res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error("Delete task error:", error.message);

        return res.status(500).json({
            message: "Server error while deleting task"
        });
    }
};

module.exports = {
    createTask,
    getChallengeTasks,
    updateTask,
    deleteTask
};
