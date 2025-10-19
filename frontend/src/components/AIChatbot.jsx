// AIChatbot.jsx
import React, { useState, useRef, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faRobot, 
  faUser, 
  faPaperPlane, 
  faTimes, 
  faMinus,
  faExpand,
  faTrash,
  faSpinner
} from '@fortawesome/free-solid-svg-icons';
import aiService from '../services/aiService';
import './AIChatbot.css';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your advanced AI assistant for LankaArena. I have comprehensive knowledge about the entire platform including user management, venue operations, booking systems, payment processing, equipment rental, security features, and technical architecture. I can answer any question about the system. How can I help you today?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [suggestedQuestions, setSuggestedQuestions] = useState([
    "What is LankaArena?",
    "How does the booking system work?",
    "What are the user roles?",
    "How do payments work?",
    "What security features are available?",
    "How do I manage venues?",
    "What equipment can be rented?",
    "How does the dashboard work?"
  ]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus();
    }
  }, [isOpen, isMinimized]);

  // Get AI response using the AI service
  const getAIResponse = async (userMessage) => {
    try {
      return await aiService.getResponse(userMessage);
    } catch (error) {
      console.error('AI Service Error:', error);
      return "I'm sorry, I'm having trouble processing your request right now. Please try again in a moment.";
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setConversationHistory(prev => [...prev, userMessage.text]);
    setInputText('');
    setIsLoading(true);

    try {
      const aiResponse = await getAIResponse(userMessage.text);
      
      const botMessage = {
        id: Date.now() + 1,
        text: aiResponse,
        sender: 'bot',
        timestamp: new Date()
      };

      // Add a small delay to make it feel more natural
      setTimeout(() => {
        setMessages(prev => [...prev, botMessage]);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.",
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsLoading(false);
    }
  };

  const handleSuggestedQuestion = (question) => {
    setInputText(question);
    // Auto-send the suggested question
    setTimeout(() => {
      handleSendMessage();
    }, 100);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 1,
        text: "Hello! I'm your advanced AI assistant for LankaArena. I have comprehensive knowledge about the entire platform including user management, venue operations, booking systems, payment processing, equipment rental, security features, and technical architecture. I can answer any question about the system. How can I help you today?",
        sender: 'bot',
        timestamp: new Date()
      }
    ]);
    setConversationHistory([]);
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
    setIsMinimized(false);
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <button 
        className={`ai-chat-toggle ${isOpen ? 'active' : ''}`}
        onClick={toggleChat}
        title="AI Assistant"
      >
        <FontAwesomeIcon icon={faRobot} />
        {!isOpen && <span className="notification-dot"></span>}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className={`ai-chat-window ${isMinimized ? 'minimized' : ''}`}>
          {/* Chat Header */}
          <div className="chat-header">
            <div className="chat-title">
              <FontAwesomeIcon icon={faRobot} className="chat-icon" />
              <span>AI Assistant</span>
            </div>
            <div className="chat-controls">
              <button 
                onClick={toggleMinimize}
                className="control-btn"
                title={isMinimized ? "Expand" : "Minimize"}
              >
                <FontAwesomeIcon icon={isMinimized ? faExpand : faMinus} />
              </button>
              <button 
                onClick={toggleChat}
                className="control-btn close-btn"
                title="Close"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          {!isMinimized && (
            <>
              <div className="chat-messages">
                {messages.map((message) => (
                  <div 
                    key={message.id} 
                    className={`message ${message.sender}`}
                  >
                    <div className="message-avatar">
                      <FontAwesomeIcon 
                        icon={message.sender === 'user' ? faUser : faRobot} 
                      />
                    </div>
                    <div className="message-content">
                      <div className="message-text">{message.text}</div>
                      <div className="message-time">
                        {message.timestamp.toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="message bot">
                    <div className="message-avatar">
                      <FontAwesomeIcon icon={faRobot} />
                    </div>
                    <div className="message-content">
                      <div className="message-text">
                        <FontAwesomeIcon icon={faSpinner} className="spinning" />
                        Thinking...
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Suggested Questions */}
                {messages.length <= 1 && !isLoading && (
                  <div className="suggested-questions">
                    <div className="suggested-title">Try asking me:</div>
                    <div className="suggested-list">
                      {suggestedQuestions.map((question, index) => (
                        <button
                          key={index}
                          className="suggested-question"
                          onClick={() => handleSuggestedQuestion(question)}
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="chat-input-container">
                <div className="chat-actions">
                  <button 
                    onClick={clearChat}
                    className="action-btn"
                    title="Clear Chat"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </div>
                <div className="chat-input-wrapper">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask me anything about your dashboard..."
                    className="chat-input"
                    disabled={isLoading}
                  />
                  <button 
                    onClick={handleSendMessage}
                    className="send-btn"
                    disabled={!inputText.trim() || isLoading}
                  >
                    <FontAwesomeIcon icon={faPaperPlane} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default AIChatbot;
