
const sqlite3 = require("sqlite3").verbose();
const { open } = require("sqlite");
const path = require("path");

const dbPath = process.env.SQLITE_DB_PATH ||
    path.join(__dirname, "../database/questcrew.db");

const connectDB = async () => {
    try {
        const db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });

        console.log("SQLite database connected successfully!");
        return db;

    } catch (error) {
        console.error("SQLite connection failed:", error.message);
        throw error;
    }
};

module.exports = connectDB;
