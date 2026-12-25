const connectDB = require("../config/sqlite");

const assignAdmin = async () => {
    let db;

    try {
        db = await connectDB();

        const adminRole = await db.get(
            `SELECT role_id FROM Roles WHERE role_name = ?`,
            ["Admin"]
        );

        if (!adminRole) {
            console.log("Admin role not found!");
            return;
        }

        await db.run(
            `INSERT OR IGNORE INTO User_Roles (user_id, role_id)
             VALUES (?, ?)`,
            [1, adminRole.role_id]
        );

        console.log("Admin role assigned to User ID 1 successfully!");

    } catch (error) {
        console.error("Admin assignment failed:", error.message);
    } finally {
        if (db) await db.close();
    }
};

assignAdmin();