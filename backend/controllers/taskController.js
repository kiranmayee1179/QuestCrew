
const createTask = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.userId;
        const challengeId = req.params.id;

        const { title, description, xp_reward } = req.body;

        if (!title || !title.trim()) {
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

        if (Number(challenge.creator_id) !== Number(userId)) {
            return res.status(403).json({
                message: "Only the challenge creator can add tasks"
            });
        }

        const reward = xp_reward === undefined ? 10 : Number(xp_reward);

        if (!Number.isInteger(reward) || reward < 0) {
            return res.status(400).json({
                message: "XP reward must be a non-negative integer"
            });
        }

        const result = await db.run(
            `INSERT INTO Tasks
             (challenge_id, title, description, xp_reward)
             VALUES (?, ?, ?, ?)`,
            [challengeId, title.trim(), description || "", reward]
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


module.exports = {
    createTask,
    getChallengeTasks
};
