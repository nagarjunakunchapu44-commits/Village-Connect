require("dotenv").config();

const mysql = require("mysql2/promise");

const dbHost = process.env.DB_HOST || "localhost";
const dbUser = process.env.DB_USER || "root";
const dbPassword = process.env.DB_PASSWORD || "";
const dbName = process.env.DB_NAME || "village_connect";
const dbPort = Number(process.env.DB_PORT || 3306);

const pool = mysql.createPool({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: dbName,
    // Cloud databases such as TiDB Cloud require an encrypted connection.
    // Set DB_SSL=true in the hosting environment to turn this on.
        ssl: process.env.DB_SSL === "true"
        ? { minVersion: "TLSv1.2", rejectUnauthorized: true }
        : undefined,
    waitForConnections: true,
    connectionLimit: 5,
    maxIdle: 1,
    idleTimeout: 20000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    queueLimit: 0
});
// TiDB enforces ONLY_FULL_GROUP_BY, which the local MySQL setup does not.
// Remove it for every new connection so existing GROUP BY queries keep working.
pool.pool.on("connection", (connection) => {
    connection.query(
        "SET SESSION sql_mode = REPLACE(@@sql_mode, 'ONLY_FULL_GROUP_BY', '')"
    );
});
async function testDatabase() {
    let connection;

    try {
        connection = await pool.getConnection();

        console.log("MySQL database connected successfully");
        console.log(`Database: ${dbName}`);
        console.log(`Host: ${dbHost}`);
        console.log(`Port: ${dbPort}`);
        console.log(`User: ${dbUser}`);

    } catch (error) {
        console.error("MySQL connection failed!");
        console.error("Error code:", error.code);
        console.error("Error message:", error.message);
    } finally {
        if (connection) {
            connection.release();
        }
    }
}

testDatabase();

module.exports = pool;