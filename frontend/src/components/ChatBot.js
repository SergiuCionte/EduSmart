// ChatBot.jsx
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './ChatBot.css';
const ChatBot = () => {
    const [messages, setMessages] = useState([
        {
            text: 'Bun venit! Sunt asistentul virtual EduSmart. Cu ce te pot ajuta? Poți întreba despre cursuri, înscrieri sau orice altă informație!',
            sender: 'bot'
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const chatContainerRef = useRef(null);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        // Add user message to chat
        const userMessage = { text: input, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            // Connect to your backend API that integrates with OpenAI or another AI service
            const response = await axios.post('http://localhost:5000/api/chatbot', {
                message: input
            });

            // Add bot response
            setMessages(prev => [...prev, {
                text: response.data.reply || 'Îmi pare rău, am întâmpinat o problemă. Încearcă din nou.',
                sender: 'bot'
            }]);
        } catch (error) {
            console.error('Error communicating with chatbot:', error);

            // Fallback response in case of error
            setMessages(prev => [...prev, {
                text: 'Îmi pare rău, dar momentan nu pot procesa cererea ta. Verifică conexiunea la internet sau încearcă mai târziu.',
                sender: 'bot'
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    };

    return (
        <div className="chatbot-container">
            <div className="chatbot-header">
                <h3>Asistent Virtual EduSmart</h3>
            </div>

            <div className="chat-messages" ref={chatContainerRef}>
                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`message ${message.sender === 'user' ? 'user-message' : 'bot-message'}`}
                    >
                        {message.text}
                    </div>
                ))}
                {isLoading && (
                    <div className="message bot-message typing">
                        <span className="dot"></span>
                        <span className="dot"></span>
                        <span className="dot"></span>
                    </div>
                )}
            </div>

            <div className="chat-input">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Tastează mesajul tău..."
                    disabled={isLoading}
                />
                <button
                    onClick={handleSend}
                    disabled={isLoading || !input.trim()}
                >
                    Trimite
                </button>
            </div>
        </div>
    );
};

export default ChatBot;