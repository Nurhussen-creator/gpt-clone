import express from "express";
import { createConversation, getConversation } from "./controller/chat.controller.js";
const chatRouter = express.Router();

chatRouter.post('/conversations', createConversation);

chatRouter.get('/conversations', getConversation);

export default chatRouter;