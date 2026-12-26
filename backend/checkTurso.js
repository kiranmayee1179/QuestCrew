
require("dotenv").config();

const { createClient } = require("@libsql/client");

async function checkTurso() {
    const db = createClient({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
        intMode: "number"
    });

    try {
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

        console.log("\nTURSO DATABASE STATUS\n");

        for (const table of tables) {
            const result = await db.execute(
                `SELECT COUNT(*) AS total FROM "${table}"`
            );

            console.log(`${table}: ${Number(result.rows[0].total)}`);
        }

        const columns = await db.execute(
            "PRAGMA table_info(XP_Transactions)"
        );

        console.log("\nTURSO XP_TRANSACTIONS COLUMNS:");
        console.table(columns.rows.map(row => ({
            name: row.name,
            type: row.type
        })));

    } catch (error) {
        console.error("Turso check failed:", error.message);
    } finally {
        db.close();
    }
}

checkTurso();
