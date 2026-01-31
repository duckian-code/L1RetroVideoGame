"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dbConfig_1 = __importDefault(require("../dbConfig"));
const router = (0, express_1.Router)();
/*
REFERENCED THE FOLLOWING PAGES FOR MYSQL FUNCTIONS:
https://sidorares.github.io/node-mysql2/docs
https://www.bezkoder.com/node-js-typescript-mysql/#Create_new_object
 */
router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    // get a specific game by ID
    dbConfig_1.default.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database.' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });
    dbConfig_1.default.query('SELECT * FROM Users WHERE id = ?', [id], (err, result) => {
        if (err) {
            console.error(err.message);
            return res.status(404).json('User not found!');
        }
        const rows = result;
        const user = {
            id: id,
            name: rows[0].name,
            email: rows[0].email,
            address: rows[0].address,
            links: [
                { rel: "self", href: `/users/${id}` },
                { rel: "collection", href: `/users` },
                { rel: "games", href: `/users/${id}/games` },
            ]
        };
        // no error checking because of the SELECT above
        return res.status(200).json(user);
    });
});
// Users can be created and updated ONLY (post and patch)
router.post('', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let newUser = {
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        address: req.body.address
    };
    dbConfig_1.default.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database.' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });
    // connection.beginTransaction();
    dbConfig_1.default.query('INSERT INTO Users (name, email, password, address) VALUES(?,?,?,?)', [newUser.name, newUser.email, newUser.password, newUser.address], (err, result) => {
        if (err) {
            console.error("Error inserting data into DB. " + err.message);
            return res.status(500).json('Internal Server Error! Invalid inputs.');
        }
        // query function structure being inclusive of result and result.insertId is AI assisted, but originally from tutorial
        // console.log(result);
        const insertId = result.insertId;
        // returning object WITHOUT password for security reasons
        const user = {
            id: insertId,
            name: newUser.name,
            email: newUser.email,
            address: newUser.address,
            links: [
                { rel: "self", href: `/users/${insertId}` },
                { rel: "collection", href: `/users` },
                { rel: "games", href: `/users/${insertId}/games` },
            ]
        };
        return res.status(201).json(user);
    });
}));
// add user game
router.post('/games', (req, res) => {
    const uid = req.body.uid;
    const gid = req.body.gid;
    dbConfig_1.default.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database.' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });
    // connection.beginTransaction();
    dbConfig_1.default.query('INSERT INTO UserGames (user_id, game_id) VALUES(?,?)', [uid, gid], (err, result) => {
        if (err) {
            console.error("Error inserting data into DB. " + err.message);
            return res.status(500).json('Internal Server Error! Invalid inputs.');
        }
        // query function structure being inclusive of result and result.insertId is AI assisted, but originally from tutorial
        // console.log(result);
        // returning object WITHOUT password for security reasons
        const userGame = {
            uid: uid,
            gid: gid,
            links: [
                { rel: "self", href: `/users/games` },
                { rel: "collection", href: `/users/${uid}/games` },
            ]
        };
        return res.status(201).json(userGame);
    });
    // add to database
});
// find all games by user
router.get('/:uid/games', (req, res) => {
    const uid = req.params.uid;
    // get all games in the database AND their IDs
    dbConfig_1.default.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database.' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });
    dbConfig_1.default.query('SELECT * FROM UserGames WHERE user_id = ?', [uid], (err, result) => {
        if (err) {
            console.error(err.message);
            return res.status(404).json('No games found!');
        }
        const rows = result;
        return res.status(200).json(rows);
    });
});
// change ownership of game
router.patch('/games', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const uid = req.body.uid; // user id
    const gid = req.body.gid; // game id
    const oid = req.body.oid; // new owner id
    // find entry in DB and change values
    dbConfig_1.default.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database. ' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });
    dbConfig_1.default.query('SELECT * FROM UserGames WHERE user_id = ? AND game_id = ?', [uid, gid], (err, result) => {
        if (err) {
            console.error(err.message);
            return res.status(404).json('User/game not found!');
        }
        const rows = result;
        dbConfig_1.default.query('UPDATE UserGames SET user_id = ? WHERE user_id = ? AND game_id = ?', [oid, uid, gid], (err) => {
            if (err) {
                console.error(err.message);
                return res.status(500).json('Internal Server Error! Invalid inputs.');
            }
            const update = {
                user_id: oid,
                game_id: gid,
                links: [
                    { rel: "self", href: `/users/games` },
                    { rel: "collection", href: `/users/${uid}/games` },
                ]
            };
            return res.status(204).json(update);
        });
    });
}));
// find entry in DB and fully replace it
router.put('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const id = req.params.id;
    dbConfig_1.default.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database.' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });
    dbConfig_1.default.query('UPDATE Users SET name = ?, email = ?, password = ?, address = ? WHERE id = ?', [req.body.name, req.body.email, req.body.password, req.body.address, id], (err, result) => {
        if (err) {
            return res.status(400).json('Bad Request!' + err.message);
        }
        const user = {
            id: result.insertId,
            name: req.body.name,
            email: req.body.email,
            address: req.body.address,
            links: [
                { rel: "self", href: `/users/${id}` },
                { rel: "collection", href: `/users` },
                { rel: "games", href: `/users/${id}/games` },
            ]
        };
        return res.status(204).json(user);
    });
}));
router.patch('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const id = parseInt(req.params.id);
    // find entry in DB and change values
    dbConfig_1.default.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database. ' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });
    // original attempt used if statements to assign values if they existed in true PATCH fashion, but violated ACID compliance
    // new solution had AI help in unpacking the result variable, and is technically a PUT under the hood
    dbConfig_1.default.query('SELECT * FROM Users WHERE id = ?', [id], (err, result) => {
        if (err) {
            console.error(err.message);
            return res.status(404).json('User not found!');
        }
        // AI proposed solution to mysql2 callback based SELECT interpretation
        const rows = result;
        const user = {
            name: req.body.name || rows[0].name,
            email: req.body.email || rows[0].email,
            password: req.body.password || rows[0].password,
            address: req.body.address || rows[0].address,
        };
        dbConfig_1.default.query('UPDATE Users SET name = ?, email = ?, password = ?, address = ? WHERE id = ?', [user.name, user.email, user.password, user.address, id], (err) => {
            if (err) {
                console.error(err.message);
                return res.status(500).json('Internal Server Error! Invalid inputs.');
            }
            const sanitisedUser = {
                id: id,
                name: user.name,
                email: user.email,
                address: user.address,
                links: [
                    { rel: "self", href: `/users/${id}` },
                    { rel: "collection", href: `/users` },
                    { rel: "games", href: `/users/${id}/games` },
                ]
            };
            return res.status(200).json(sanitisedUser);
        });
    });
}));
router.delete('/:id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const id = parseInt(req.params.id);
    dbConfig_1.default.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database. ' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });
    // get user to return in response body
    dbConfig_1.default.query('SELECT * FROM Users WHERE id = ?', [id], (err, result) => {
        if (err) {
            console.error(err.message);
            return res.status(404).json('User not found!');
        }
        const rows = result;
        const user = {
            id: id,
            name: rows[0].name,
            email: rows[0].email,
            address: rows[0].address,
            links: [
                { rel: "self", href: `/users/${id}` },
                { rel: "collection", href: `/users` },
                { rel: "games", href: `/users/${id}/games` },
            ]
        };
        // no error checking because of the SELECT above
        dbConfig_1.default.query('DELETE FROM Users WHERE id = ?', [id]);
        return res.status(200).json(user);
    });
}));
exports.default = router;
