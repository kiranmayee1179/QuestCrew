
const sqlite3 = require("sqlite3").verbose();
const { open } = require("sqlite");

async function checkDatabase() {
    const db = await open({
        filename: "./database/questcrew.db",
        driver: sqlite3.Database
    });

    const tables = [
        "Users",
        "Roles",
        "User_Roles",
        "Challenges",
        "Teams",
        "Team_Members",
        "Tasks",
        "Registrations",
        "XP_Transactions",
        "Password_Reset_Tokens",
        "Team_Invitations"
    ];

    console.log("\nQUESTCREW DATABASE RECORD COUNTS\n");

    for (const table of tables) {
        const result = await db.get(
            `SELECT COUNT(*) AS total FROM "${table}"`
        );

        console.log(`${table}: ${result.total}`);
    }
    const roles = await db.all(
    "SELECT role_id, role_name FROM Roles ORDER BY role_id"
);

console.log("\nEXISTING ROLES:");
console.table(roles);
const columns = await db.all(
    "PRAGMA table_info(XP_Transactions)"
);

console.log("\nXP_TRANSACTIONS COLUMNS:");
console.table(columns);
const allTables = [
    "Users",
    "Roles",
    "User_Roles",
    "Challenges",
    "Teams",
    "Team_Members",
    "Tasks",
    "Registrations",
    "XP_Transactions",
    "Password_Reset_Tokens",
    "Team_Invitations"
];

console.log("\nCOMPLETE DATABASE STRUCTURE:\n");

for (const table of allTables) {
    const columns = await db.all(
        `PRAGMA table_info("${table}")`
    );

    console.log(`\n${table}:`);

    console.log(
        columns.map(column => column.name).join(", ")
    );
}

    await db.close();
}

checkDatabase().catch(console.error);
