import express from "express"

//importing from files
import db from '../db.js';
import{
    taskEntryValidation,
    taskPatchValidation,
    handleValidationErrors
} from '../validators/task.validator.js'

const router = express.Router();

const SORT_COLUMNS = { id: 'tasks.id', due_date: 'tasks.due_date'};

//get request for tasks table, include users names assigned to tasks
//can also be used to narrow tasks by name
router.get(`/`, async (req, res) => {
    const { name, completed, sort = 'id', order = 'asc' } = req.query;

    if(!Object.hasOwn(SORT_COLUMNS, sort))
        return res.status(400).json({error:'sort must be id or due_date'});
    if(order !== 'asc' && order !== 'desc')
        return res.status(400).json({error:'order must be asc or desc'});

    const { rows } = await db.query(
       `SELECT tasks.*, users.name as user_name
        FROM tasks
        LEFT JOIN users ON users.id = tasks.user_id
        WHERE ($1::text IS NULL OR users.name ILIKE $1)
          AND ($2::boolean IS NULL OR tasks.completed = $2)
        ORDER BY ${SORT_COLUMNS[sort]} ${order} NULLS LAST, tasks.id`,
        [name ?? null, completed ?? null]
    );
    res.json(rows);
});

//get one task request from tasks table
router.get(`/:id`, async (req, res) => {
    const { rows } = await db.query(
        'SELECT * FROM tasks WHERE id = $1',
        [req.params.id]
    );

    if(!rows[0])
        return res.status(404).json({error: 'Task not found'});

    res.json(rows[0]);
});

//get request for tasks for one user
router.get(`/user/:id`, async (req, res) => {
    const { rows } = await db.query(
        'SELECT * FROM tasks WHERE user_id = $1 ORDER BY id',
        [req.params.id]
    );
    res.json(rows);
});

//insert task request for tasks table
router.post(`/`, taskEntryValidation, handleValidationErrors, async (req, res) => {
    const {title, due_date, user_id} = req.body ?? {};

    const { rows } = await db.query(
        'INSERT INTO tasks (title, due_date, user_id) VALUES ($1, $2, $3) RETURNING *',
        [title, due_date, user_id]
    );

    res.status(201).json(rows[0]);
});

//update task request for tasks table
router.patch(`/:id`, taskPatchValidation, handleValidationErrors, async (req, res) => {
    const {title, due_date, completed, user_id} = req.body ?? {};

    if([title, due_date, completed, user_id].every((v) => v === undefined))
        return res.status(400).json({error: 'nothing to update'});

    const { rows } = await db.query(
       `UPDATE tasks 
        SET title = COALESCE($1, title),
            due_date = COALESCE($2, due_date),
            completed = COALESCE($3, completed),
            user_id = COALESCE($4, user_id)
        WHERE id = $5
        RETURNING *`,
        [title, due_date, completed, user_id, req.params.id]
    );

    if(!rows[0])
        return res.status(404).json({error: 'Not found'});

    res.json(rows[0]);
});

//delete a task from tasks table
router.delete(`/:id`, async(req, res) => {
    const { rowCount } = await db.query(
        `DELETE FROM tasks WHERE id = $1`,
        [req.params.id]
    );

    if(!rowCount)
        return res.status(404).json({error: 'Not found'});

    res.status(204).end();
});

export default router;