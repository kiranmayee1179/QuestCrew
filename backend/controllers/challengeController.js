
const Notification = require("../models/Notification");

// CHECK CHALLENGE MANAGEMENT PERMISSION
const canManageChallenge = (user, challenge) => {
    const isAdmin =
        Array.isArray(user.roles) &&
        user.roles.includes("Admin");

    const isCreator =
        Number(challenge.creator_id) === Number(user.userId);

    return isAdmin || isCreator;
};


// CREATE CHALLENGE
const createChallenge = async (req, res) => {
    try {
        const db = req.app.locals.db;

        const {
            title,
            description,
            category,
            difficulty,
            start_date,
            end_date,
            max_participants,
            participation_type,
            xp_reward
        } = req.body;

        if (
            !title ||
            !description ||
            !category ||
            !difficulty ||
            !start_date ||
            !end_date
        ) {
            return res.status(400).json({
                message: "Please provide all required challenge details"
            });
        }

        if (new Date(end_date) < new Date(start_date)) {
            return res.status(400).json({
                message: "End date cannot be before start date"
            });
        }

        const result = await db.run(
            `INSERT INTO Challenges (
                creator_id,
                title,
                description,
                category,
                difficulty,
                start_date,
                end_date,
                max_participants,
                participation_type,
                xp_reward
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.userId,
                title.trim(),
                description.trim(),
                category,
                difficulty,
                start_date,
                end_date,
                max_participants || null,
                participation_type || "INDIVIDUAL",
                xp_reward || 100
            ]
        );

        // Notify all users except the challenge creator
        try {
            const users = await db.all(
                "SELECT user_id FROM Users WHERE user_id != ?",
                [req.user.userId]
            );

            if (users.length > 0) {
                const notifications = users.map((user) => ({
                    userId: user.user_id,
                    title: "New Challenge Available! 🚀",
                    message: `A new challenge "${title.trim()}" has been created. Explore it and start earning XP!`,
                    type: "CHALLENGE"
                }));

                await Notification.insertMany(notifications);
            }
        } catch (notificationError) {
            console.error(
                "Challenge notification error:",
                notificationError.message
            );
        }

        return res.status(201).json({
            message: "Challenge created successfully",
            challengeId: result.lastID
        });

    } catch (error) {
        console.error("Create challenge error:", error.message);

        return res.status(500).json({
            message: "Server error while creating challenge"
        });
    }
};


// GET ALL CHALLENGES
const getAllChallenges = async (req, res) => {
    try {
        const db = req.app.locals.db;

        const challenges = await db.all(
            `SELECT
                c.*,
                u.name AS creator_name
             FROM Challenges c
             LEFT JOIN Users u
             ON c.creator_id = u.user_id
             ORDER BY c.created_at DESC`
        );

        return res.status(200).json({
            message: "Challenges retrieved successfully",
            count: challenges.length,
            challenges
        });

    } catch (error) {
        console.error("Get challenges error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving challenges"
        });
    }
};


// GET CHALLENGE BY ID
const getChallengeById = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const { id } = req.params;

        const challenge = await db.get(
            `SELECT
                c.*,
                u.name AS creator_name
             FROM Challenges c
             LEFT JOIN Users u
             ON c.creator_id = u.user_id
             WHERE c.challenge_id = ?`,
            [id]
        );

        if (!challenge) {
            return res.status(404).json({
                message: "Challenge not found"
            });
        }

        return res.status(200).json({
            message: "Challenge retrieved successfully",
            challenge
        });

    } catch (error) {
        console.error("Get challenge error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving challenge"
        });
    }
};


// UPDATE CHALLENGE
const updateChallenge = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const { id } = req.params;

        const {
            title,
            description,
            category,
            difficulty,
            start_date,
            end_date,
            max_participants,
            participation_type,
            xp_reward
        } = req.body;

        const challenge = await db.get(
            "SELECT * FROM Challenges WHERE challenge_id = ?",
            [id]
        );

        if (!challenge) {
            return res.status(404).json({
                message: "Challenge not found"
            });
        }

        // Admin or challenge creator can update
        if (!canManageChallenge(req.user, challenge)) {
            return res.status(403).json({
                message: "You are not authorized to update this challenge"
            });
        }

        if (
            !title ||
            !description ||
            !category ||
            !difficulty ||
            !start_date ||
            !end_date
        ) {
            return res.status(400).json({
                message: "Please provide all required challenge details"
            });
        }

        const startDate = new Date(start_date);
        const endDate = new Date(end_date);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            endDate < startDate
        ) {
            return res.status(400).json({
                message: "Please provide valid challenge dates"
            });
        }

        await db.run(
            `UPDATE Challenges
             SET title = ?,
                 description = ?,
                 category = ?,
                 difficulty = ?,
                 start_date = ?,
                 end_date = ?,
                 max_participants = ?,
                 participation_type = ?,
                 xp_reward = ?
             WHERE challenge_id = ?`,
            [
                title.trim(),
                description.trim(),
                category,
                difficulty,
                start_date,
                end_date,
                max_participants || null,
                participation_type || "INDIVIDUAL",
                xp_reward || 100,
                id
            ]
        );

        return res.status(200).json({
            message: "Challenge updated successfully"
        });

    } catch (error) {
        console.error("Update challenge error:", error.message);

        return res.status(500).json({
            message: "Server error while updating challenge"
        });
    }
};


// DELETE CHALLENGE
const deleteChallenge = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const challengeId = req.params.id;

        const challenge = await db.get(
            "SELECT * FROM Challenges WHERE challenge_id = ?",
            [challengeId]
        );

        if (!challenge) {
            return res.status(404).json({
                message: "Challenge not found"
            });
        }

        // Admin or challenge creator can delete
        if (!canManageChallenge(req.user, challenge)) {
            return res.status(403).json({
                message: "You are not allowed to delete this challenge"
            });
        }

        const registrations = await db.get(
            `SELECT COUNT(*) AS count
             FROM Registrations
             WHERE challenge_id = ?`,
            [challengeId]
        );

        const tasks = await db.get(
            `SELECT COUNT(*) AS count
             FROM Tasks
             WHERE challenge_id = ?`,
            [challengeId]
        );

        if (registrations.count > 0 || tasks.count > 0) {
            return res.status(409).json({
                message: "Cannot delete a challenge that has registrations or tasks"
            });
        }

        await db.run(
            "DELETE FROM Challenges WHERE challenge_id = ?",
            [challengeId]
        );

        return res.status(200).json({
            message: "Challenge deleted successfully"
        });

    } catch (error) {
        console.error("Delete challenge error:", error.message);

        return res.status(500).json({
            message: "Server error while deleting challenge"
        });
    }
};


module.exports = {
    createChallenge,
    getAllChallenges,
    getChallengeById,
    updateChallenge,
    deleteChallenge
};
