import express from "express";
const mainRouter = express.Router();
import chatRouter from "./chat/chat.routers.js";

mainRouter.use('/chat', chatRouter);
export default mainRouter;
