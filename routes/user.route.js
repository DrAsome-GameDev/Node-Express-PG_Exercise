import express from "express"

//importing from files
import db from '../db.js';
import {
    userEntryValidation,
    userPatchValidation,
    handleValidationErrors
} from '../validators/user.validator.js'

const router = express.Router();

//get request for users table to get all users
router.get(`/`, async(req, res) => {
    const { rows } = await db.query('SELECT * FROM users ORDER BY id');
    res.json(rows);
});

//get request for a single user
router.get(`/:id`, async(req, res) => {
    const { rows } = await db.query(
        'SELECT * FROM users WHERE id = $1',
        [req.params.id]
    );

    if(!rows[0])
        return res.status(404).json({error:'User not found'});

    res.json(rows[0]);
})

//add a user request for user table
router.post(`/`, userEntryValidation, handleValidationErrors, async(req, res) => {
    const {name, email} = req.body ?? {};

    const { rows } = await db.query(
        `INSERT INTO users(name, email) VALUES ($1, $2) RETURNING *`,
        [name, email]
    );

    res.status(201).json(rows[0]);
});

//update user request for user table
router.patch(`/:id`, userPatchValidation, handleValidationErrors, async(req, res) => {
    const{name, email} = req.body ?? {};

    if([name, email].every((v) => v === undefined))
        return res.status(400).json({error: 'nothing to update'});

    const { rows } = await db.query(
       `UPDATE users
        SET name = COALESCE($1, name),
            email = COALESCE($2, email)
        WHERE id = $3
        RETURNING *`,
        [name, email, req.params.id]
    );

    if(!rows[0])
        return res.status(404).json({error:'User not found'});

    res.json(rows[0]);
});

//delete a user from the users table
router.delete(`/:id`, async(req, res) => {
    const { rowCount } = await db.query(
        `DELETE FROM users WHERE id = $1`,
        [req.params.id]
    );

    if(!rowCount)
        return res.status(404).json({error: 'Not found'});

    res.status(204).end();
});

export default router;