const roleMiddleware = (requiredRole) => {
    return async (req, res, next) => {
        try {
            const db = req.app.locals.db;
            const userId = req.user.userId;

            const role = await db.get(
                `SELECT Roles.role_name
                 FROM User_Roles
                 JOIN Roles ON User_Roles.role_id = Roles.role_id
                 WHERE User_Roles.user_id = ?
                 AND Roles.role_name = ?`,
                [userId, requiredRole]
            );

            if (!role) {
                return res.status(403).json({
                    message: "Access denied. Insufficient permissions."
                });
            }

            next();

        } catch (error) {
            console.error("Role verification error:", error.message);

            return res.status(500).json({
                message: "Server error while checking user role"
            });
        }
    };
};

module.exports = roleMiddleware;