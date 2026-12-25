
const path = require("path");

const dbPath = process.env.SQLITE_DB_PATH ||
    path.join(__dirname, "../database/questcrew.db");

const connectDB = async () => {
    try {
        // CLOUD DATABASE: TURSO
        if (
            process.env.TURSO_DATABASE_URL &&
            process.env.TURSO_AUTH_TOKEN
        ) {
            const { createClient } = await import("@libsql/client");

            const client = createClient({
                url: process.env.TURSO_DATABASE_URL,
                authToken: process.env.TURSO_AUTH_TOKEN,
                intMode: "number"
            });

            console.log("Turso cloud database connected successfully!");

            const normalizeArgs = (params) => {
                if (
                    params.length === 1 &&
                    Array.isArray(params[0])
                ) {
                    return params[0];
                }

                if (
                    params.length === 1 &&
                    params[0] !== null &&
                    typeof params[0] === "object"
                ) {
                    return params[0];
                }

                return params;
            };

            return {
                async get(sql, ...params) {
                    const result = await client.execute({
                        sql,
                        args: normalizeArgs(params)
                    });

                    return result.rows[0] || undefined;
                },

                async all(sql, ...params) {
                    const result = await client.execute({
                        sql,
                        args: normalizeArgs(params)
                    });

                    return result.rows;
                },

                async run(sql, ...params) {
                    const result = await client.execute({
                        sql,
                        args: normalizeArgs(params)
                    });

                    return {
                        lastID:
                            result.lastInsertRowid === undefined
                                ? undefined
                                : Number(result.lastInsertRowid),
                        changes: result.rowsAffected
                    };
                },

                async exec(sql) {
                    return await client.executeMultiple(sql);
                },

                close() {
                    client.close();
                }
            };
        }

        // LOCAL DATABASE: SQLITE
        // Load native SQLite modules only when needed.
        const sqlite3 = require("sqlite3").verbose();
        const { open } = require("sqlite");

        const db = await open({
            filename: dbPath,
            driver: sqlite3.Database
        });

        console.log("Local SQLite database connected successfully!");

        return db;

    } catch (error) {
        console.error("Database connection failed:", error.message);
        throw error;
    }
};

module.exports = connectDB;
