import 'dotenv/config';
import express from "express";
import db from "./db/db.config.js";
import mainRouter from "./src/api/main.routes.js";
import { errorHandler } from "./src/middleware/error.handler.js";
import cors from 'cors';






const app = express();

// Allow React frontend to communicate with backend

app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

app.use('/api', mainRouter);

// Finally, use the error handler middleware
app.use(errorHandler);


async function startServer() {

  try { const connection = await db.getConnection();
    connection.release();
    console.log('db connected')
app.listen(3888, err => {
  if (err) {
    throw err;
  } else {
    console.log("Server is running on port 3888");
  }
});
  } catch (error) {
    console.error('Error connecting to the database:', error.message);
  }
}

startServer();