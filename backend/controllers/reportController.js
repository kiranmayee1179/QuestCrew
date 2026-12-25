
const fs = require("fs");
const path = require("path");

const generateUserReport = async (req, res) => {
    try {
        const db = req.app.locals.db;

        const users = await db.all(
            `SELECT user_id, name, email, total_xp, level
             FROM Users
             ORDER BY total_xp DESC`
        );

        const reportsPath = path.join(__dirname, "../reports");

        if (!fs.existsSync(reportsPath)) {
            fs.mkdirSync(reportsPath, { recursive: true });
        }

        const filePath = path.join(reportsPath, "users_report.csv");

        const writeStream = fs.createWriteStream(filePath);

        writeStream.write("User ID,Name,Email,Total XP,Level\n");

        users.forEach(user => {
            const row = [
                user.user_id,
                `"${String(user.name).replace(/"/g, '""')}"`,
                `"${String(user.email).replace(/"/g, '""')}"`,
                user.total_xp,
                user.level
            ].join(",");

            writeStream.write(row + "\n");
        });

        writeStream.end();

        writeStream.on("finish", () => {
            res.download(filePath, "users_report.csv");
        });

        writeStream.on("error", error => {
            console.error("CSV write error:", error.message);

            if (!res.headersSent) {
                res.status(500).json({
                    message: "Error generating CSV report"
                });
            }
        });

    } catch (error) {
        console.error("Report generation error:", error.message);

        return res.status(500).json({
            message: "Server error while generating report"
        });
    }
};

module.exports = { generateUserReport };
