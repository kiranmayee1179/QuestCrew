
const Streak = require("../models/Streak");
const { getIndiaDate } = require("../utils/streakUtils");

// GET MY STREAK
const getMyStreak = async (req, res) => {
    try {
        const userId = req.user.userId;
        const today = getIndiaDate();

        const streak = await Streak.findOne({ userId });

        if (!streak) {
            return res.status(200).json({
                message: "Streak retrieved successfully",
                currentStreak: 0,
                longestStreak: 0,
                lastSubmissionDate: null,
                activeDates: [],
                submittedToday: false
            });
        }

        // A streak is active if the last submission was today or yesterday
        const yesterday = require("../utils/streakUtils")
            .getPreviousDate(today);

        const isActive =
            streak.lastSubmissionDate === today ||
            streak.lastSubmissionDate === yesterday;

        return res.status(200).json({
            message: "Streak retrieved successfully",
            currentStreak: isActive ? streak.currentStreak : 0,
            longestStreak: streak.longestStreak,
            lastSubmissionDate: streak.lastSubmissionDate,
            activeDates: streak.activeDates,
            submittedToday: streak.lastSubmissionDate === today
        });

    } catch (error) {
        console.error("Get streak error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving streak"
        });
    }
};

module.exports = { getMyStreak };
