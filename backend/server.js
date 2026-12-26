
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

require("dotenv").config();

const connectSQLite = require("./config/sqlite");
const connectMongo = require("./config/mongo");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const challengeRoutes = require("./routes/challengeRoutes");
const registrationRoutes = require("./routes/registrationRoutes");
const taskRoutes = require("./routes/taskRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const verificationRoutes = require("./routes/verificationRoutes");
const historyRoutes = require("./routes/historyRoutes");
const teamRoutes = require("./routes/teamRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const activityRoutes = require("./routes/activityRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const adminRoutes = require("./routes/adminRoutes");
const reportRoutes = require("./routes/reportRoutes");
const streakRoutes = require("./routes/streakRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/challenges", challengeRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/verifications", verificationRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/streaks", streakRoutes);

let db;

// WELCOME ROUTE
app.get("/", (req, res) => {
    res.send("Welcome to QuestCrew Backend!");
});

// HEALTH CHECK
app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "QuestCrew server is running"
    });
});

// START SERVER
const startServer = async () => {
    try {
        // CONNECT DATABASE
        db = await connectSQLite();
        app.locals.db = db;

        // LOAD DATABASE SCHEMA
        const schemaPath = path.join(
            __dirname,
            "database",
            "schema.sql"
        );

        const schema = fs.readFileSync(schemaPath, "utf8");

        await db.exec(schema);

        console.log("Database schema initialized successfully!");

        // AVATAR COLUMN MIGRATION
        // Check actual table structure before adding column
        const userColumns = await db.all(
            "PRAGMA table_info(Users)"
        );

        const hasAvatarColumn = userColumns.some(
            column => column.name === "avatar_id"
        );

        if (!hasAvatarColumn) {
            await db.run(
                "ALTER TABLE Users ADD COLUMN avatar_id TEXT DEFAULT 'avatar_01'"
            );

            console.log("Avatar column added successfully!");
        } else {
            console.log("Avatar column already exists!");
        }

        // CONNECT MONGODB
        await connectMongo();

        // START EXPRESS SERVER
        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`QuestCrew server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();

module.exports = app;
