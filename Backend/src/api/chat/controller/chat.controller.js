
import {
    createConversationService,
    GEMINI_MODEL,
    geminiClient,
    // getConversationRaws,
    // generateAssistantAnswer
} from "../service/chat.service.js";

async function main() {
    const response = await geminiClient.models.generateContent({
        model: GEMINI_MODEL,
        contents: 'Explain how AI works in a few words?'
    });

    console.log(response.text);
}

// main();

async function createConversation(req, res) {
    try {
      const { question } = req.body;
      const result = await createConversationService(question);
      res.status(201).json({ 
        success: true,
        message: 'conversation created successfully',
        data:  result 

      });
      // res.send(result);

    } catch (error) {
      throw error;
    };
}

async function getConversation(req, res) {
    try {
      res.send('get conversation called');
      console.log(req.body);
    } catch (error) {
      throw error;
    
};
}
export { createConversation, getConversation };
