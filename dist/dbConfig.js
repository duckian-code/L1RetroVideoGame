"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mysql2_1 = __importDefault(require("mysql2"));
/*
REFERENCED FOLLOWING FOR MYSQL SET-UP
https://www.webdevtutor.net/blog/typescript-connect-to-mysql
 */
const connection = mysql2_1.default.createConnection({
    host: process.env.HOST || "localhost",
    user: process.env.USER || "root",
    password: process.env.PASSWORD || "abc123",
    database: process.env.DB || "retro_game_exchange",
});
exports.default = connection;
