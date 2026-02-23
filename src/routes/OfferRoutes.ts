import {Router} from 'express';
import connection from '../dbConfig';
import {ResultSetHeader, RowDataPacket} from "mysql2";
import mysql from "mysql2/promise";
import {GameOffer} from "../models/GameOffer";
import {sendMessage} from "../Producer";
import {Topic} from "../models/KafkaTypes";
import {User} from "../models/User";

const router = Router();

router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);

    connection.query('SELECT * FROM GameOffers WHERE id = ?', [id], (err, result) => {
        if (err) {
            console.error(err.message);
            return res.status(500).json('Internal Server Error');
        }

        const rows = result as RowDataPacket[];
        if (rows.length === 0) {
            return res.status(404).json('Offer not found!');
        }

        const offer = {
            id: rows[0].id,
            game_id: rows[0].game_id,
            user_id: rows[0].user_id,
            owner_id: rows[0].owner_id,
            offer: rows[0].offer,
            status: rows[0].status,
            links: [
                { rel: "self", href: `/offers/${id}` },
                { rel: "collection", href: `/offers` }
            ]
        };

        return res.status(200).json(offer);
    });
});

router.post('/', async (req, res) => {
    const newOffer: GameOffer = {
        game_id: req.body.game_id,
        user_id: req.body.user_id,
        owner_id: req.body.owner_id,
        offer: req.body.offer,
        status: req.body.status || 'IN PROGRESS'
    };

    const sql = 'INSERT INTO GameOffers (game_id, user_id, owner_id, offer, status) VALUES (?, ?, ?, ?, ?)';
    const params = [newOffer.game_id, newOffer.user_id, newOffer.owner_id, newOffer.offer, newOffer.status];

    connection.query(sql, params, (err, result) => {
        if (err) {
            console.error("Error inserting data: " + err.message);
            return res.status(500).json('Internal Server Error! Invalid inputs.');
        }

        const insertId = (result as ResultSetHeader).insertId;
        const offerResponse = {
            id: insertId,
            ...newOffer,
            links: [
                { rel: "self", href: `/offers/${insertId}` },
                { rel: "collection", href: `/offers` }
            ]
        };

        notifyChange(newOffer, Topic.OFFER_CREATED);

        return res.status(201).json(offerResponse);
    });
});

router.put('/:id', async (req, res) => {
    const id = req.params.id;
    const { game_id, user_id, owner_id, offer, status } = req.body;

    const sql = 'UPDATE GameOffers SET game_id = ?, user_id = ?, owner_id = ?, offer = ?, status = ? WHERE id = ?';
    connection.query(sql, [game_id, user_id, owner_id, offer, status, id], (err, result) => {
        if (err) {
            return res.status(400).json('Bad Request! ' + err.message);
        }

        return res.status(204).send(); // No content for successful update
    });
});

// only update on PATCH since this is the preferred method of updating a request.. PUT may be removed at a further time
router.patch('/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    connection.query('SELECT * FROM GameOffers WHERE id = ?', [id], (err, result) => {
        if (err || (result as RowDataPacket[]).length === 0) {
            return res.status(404).json('Offer not found!');
        }

        const rows = result as RowDataPacket[];
        const updatedOffer = {
            game_id: req.body.game_id || rows[0].game_id,
            user_id: req.body.user_id || rows[0].user_id,
            owner_id: rows[0].owner_id,
            offer: req.body.offer || rows[0].offer,
            status: req.body.status || rows[0].status
        };

        if (rows[0].status === "REJECTED" || rows[0].status === "ACCEPTED") {
            return res.status(409).json('Cannot edit finalised offer!');
        }

        // only send message IF the status changed
        if (req.body.status !== rows[0].status) {
            if (req.body.status === "ACCEPTED") {
                notifyChange(updatedOffer, Topic.OFFER_ACCEPTED);
            } else if (req.body.status === "REJECTED") {
                notifyChange(updatedOffer, Topic.OFFER_REJECTED);
            } else {
                console.error("ERROR! INVALID STATUS REACHED IN OFFER PATCH FUNCTION")
            }
        }

        // IF THE STATUS IS UPDATED TO ACCEPTED, JUST CHANGE OWNERSHIP
        if (updatedOffer.status === "ACCEPTED") {
            // update game ownership, then if it succeeds, update the status
            connection.query('UPDATE Games SET owner_id = ? WHERE id = ?', [updatedOffer.user_id, updatedOffer.game_id], (err, result) => {
                if (err) {
                    return res.status(500).json('Internal Server Error! ' + err.message);
                }

                connection.query('UPDATE GameOffers SET status = ? WHERE id = ?', [updatedOffer.status, id], (err, result) => {

                    return res.status(201).json({
                        id,
                        ...rows[0], // NO CHANGES PERMITTED DURING ACCEPTANCE, USE OLD OBJECT
                        links: [{ rel: "self", href: `/offers/${id}` }]
                    });
                })
            })
            return;
        }

        const sql = 'UPDATE GameOffers SET game_id = ?, user_id = ?, offer = ?, status = ? WHERE id = ?';
        connection.query(sql, [updatedOffer.game_id, updatedOffer.user_id, updatedOffer.offer, updatedOffer.status, id], (err) => {
            if (err) {
                return res.status(500).json('Error updating offer.');
            }

            return res.status(200).json({
                id,
                ...updatedOffer, // upgraded to spread operator
                links: [{ rel: "self", href: `/offers/${id}` }]
            });
        });
    });
});

router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    connection.query('DELETE FROM GameOffers WHERE id = ?', [id], (err, result) => {
        if (err) {
            return res.status(500).json('Error deleting offer.');
        }
        return res.status(200).json({ message: `Offer ${id} deleted successfully.` });
    });
});

async function notifyChange(offer: GameOffer, topic: Topic) {
    // ChatGPT reformatted this function to fix race condition bug
    try {
        const [ofrRows] = await connection.promise().query<RowDataPacket[]>(
          'SELECT id, name, email FROM Users WHERE id = ?',
          [offer.user_id]
        );

        const [ofeRows] = await connection.promise().query<RowDataPacket[]>(
            'SELECT id, name, email FROM Users WHERE id = ?',
            [offer.owner_id]
        );

        if (ofrRows.length === 0 || ofeRows.length === 0) {
            throw new Error("User note found while notifying other changes");
        }

        const ofr = ofrRows[0];
        const ofe = ofeRows[0];

        /*
        ofr_id: number;
        ofr_name: string;
        ofr_email: string;
        ofe_id: number;
        ofe_name: string;
        ofe_email: string;
    */
        let msgStatus = "";
        switch (topic) {
            case Topic.OFFER_CREATED:
                msgStatus = "PENDING";
                break;
            case Topic.OFFER_ACCEPTED:
                msgStatus = "ACCEPTED";
                break;
            case Topic.OFFER_REJECTED:
                msgStatus = "REJECTED";
                break;
        }

        sendMessage(topic,
            {
                ofr_id: offer.user_id,
                ofr_name: ofr.name,
                ofr_email: ofr.email,
                ofe_id: offer.owner_id,
                ofe_name: ofe.name,
                ofe_email: ofe.email,
                status: msgStatus.toString(),
            })
    } catch (err) {
        console.error("notify change failed:", err);
    }
}

export default router;