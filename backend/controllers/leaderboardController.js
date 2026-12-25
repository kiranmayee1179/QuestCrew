
const getLevelDetails = require("../utils/levelSystem");

const getLeaderboard = async (req, res) => {
    try {
        const db = req.app.locals.db;

        const leaderboard = await db.all(
            `SELECT
                user_id,
                name,
                total_xp,
                level
             FROM Users
             ORDER BY total_xp DESC, name ASC`
        );

        return res.status(200).json({
            message: "Leaderboard retrieved successfully",
            totalUsers: leaderboard.length,

            leaderboard: leaderboard.map((user, index) => {
                const levelDetails = getLevelDetails(user.total_xp);

                return {
                    rank: index + 1,
                    ...user,
                    level: levelDetails.level,
                    rankTitle: levelDetails.rank,
                    badge: levelDetails.badge,
                    badgeTier: levelDetails.tier,
                    nextLevelXP: levelDetails.nextLevelXP,
                    progressXP: levelDetails.progressXP,
                    progressPercentage: levelDetails.progressPercentage
                };
            })
        });

    } catch (error) {
        console.error("Leaderboard error:", error.message);

        return res.status(500).json({
            message: "Server error while retrieving leaderboard"
        });
    }
};

module.exports = { getLeaderboard };
