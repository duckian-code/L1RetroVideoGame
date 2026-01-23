import mysql from "mysql2";
/*
REFERENCED FOLLOWING FOR MYSQL SET-UP
https://www.webdevtutor.net/blog/typescript-connect-to-mysql
 */
const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "abc123",
    database: "retro_game_exchange",
})

export default connection;