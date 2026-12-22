import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar/Sidebar';
import ChatHeader from './components/ChatHeader/ChatHeader';
import MessageList from './components/MessageList/MessageList';
import ChatInput from './components/ChatInput/ChatInput';
import './App.css';

const API_BASE_URL = 'http://localhost:3888/api';

function App() {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [conversations, isLoading]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/chat/conversations`);
      if (response.data.success) {
        setConversations(response.data.data.conversations);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const handleSendMessage = async question => {
    // Optimistically add user message
    const tempUserMessage = {
      id: Date.now(),
      role: 'user',
      content: question,
    };
    setConversations(prev => [...prev, tempUserMessage]);
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/chat/conversations`, {
        question,
      });
      if (response.data.success) {
        const { userConversation, assistantConversation } = response.data.data;
        // Replace temp message with real ones
        setConversations(prev => {
          const filtered = prev.filter(msg => msg.id !== tempUserMessage.id);
          return [...filtered, userConversation, assistantConversation];
        });
      }
    } catch (error) {
      console.error('Error posting conversation:', error);

      // Extract error message from backend response or use a realistic fallback
      const errorMessage =
        error.response?.data?.message ||
        'There was an error generating a response.';

      // Add error message to chat
      const errorConversation = {
        id: Date.now() + 1,
        role: 'assistant',
        content: errorMessage,
      };

      setConversations(prev => [...prev, errorConversation]);
    } finally {
      setIsLoading(false);
    }
  };



// const handleSendMessage = async question => {

//   console.log('STEP 1: handleSendMessage called');
//   console.log('Question:', question);

//   const tempUserMessage = {
//     id: Date.now(),
//     role: 'user',
//     content: question,
//   };

//   setConversations(prev => [...prev, tempUserMessage]);
//   setIsLoading(true);

//   try {

//     console.log('STEP 2: About to send Axios request');

//     const response = await axios.post(
//       `${API_BASE_URL}/chat/conversations`,
//       { question }
//     );

//     console.log('STEP 3: Backend response:', response.data);

//     if (response.data.success) {
//       const { userConversation, assistantConversation } = response.data.data;

//       setConversations(prev => {
//         const filtered = prev.filter(msg => msg.id !== tempUserMessage.id);

//         return [...filtered, userConversation, assistantConversation];
//       });
//     }

//   } catch (error) {

//     console.log('STEP 4: Axios error:', error);
//     console.log('Error details:', error.message);

//   } finally {

//     console.log('STEP 5: Request finished');
//     setIsLoading(false);
//   }
// };















  return (
    <div className='app'>
      <Sidebar />

      <main className='chat'>
        <ChatHeader />

        <MessageList
          conversations={conversations}
          isLoading={isLoading}
          messagesEndRef={messagesEndRef}
        />

        <ChatInput
          handleSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}

export default App;
