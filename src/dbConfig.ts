import mysql from "mysql2";
/*
REFERENCED FOLLOWING FOR MYSQL SET-UP
https://www.webdevtutor.net/blog/typescript-connect-to-mysql
 */
const connection = mysql.createConnection({
    host: process.env.HOST || "localhost",
    user: process.env.USER || "root",
    password: process.env.PASSWORD || "abc123",
    database: process.env.DB || "retro_game_exchange",
})

connection.on('error', (err) => {
    console.error("MySQL Connection Error:" + err.message);
})

export default connection;