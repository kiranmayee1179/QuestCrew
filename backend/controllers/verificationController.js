
const Submission = require("../models/Submission");
const VerificationHistory = require("../models/VerificationHistory");
const ActivityLog = require("../models/ActivityLog");
const Notification = require("../models/Notification");
const getLevelDetails = require("../utils/levelSystem");
const path = require("path");
const fs = require("fs");

// GET ALL PENDING SUBMISSIONS FOR ADMIN
const getPendingSubmissions = async (req, res) => {
    try {
        const db = req.app.locals.db;

        const submissions = await Submission.find({
            status: "PENDING"
        }).sort({ submittedAt: -1 }).lean();

        const pendingSubmissions = await Promise.all(
            submissions.map(async (submission) => {
                const user = await db.get(
                    `SELECT name, email FROM Users WHERE user_id = ?`,
                    [submission.userId]
                );

                const challenge = await db.get(
                    `SELECT title FROM Challenges WHERE challenge_id = ?`,
                    [submission.challengeId]
                );

                const task = await db.get(
                    `SELECT title, xp_reward FROM Tasks WHERE task_id = ?`,
                    [submission.taskId]
                );

                return {
                    ...submission,
                    userName: user?.name || "Unknown User",
                    userEmail: user?.email || "",
                    challengeTitle: challenge?.title || "Unknown Challenge",
                    taskTitle: task?.title || "Unknown Task",
                    xpReward: task?.xp_reward || 0
                };
            })
        );

        return res.status(200).json({
            totalPending: pendingSubmissions.length,
            submissions: pendingSubmissions
        });

    } catch (error) {
        console.error("Get pending submissions error:", error.message);
        return res.status(500).json({
            message: "Unable to retrieve pending submissions"
        });
    }
};


// VIEW SUBMISSION PROOF
const viewSubmissionProof = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const reviewerId = req.user.userId;

        const submission = await Submission.findById(req.params.id);

        if (!submission) {
            return res.status(404).json({
                message: "Submission not found"
            });
        }

        const challenge = await db.get(
            `SELECT creator_id FROM Challenges WHERE challenge_id = ?`,
            [submission.challengeId]
        );

        const roles = req.user.roles || [];

        if (
            !roles.includes("Admin") &&
            challenge?.creator_id !== reviewerId
        ) {
            return res.status(403).json({
                message: "You are not allowed to view this proof"
            });
        }

        const uploadsDirectory = path.resolve(__dirname, "../uploads");
        const fileName = path.basename(submission.filePath);
        const filePath = path.join(uploadsDirectory, fileName);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                message: "Proof file not found"
            });
        }

        return res.sendFile(filePath);

    } catch (error) {
        console.error("View proof error:", error.message);
        return res.status(500).json({
            message: "Unable to view submission proof"
        });
    }
};


// APPROVE OR REJECT SUBMISSION
const reviewSubmission = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const reviewerId = req.user.userId;
        const submissionId = req.params.id;
        const { action, comment } = req.body || {};

        if (!["APPROVED", "REJECTED"].includes(action)) {
            return res.status(400).json({
                message: "Action must be APPROVED or REJECTED"
            });
        }

        const submission = await Submission.findById(submissionId);

        if (!submission) {
            return res.status(404).json({
                message: "Submission not found"
            });
        }

        const challenge = await db.get(
            `SELECT creator_id FROM Challenges
             WHERE challenge_id = ?`,
            [submission.challengeId]
        );

        if (!challenge) {
            return res.status(404).json({
                message: "Challenge not found"
            });
        }

        const roles = req.user.roles || [];

        if (
            !roles.includes("Admin") &&
            challenge.creator_id !== reviewerId
        ) {
            return res.status(403).json({
                message: "Only Admin or the challenge creator can review this submission"
            });
        }

        if (submission.status !== "PENDING") {
            return res.status(409).json({
                message: "This submission has already been reviewed"
            });
        }

        const task = await db.get(
            `SELECT xp_reward FROM Tasks WHERE task_id = ?`,
            [submission.taskId]
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const userBeforeXP = await db.get(
            `SELECT total_xp, level FROM Users WHERE user_id = ?`,
            [submission.userId]
        );

        if (!userBeforeXP) {
            return res.status(404).json({
                message: "Submitting user not found"
            });
        }

        let previousLevel = getLevelDetails(
            userBeforeXP.total_xp
        ).level;

        let newTotalXP = userBeforeXP.total_xp;
        let newLevel = previousLevel;

        // Award XP only when approved
        if (action === "APPROVED") {

            newTotalXP = userBeforeXP.total_xp + task.xp_reward;
            newLevel = getLevelDetails(newTotalXP).level;

            await db.run("BEGIN IMMEDIATE TRANSACTION");

            try {
                await db.run(
                    `INSERT INTO XP_Transactions
                    (user_id, challenge_id, task_id, xp_earned, reason)
                    VALUES (?, ?, ?, ?, ?)`,
                    [
                        submission.userId,
                        submission.challengeId,
                        submission.taskId,
                        task.xp_reward,
                        "Task submission approved"
                    ]
                );

                await db.run(
                    `UPDATE Users
                     SET total_xp = total_xp + ?,
                         level = CAST((total_xp + ?) / 100 AS INTEGER) + 1
                     WHERE user_id = ?`,
                    [
                        task.xp_reward,
                        task.xp_reward,
                        submission.userId
                    ]
                );

                await db.run("COMMIT");

            } catch (error) {
                await db.run("ROLLBACK");
                throw error;
            }
        }

        // Update submission status
        submission.status = action;
        await submission.save();

        // Save verification history
        await VerificationHistory.create({
            submissionId: submission._id,
            reviewedBy: reviewerId,
            action,
            comment: comment || ""
        });

        // Save activity history
        await ActivityLog.create({
            userId: reviewerId,
            activity: `SUBMISSION_${action}`,
            description: `Reviewed submission ${submissionId}`
        });

        // Notify the student about approval or rejection
        await Notification.create({
            userId: submission.userId,
            title: action === "APPROVED"
                ? "Task Approved! 🎉"
                : "Task Submission Rejected",
            message: action === "APPROVED"
                ? `Your task submission has been approved. You earned ${task.xp_reward} XP!`
                : `Your task submission was rejected. Reason: ${comment || "No comment provided."}`,
            type: action === "APPROVED"
                ? "TASK_APPROVED"
                : "TASK_REJECTED"
        });

        // XP earned notification
        if (action === "APPROVED") {

            await Notification.create({
                userId: submission.userId,
                title: "XP Earned! ⭐",
                message: `Congratulations! You earned ${task.xp_reward} XP. Your total XP is now ${newTotalXP}.`,
                type: "XP"
            });

            // Level up notification
            if (newLevel > previousLevel) {
                await Notification.create({
                    userId: submission.userId,
                    title: "Level Up! 🚀",
                    message: `Amazing! You reached Level ${newLevel}. Keep completing challenges!`,
                    type: "LEVEL_UP"
                });
            }
        }

        return res.status(200).json({
            message: `Submission ${action.toLowerCase()} successfully`,
            submissionId,
            status: action,
            xpAwarded: action === "APPROVED" ? task.xp_reward : 0,
            previousLevel,
            newLevel,
            newTotalXP
        });

    } catch (error) {
        console.error("Review submission error:", error.message);

        return res.status(500).json({
            message: "Server error while reviewing submission"
        });
    }
};


module.exports = {
    getPendingSubmissions,
    reviewSubmission,
    viewSubmissionProof
};
