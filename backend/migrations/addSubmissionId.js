
const connectDB = require("../config/sqlite");

const addSubmissionId = async () => {
    let db;

    try {
        db = await connectDB();

        const columns = await db.all(
            "PRAGMA table_info(XP_Transactions)"
        );

        const columnExists = columns.some(
            column => column.name === "submission_id"
        );

        if (!columnExists) {
            await db.exec(
                "ALTER TABLE XP_Transactions ADD COLUMN submission_id TEXT"
            );
            console.log("submission_id column added successfully!");
        } else {
            console.log("submission_id column already exists.");
        }

        await db.exec(`
            CREATE UNIQUE INDEX IF NOT EXISTS
            idx_xp_transactions_submission_id
            ON XP_Transactions(submission_id)
            WHERE submission_id IS NOT NULL
        `);

        console.log("XP duplicate protection index created!");

    } catch (error) {
        console.error("Migration failed:", error.message);
    } finally {
        if (db) {
            await db.close();
        }
    }
};

addSubmissionId();
