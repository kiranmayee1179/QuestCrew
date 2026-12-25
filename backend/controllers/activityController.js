const ActivityLog = require("../models/ActivityLog");

const getActivityHistory = async (req, res) => {
    try {
        const userId = req.user.userId;

        const activities = await ActivityLog.find({ userId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Activity history retrieved successfully",
            totalActivities: activities.length,
            activities
        });

    } catch (error) {
        console.error("Activity history error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving activity history"
        });
    }
};

module.exports = { getActivityHistory };