//import required packages
import pg from 'pg'
import dotenv from "dotenv"

//config dotenv
dotenv.config();

//get databaseURL
const databaseURL = process.env.DATABASE_URL;

//create db accessor
const db = new pg.Pool({connectionString: databaseURL});

export default db;