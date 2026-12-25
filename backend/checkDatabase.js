
const connectDB = require("./config/sqlite");

const checkDatabase = async () => {
    try {
        const db = await connectDB();

        const tables = await db.all(`
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
            ORDER BY name
        `);

        console.log("\nQuestCrew SQLite Tables:");

        tables.forEach((table) => {
            console.log("- " + table.name);
        });

        await db.close();
    } catch (error) {
        console.error(error.message);
    }
};

checkDatabase();
