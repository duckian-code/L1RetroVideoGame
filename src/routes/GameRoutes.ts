import { Router } from 'express';
import connection from '../dbConfig';
import { User } from '../models/User';
import {Game} from "../models/Game";
import {platform} from "node:os";
import {RowDataPacket, ResultSetHeader } from "mysql2";

const router = Router();

// must be able to create, update, and delete records of video games they trade

router.get('', (req, res) => {
    // get all games in the database AND their IDs

    connection.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database.' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });

    connection.query('SELECT * FROM Games', (err, result) => {
        if (err) {
            console.error(err.message);
            return res.status(404).json('No games found!');
        }

        const rows = result as RowDataPacket[];

        return res.status(200).json(rows);
    });
})

router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    // get a specific game by ID

    connection.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database.' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });

    connection.query('SELECT * FROM Games WHERE id = ?', [id], (err, result) => {
        if (err) {
            console.error("GET SQL Query Failed With Error: " + err.message);
            return res.status(404).json('Game not found!');
        }

        const rows = result as RowDataPacket[];

        if (rows.length === 0) {
            console.error("ROWS of GET Request Has Length of Zero");
            return res.status(404).json('Game not found!');
        }

        const game: Game = {
            id: id,
            name: rows[0].name,
            publisher: rows[0].publisher,
            year: rows[0].year,
            platform: rows[0].platform,
            item_condition: rows[0].item_condition,
            links: [
                {rel: "self", href: `/games/${id}`},
                {rel: "collection", href: `/games`},
            ]
        }

        // no error checking because of the SELECT above

        return res.status(200).json(game);
    });
})

router.post('', (req, res) => {
    const newGame: Game = {
        name: req.body.name,
        publisher: req.body.publisher,
        year: req.body.year,
        platform: req.body.platform,
        item_condition: req.body.item_condition,
        owner_id: req.body.owner_id
    };

    connection.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database.' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });

    // connection.beginTransaction();
    connection.query('INSERT INTO Games (name, publisher, year, platform, item_condition, owner_id) VALUES(?,?,?,?,?,?)',
        [newGame.name, newGame.publisher, newGame.year, newGame.platform, newGame.item_condition, newGame.owner_id], (err, result) => {
            if (err) {
                console.error("Error inserting data into DB. " + err.message);
                return res.status(500).json('Internal Server Error! Invalid inputs.');
            }

            // query function structure being inclusive of result and result.insertId is AI assisted, but originally from tutorial
            // console.log(result);
            const insertId = (result as ResultSetHeader).insertId;

            // returning object WITHOUT password for security reasons
            const game: Game = {
                id: insertId,
                name: newGame.name,
                publisher: newGame.publisher,
                year: newGame.year,
                platform: newGame.platform,
                item_condition: newGame.item_condition,
                owner_id: req.body.owner_id,
                links: [
                    {rel: "self", href: `/games/${insertId}`},
                    {rel: "collection", href: `/games`},
                ]
            };

            return res.status(201).json(game);
        }
    );
    // add to database
});

router.put('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    // find entry in DB and replace it

    connection.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database.' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });

    connection.query('UPDATE Games SET name = ?, publisher = ?, year = ?, platform = ?, item_condition = ?, owner_id = ? WHERE id = ?',
        [req.body.name, req.body.publisher, req.body.year, req.body.platform, req.body.item_condition, req.body.owner_id, id], (err, result) => {
            if (err) {
                return res.status(400).json('Bad Request!' + err.message);
            }

            const user = {
                id: (result as ResultSetHeader).insertId,
                name: req.body.name,
                email: req.body.email,
                address: req.body.address,
                owner_id: req.body.owner_id,
                links: [
                    {rel: "self", href: `/games/${id}`},
                    {rel: "collection", href: `/games`},
                ]
            }

            return res.status(204).json(user);
        }
    );
})

router.patch('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    // find entry in DB and patch it

    connection.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database. ' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });

    // original attempt used if statements to assign values if they existed in true PATCH fashion, but violated ACID compliance
    // new solution had AI help in unpacking the result variable, and is technically a PUT under the hood
    connection.query('SELECT * FROM Games WHERE id = ?', [id], (err, result) => {

        if (err) {
            console.error(err.message);
            return res.status(404).json('Game not found!');
        }

        // AI proposed solution to mysql2 callback based SELECT interpretation
        const rows = result as RowDataPacket[];

        const game: Game = {
            name: req.body.name || rows[0].name,
            publisher: req.body.publisher || rows[0].publisher,
            year: req.body.year || rows[0].year,
            platform: req.body.platform || rows[0].platform,
            item_condition: req.body.item_condition || rows[0].item_condition,
            owner_id: req.body.owner_id || rows[0].owner_id,
            links: [
                {rel: "self", href: `/games/${id}`},
                {rel: "collection", href: `/games`},
            ]
        }

        connection.query('UPDATE Games SET name = ?, publisher = ?, year = ?, platform = ?, item_condition = ?, owner_id = ? WHERE id = ?',
            [game.name, game.publisher, game.year, game.platform, game.item_condition, game.owner_id, id], (err) => {
                if (err) {
                    console.error(err.message);
                    return res.status(500).json('Internal Server Error! Invalid inputs.');
                }

                return res.status(200).json(game);
            })
    });
});

router.delete('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    // find entry in DB and delete it

    connection.connect((err) => {
        if (err) {
            console.error('Error connecting to MySQL database. ' + err.message);
            return res.status(500).json('Internal Server Error! Unable to connect to database...');
        }
    });

    // get user to return in response body
    connection.query('SELECT * FROM Games WHERE id = ?', [id], (err, result) => {
        if (err) {
            console.error(err.message);
            return res.status(404).json('Game not found!');
        }


        const rows = result as RowDataPacket[];

        if (rows.length === 0) {
            return res.status(404).json('Game not found!');
        }


            const game: Game = {
            id: id,
            name: rows[0].name,
            publisher: rows[0].publisher,
            year: rows[0].year,
            platform: rows[0].platform,
            item_condition: rows[0].item_condition,
            owner_id: rows[0].owner_id,
            links: [
                {rel: "self", href: `/games/${id}`},
                {rel: "collection", href: `/games`},
            ]
        }

        // no error checking because of the SELECT above
        connection.query('DELETE FROM Games WHERE id = ?', [id]);

        return res.status(200).json(game);
    });
})

export default router;