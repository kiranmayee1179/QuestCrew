
const getLevelDetails = require("../utils/levelSystem");

const getAllUsers = async (req, res) => {
    try {
        const db = req.app.locals.db;

        const users = await db.all(
            `SELECT
                user_id,
                name,
                email,
                total_xp,
                level,
                created_at
             FROM Users
             ORDER BY user_id ASC`
        );

        const usersWithBadges = users.map((user) => {
            const levelDetails = getLevelDetails(user.total_xp);

            return {
                ...user,
                level: levelDetails.level,
                rankTitle: levelDetails.rank,
                badge: levelDetails.badge,
                badgeTier: levelDetails.tier,
                nextLevelXP: levelDetails.nextLevelXP,
                progressXP: levelDetails.progressXP,
                progressPercentage: levelDetails.progressPercentage
            };
        });

        return res.status(200).json({
            message: "Users retrieved successfully",
            totalUsers: usersWithBadges.length,
            users: usersWithBadges
        });

    } catch (error) {
        console.error("Get all users error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving users"
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = Number(req.params.userId);

        if (userId === req.user.userId) {
            return res.status(400).json({
                message: "Admin cannot delete their own account"
            });
        }

        const user = await db.get(
            `SELECT user_id FROM Users WHERE user_id = ?`,
            [userId]
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        await db.run(
            `DELETE FROM User_Roles WHERE user_id = ?`,
            [userId]
        );

        await db.run(
            `DELETE FROM Users WHERE user_id = ?`,
            [userId]
        );

        return res.status(200).json({
            message: "User deleted successfully",
            deletedUserId: userId
        });

    } catch (error) {
        console.error("Delete user error:", error.message);

        return res.status(500).json({
            message: "Server error while deleting user"
        });
    }
};

module.exports = { getAllUsers, deleteUser };
