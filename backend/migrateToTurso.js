
require("dotenv").config();

const sqlite3 = require("sqlite3").verbose();
const { open } = require("sqlite");
const { createClient } = require("@libsql/client");
const fs = require("fs");
const path = require("path");

const tables = [
    "Users",
    "Challenges",
    "Teams",
    "Team_Members",
    "Tasks",
    "User_Roles",
    "Registrations",
    "XP_Transactions",
    "Password_Reset_Tokens",
    "Team_Invitations"
];

const expectedRoles = [
    { role_id: 1, role_name: "Participant" },
    { role_id: 2, role_name: "Challenge Creator" },
    { role_id: 3, role_name: "Admin" }
];

async function migrate() {
    let localDB;
    let turso;

    try {
        if (
            !process.env.TURSO_DATABASE_URL ||
            !process.env.TURSO_AUTH_TOKEN
        ) {
            throw new Error("Turso credentials missing from .env");
        }

        // Connect to local SQLite
        localDB = await open({
            filename: path.join(__dirname, "database/questcrew.db"),
            driver: sqlite3.Database
        });

        // Connect to Turso
        turso = createClient({
            url: process.env.TURSO_DATABASE_URL,
            authToken: process.env.TURSO_AUTH_TOKEN,
            intMode: "number"
        });

        console.log("Connected to local SQLite and Turso.");

        // Create cloud database schema
        const schema = fs.readFileSync(
            path.join(__dirname, "database/schema.sql"),
            "utf8"
        );

        await turso.executeMultiple(schema);

        console.log("Turso schema checked successfully.");

        // Add missing column to an already-created table
        const xpColumns = await turso.execute(
            "PRAGMA table_info(XP_Transactions)"
        );

        const hasSubmissionId = xpColumns.rows.some(
            column => column.name === "submission_id"
        );

        if (!hasSubmissionId) {
            await turso.execute(
                "ALTER TABLE XP_Transactions ADD COLUMN submission_id TEXT"
            );

            console.log("Added submission_id column to Turso.");
        } else {
            console.log("submission_id column already exists.");
        }

        // Verify default role IDs
        const roleResult = await turso.execute(
            "SELECT role_id, role_name FROM Roles ORDER BY role_id"
        );

        const actualRoles = roleResult.rows.map(role => ({
            role_id: Number(role.role_id),
            role_name: role.role_name
        }));

        if (
            JSON.stringify(actualRoles) !==
            JSON.stringify(expectedRoles)
        ) {
            throw new Error(
                "Turso role IDs do not match local database. Migration stopped."
            );
        }

        console.log("Default role IDs verified.");

        // Check that application tables are empty
        for (const table of tables) {
            const result = await turso.execute(
                `SELECT COUNT(*) AS total FROM "${table}"`
            );

            const count = Number(result.rows[0].total);

            if (count !== 0) {
                throw new Error(
                    `${table} already contains ${count} records. Migration stopped to protect data.`
                );
            }
        }

        console.log("All destination tables are empty.");

        // Prepare migration statements
        const statements = [];

        for (const table of tables) {
            const rows = await localDB.all(
                `SELECT * FROM "${table}"`
            );

            console.log(`Preparing ${table}: ${rows.length} records`);

            for (const row of rows) {
                const columns = Object.keys(row);

                const placeholders = columns
                    .map(() => "?")
                    .join(", ");

                const sql = `
                    INSERT INTO "${table}"
                    (${columns.map(column => `"${column}"`).join(", ")})
                    VALUES (${placeholders})
                `;

                statements.push({
                    sql,
                    args: columns.map(column => row[column])
                });
            }
        }

        // Transfer records
        if (statements.length > 0) {
            await turso.batch(statements, "write");
        }

        console.log("\nMIGRATION COMPLETED!");

        // Verify all table counts
        console.log("\nVERIFYING DATABASE RECORD COUNTS:\n");

        let allMatched = true;

        for (const table of ["Users", "Roles", ...tables.filter(t => t !== "Users")]) {
            const localResult = await localDB.get(
                `SELECT COUNT(*) AS total FROM "${table}"`
            );

            const cloudResult = await turso.execute(
                `SELECT COUNT(*) AS total FROM "${table}"`
            );

            const localCount = Number(localResult.total);
            const cloudCount = Number(cloudResult.rows[0].total);

            const status = localCount === cloudCount
                ? "MATCH"
                : "MISMATCH";

            console.log(
                `${table}: Local = ${localCount}, Turso = ${cloudCount} [${status}]`
            );

            if (localCount !== cloudCount) {
                allMatched = false;
            }
        }

        if (!allMatched) {
            throw new Error("Some database record counts do not match.");
        }

        console.log("\nAll database record counts match!");
        console.log("QuestCrew data migration verified successfully.");

    } catch (error) {
        console.error("\nMIGRATION FAILED:", error.message);
        process.exitCode = 1;

    } finally {
        if (localDB) {
            await localDB.close();
        }

        if (turso) {
            turso.close();
        }
    }
}

migrate();
