//importing packages
import express from "express"
import dotenv from "dotenv"

//importing from files
import db from './db.js';

//importing routes from files
import taskRouter from "./routes/task.route.js"
import userRouter from "./routes/user.route.js"

dotenv.config();

//set up the app with express
const app = express();
const port = process.env.PORT;

//use express.json
app.use(express.json());

//using route api for both tables
app.use(`/api/tasks`, taskRouter);
app.use(`/api/users`, userRouter);

//error handling to deal with some of possible issues
app.use((err, req, res, next) => {
    if(err.code === '23505')
        return res.status(409).json({error: 'email already exists'});
    if(err.code === '23503')
        return res.status(400).json({error: 'user does not exist'});
    if(err.code === '22P02')
        return res.status(400).json({error: 'invalid value'});

    console.error(err);
    res.status(err.status || 500).json({error: 'Something went wrong'});
});

//listen for port connection
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});