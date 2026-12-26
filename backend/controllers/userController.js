
const getLevelDetails = require("../utils/levelSystem");

// AVAILABLE GAMING AVATARS
const AVAILABLE_AVATARS = [
    "avatar_01", "avatar_02", "avatar_03", "avatar_04",
    "avatar_05", "avatar_06", "avatar_07", "avatar_08",
    "avatar_09", "avatar_10", "avatar_11", "avatar_12",
    "avatar_13", "avatar_14", "avatar_15", "avatar_16",
    "avatar_17", "avatar_18", "avatar_19", "avatar_20"
];

// GET USER PROFILE
const getProfile = async (req, res) => {
    try {
        const db = req.app.locals.db;

        const user = await db.get(
            `SELECT user_id, name, email, total_xp, level,
                    created_at, avatar_id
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
                avatarId: user.avatar_id || "avatar_01",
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

// UPDATE USER AVATAR
const updateAvatar = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.userId;
        const { avatarId } = req.body;

        if (!avatarId) {
            return res.status(400).json({
                message: "Avatar ID is required"
            });
        }

        if (!AVAILABLE_AVATARS.includes(avatarId)) {
            return res.status(400).json({
                message: "Invalid avatar selected"
            });
        }

        const user = await db.get(
            "SELECT user_id FROM Users WHERE user_id = ?",
            [userId]
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        await db.run(
            "UPDATE Users SET avatar_id = ? WHERE user_id = ?",
            [avatarId, userId]
        );

        return res.status(200).json({
            message: "Avatar updated successfully!",
            avatarId
        });

    } catch (error) {
        console.error("Update avatar error:", error.message);

        return res.status(500).json({
            message: "Unable to update avatar"
        });
    }
};

// GET ALL USERS FOR TEAM INVITATIONS
const getAllUsers = async (req, res) => {
    try {
        const db = req.app.locals.db;

        const users = await db.all(
            `SELECT user_id, name, email, avatar_id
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
    updateAvatar,
    getAllUsers
};
