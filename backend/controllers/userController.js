
const getLevelDetails = require("../utils/levelSystem");

// GET USER PROFILE
const getProfile = async (req, res) => {
    try {
        const db = req.app.locals.db;

        const user = await db.get(
            `SELECT user_id, name, email, total_xp, level, created_at
             FROM Users
             WHERE user_id = ?`,
            [req.user.userId]
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const levelDetails = getLevelDetails(user.total_xp);

        return res.status(200).json({
            message: "Profile retrieved successfully",
            user: {
                userId: user.user_id,
                name: user.name,
                email: user.email,
                totalXP: user.total_xp,
                level: levelDetails.level,
                rank: levelDetails.rank,
                badge: levelDetails.badge,
                badgeTier: levelDetails.tier,
                nextLevelXP: levelDetails.nextLevelXP,
                progressXP: levelDetails.progressXP,
                progressPercentage: levelDetails.progressPercentage,
                createdAt: user.created_at
            }
        });

    } catch (error) {
        console.error("Profile error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving profile"
        });
    }
};

// GET ALL USERS FOR TEAM INVITATIONS
const getAllUsers = async (req, res) => {
    try {
        const db = req.app.locals.db;

        const users = await db.all(
            `SELECT user_id, name, email
             FROM Users
             WHERE user_id != ?
             ORDER BY name ASC`,
            [req.user.userId]
        );

        return res.status(200).json({
            message: "Users retrieved successfully",
            users
        });

    } catch (error) {
        console.error("Get users error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving users"
        });
    }
};

module.exports = {
    getProfile,
    getAllUsers
};
