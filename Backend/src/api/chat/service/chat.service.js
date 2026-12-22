import db from "../../../../db/db.config.js";
// import { getConversation } from "../controller/chat.controller.js";
import {GoogleGenAI} from '@google/genai'

export const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash-lite';

export const geminiClient = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});
const getConversationRaws = async(limit = 5) => {
    const normalizedLimit = Number.parseInt(limit,10);
    const safeLimit = Number.isNaN(normalizedLimit) || 
    normalizedLimit <= 0 ? 20 : normalizedLimit;
  
    const [rows] = await db.execute(`SELECT * FROM conversations ORDER BY id DESC  LIMIT ${safeLimit}`);
    
return rows.reverse();
};


const generateAssistantAnswer = async ({ historyRows, question }) => {

    // Format conversation history
    const formattedHistory = historyRows.map(row => ({
        role: row.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: row.content }],
    }));

    // Create Gemini chat
    const chat = geminiClient.chats.create({
        model: GEMINI_MODEL,
        config: {
            maxOutputTokens:1024,
        },
        history: formattedHistory,
    });

    // Send the new question
    const result = await chat.sendMessage({message: question});
    console.log(result.usageMetadata);
    return {
        text:result.text, 
        totalTokens: result.usageMetadata.totalTokenCount};
};


// Get a message by its ID to pass frontend to the model for context
const getmessageById = async messageId  => {
    const [rows] = await db.execute(`SELECT * FROM conversations WHERE id = ? LIMIT 1`, 
        [messageId],);
        if(!rows[0]) return null;
    return {
        id: rows[0].id,
        role: rows[0].role,
        content: rows[0].content,
        token_count: Number(rows[0].token_count || 0),
        created_at: rows[0].created_at,
    };
};





export async function createConversationService(question) {
    try { 
        // validation for question
        if (!question || question.trim() === '') {
           const error =  new Error('Question is required');
           error.status = 400;
           throw error;
        }

        
         // get recent conversations from the database
           const historyRows = await getConversationRaws(5);
        
           // insert the new question into the database
           const [result] = await db.execute(`INSERT INTO conversations (content, role) VALUES (?, "user")`, [question]);
          
           const {text, totalTokens} = await generateAssistantAnswer(
            { historyRows, question });

          const [createAssistantMessageResult] = await db.execute(
            `INSERT INTO conversations (role, content, token_count) VALUES (?,?,?)`,
             ['assistant', text, totalTokens ]);

          const userConversation = await getmessageById(result.insertId);
          const assistantConversation = await getmessageById(createAssistantMessageResult.insertId);
           return {
            userConversation,
            assistantConversation}

    } catch (error) {
        throw error;
    };
};