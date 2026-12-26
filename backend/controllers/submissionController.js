
const Submission = require("../models/Submission");
const ActivityLog = require("../models/ActivityLog");
const Streak = require("../models/Streak");

const {
    getIndiaDate,
    getPreviousDate
} = require("../utils/streakUtils");

// UPDATE USER STREAK
const updateUserStreak = async (userId) => {
    const today = getIndiaDate();

    let streak = await Streak.findOne({ userId });

    // First successful proof submission
    if (!streak) {
        await Streak.create({
            userId,
            currentStreak: 1,
            longestStreak: 1,
            lastSubmissionDate: today,
            activeDates: [today]
        });

        return;
    }

    // Multiple submissions on the same day count only once
    if (streak.lastSubmissionDate === today) {
        return;
    }

    const yesterday = getPreviousDate(today);

    if (streak.lastSubmissionDate === yesterday) {
        streak.currentStreak += 1;
    } else {
        streak.currentStreak = 1;
    }

    streak.longestStreak = Math.max(
        streak.longestStreak,
        streak.currentStreak
    );

    streak.lastSubmissionDate = today;

    if (!streak.activeDates.includes(today)) {
        streak.activeDates.push(today);
    }

    await streak.save();
};

// SUBMIT TASK
const submitTask = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.userId;
        const taskId = req.params.taskId;

        const { description } = req.body || {};

        const task = await db.get(
            `SELECT t.*, c.end_date, c.challenge_id
             FROM Tasks t
             JOIN Challenges c ON t.challenge_id = c.challenge_id
             WHERE t.task_id = ?`,
            [taskId]
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const registration = await db.get(
            `SELECT * FROM Registrations
             WHERE user_id = ? AND challenge_id = ?`,
            [userId, task.challenge_id]
        );

        if (!registration) {
            return res.status(403).json({
                message: "Join the challenge before submitting a task"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Proof file is required"
            });
        }

        if (!description || !description.trim()) {
            return res.status(400).json({
                message: "Submission description is required"
            });
        }

        const submission = await Submission.create({
            userId,
            challengeId: task.challenge_id,
            taskId: task.task_id,
            description: description.trim(),
            filePath: req.file.path,
            status: "PENDING"
        });

        await ActivityLog.create({
            userId,
            activity: "TASK_SUBMITTED",
            description: `Submitted task ${task.task_id}`
        });

        // Update streak after successful proof submission
        try {
            await updateUserStreak(userId);
        } catch (streakError) {
            console.error("Streak update error:", streakError.message);
        }

        return res.status(201).json({
            message: "Task submitted successfully",
            submissionId: submission._id
                ? submission._id.toString()
                : "ID_NOT_FOUND",
            status: submission.status
        });

    } catch (error) {
        console.error("Submit task error:", error.message);

        return res.status(500).json({
            message: "Server error while submitting a task"
        });
    }
};

// GET MY ACHIEVEMENTS
const getMyAchievements = async (req, res) => {
    try {
        const userId = req.user.userId;

        const approvedSubmissions = await Submission.find({
            userId,
            status: "APPROVED"
        }).sort({ submittedAt: -1 });

        return res.status(200).json({
            message: "Achievements retrieved successfully",
            totalAchievements: approvedSubmissions.length,
            achievements: approvedSubmissions
        });

    } catch (error) {
        console.error("Get achievements error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving achievements"
        });
    }
};

module.exports = {
    submitTask,
    getMyAchievements
};
