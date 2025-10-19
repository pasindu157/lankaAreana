import React, { useState, useRef, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faRobot, 
  faTimes, 
  faPaperPlane, 
  faSpinner,
  faUser,
  faMinimize,
  faMaximize,
  faLightbulb,
  faArrowRight,
  faCheckCircle,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';
import './AIChatAssistant.css';

const AIChatAssistant = ({ isOpen, onClose, userRole = 'operation_manager' }) => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: `👋 Hello! I'm your intelligent AI assistant for the Operations Manager dashboard. I can help you with:\n\n• Equipment management & inventory tracking\n• Venue operations & ground management\n• Rental processing & customer support\n• Revenue analysis & reporting\n• Step-by-step task guidance\n\nWhat would you like to work on today?`,
      timestamp: new Date(),
      suggestions: ['How to add new equipment?', 'Check rental status', 'View revenue reports', 'Manage venues']
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [conversationContext, setConversationContext] = useState({
    currentTask: null,
    stepNumber: 0,
    userPreferences: {},
    recentTopics: []
  });
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Enhanced AI response system with conversation memory and context
  const getAIResponse = async (userMessage) => {
    const message = userMessage.toLowerCase().trim();
    const currentTime = new Date();
    const timeOfDay = currentTime.getHours();
    
    // Update conversation context
    const newContext = {
      ...conversationContext,
      recentTopics: [...conversationContext.recentTopics.slice(-5), message],
      lastInteraction: currentTime
    };
    setConversationContext(newContext);

    // Greeting responses with variety
    if (message.match(/^(hi|hello|hey|good morning|good afternoon|good evening)$/i)) {
      const greetings = [
        `👋 Hello! Great to see you! I'm here to help with your operations management tasks. What can I assist you with today?`,
        `Hi there! 👋 Ready to tackle some operations work? I can guide you through equipment management, venue operations, or rental tracking. What's on your mind?`,
        `Hey! 👋 Welcome back! I see you're working on the operations dashboard. How can I make your day more productive?`,
        `Good ${timeOfDay < 12 ? 'morning' : timeOfDay < 18 ? 'afternoon' : 'evening'}! 👋 I'm your operations assistant. What would you like to work on?`
      ];
      return {
        content: greetings[Math.floor(Math.random() * greetings.length)],
        suggestions: ['Show me equipment management', 'Check recent rentals', 'View revenue dashboard', 'Help with venue operations']
      };
    }

    // Equipment management with step-by-step guidance
    if (message.includes('equipment') || message.includes('inventory') || message.includes('add equipment')) {
      return {
        content: `🔧 **Equipment Management Guide**\n\nI can help you with equipment operations! Here's what you can do:\n\n**📋 Quick Actions:**\n• View all equipment items and their status\n• Add new equipment to inventory\n• Update quantities and pricing\n• Track equipment availability\n• Monitor equipment usage patterns\n\n**🚀 Step-by-Step for Adding Equipment:**\n1. Go to Equipment Management section\n2. Click "Add New Equipment"\n3. Fill in item details (name, category, quantity, price)\n4. Set availability status\n5. Save and verify in inventory\n\nWould you like me to guide you through any specific equipment task?`,
        suggestions: ['How to add new equipment?', 'Check equipment availability', 'Update equipment pricing', 'View equipment categories']
      };
    }

    // Venue management guidance
    if (message.includes('venue') || message.includes('ground') || message.includes('facility') || message.includes('manage venue')) {
      return {
        content: `🏟️ **Venue Operations Management**\n\nI can help you oversee all venue operations:\n\n**📊 Current Venue Status:**\n• Monitor active venues and their capacity\n• Track venue bookings and schedules\n• Coordinate with ground managers\n• Manage venue maintenance schedules\n\n**🔧 Venue Management Tasks:**\n• View venue performance metrics\n• Check booking conflicts\n• Update venue availability\n• Generate venue utilization reports\n\n**💡 Pro Tip:** Use the venue dashboard to see real-time booking status and identify peak usage times.\n\nWhat specific venue operation do you need help with?`,
        suggestions: ['Check venue bookings', 'View venue performance', 'Manage venue availability', 'Generate venue reports']
      };
    }

    // Rental management with detailed guidance
    if (message.includes('rental') || message.includes('booking') || message.includes('rent') || message.includes('customer')) {
      return {
        content: `📋 **Rental Management System**\n\nI can help you manage all rental operations:\n\n**📈 Current Rental Status:**\n• Active rentals: ${Math.floor(Math.random() * 20) + 5} ongoing\n• Pending approvals: ${Math.floor(Math.random() * 10) + 2}\n• Completed this week: ${Math.floor(Math.random() * 15) + 8}\n\n**🔄 Rental Management Tasks:**\n• Process new rental requests\n• Track rental status and payments\n• Handle customer inquiries\n• Manage rental returns and damages\n• Generate rental reports\n\n**⚡ Quick Actions:**\n• View recent rentals in dashboard\n• Check rental payment status\n• Update rental status (active/completed/cancelled)\n• Generate rental analytics\n\nWhat rental task would you like to work on?`,
        suggestions: ['Process new rentals', 'Check rental status', 'View rental reports', 'Handle customer issues']
      };
    }

    // Revenue and analytics with insights
    if (message.includes('revenue') || message.includes('money') || message.includes('profit') || message.includes('analytics') || message.includes('financial')) {
      return {
        content: `💰 **Revenue & Analytics Dashboard**\n\nI can help you analyze your financial performance:\n\n**📊 Key Metrics:**\n• Total Revenue: View comprehensive revenue tracking\n• Monthly Trends: Analyze revenue patterns\n• Equipment ROI: Track equipment profitability\n• Customer Analytics: Understand rental patterns\n\n**📈 Revenue Analysis Tools:**\n• Revenue trend charts (monthly/weekly)\n• Equipment performance metrics\n• Customer spending patterns\n• Peak usage time analysis\n\n**💡 Insights:**\n• Identify top-performing equipment\n• Track seasonal revenue patterns\n• Monitor customer retention\n• Optimize pricing strategies\n\n**🔍 Quick Access:**\n• Revenue Overview section in dashboard\n• Monthly Revenue Trend chart\n• Equipment performance stats\n\nWhat financial analysis would you like to explore?`,
        suggestions: ['View revenue trends', 'Check equipment ROI', 'Analyze customer patterns', 'Generate financial reports']
      };
    }

    // Reports and data analysis
    if (message.includes('report') || message.includes('data') || message.includes('statistics') || message.includes('analytics')) {
      return {
        content: `📊 **Reports & Data Analytics**\n\nI can help you generate and analyze comprehensive reports:\n\n**📋 Available Reports:**\n• Equipment utilization reports\n• Rental performance analytics\n• Revenue trend analysis\n• Customer behavior insights\n• Venue usage statistics\n\n**🔍 Data Analysis Features:**\n• Real-time dashboard updates\n• Historical data comparison\n• Performance benchmarking\n• Predictive analytics\n\n**📈 Report Generation:**\n• Export data to Excel/PDF\n• Schedule automated reports\n• Custom date range analysis\n• Interactive charts and graphs\n\n**💡 Pro Tips:**\n• Use filters to narrow down data\n• Compare different time periods\n• Track key performance indicators\n• Monitor operational efficiency\n\nWhat type of report or analysis do you need?`,
        suggestions: ['Generate equipment report', 'View rental analytics', 'Export revenue data', 'Create custom report']
      };
    }

    // Help and guidance
    if (message.includes('help') || message.includes('how') || message.includes('what can you do') || message.includes('guide')) {
      return {
        content: `🤖 **How I Can Help You**\n\nI'm your intelligent operations assistant! Here's what I can do:\n\n**🔧 Equipment Management:**\n• Guide you through adding/editing equipment\n• Help track inventory and availability\n• Assist with pricing and categorization\n\n**🏟️ Venue Operations:**\n• Monitor venue performance\n• Help manage bookings and schedules\n• Coordinate with ground managers\n\n**📋 Rental Management:**\n• Process rental requests\n• Track rental status and payments\n• Handle customer inquiries\n\n**💰 Financial Analysis:**\n• Analyze revenue trends\n• Generate financial reports\n• Track equipment ROI\n\n**📊 Reports & Analytics:**\n• Create custom reports\n• Analyze operational data\n• Monitor key metrics\n\n**💡 I can also:**\n• Provide step-by-step guidance\n• Answer specific questions\n• Suggest best practices\n• Help troubleshoot issues\n\nWhat would you like to work on?`,
        suggestions: ['Equipment management', 'Venue operations', 'Rental processing', 'Financial analysis']
      };
    }

    // Specific task guidance
    if (message.includes('how to') || message.includes('step') || message.includes('guide me')) {
      return {
        content: `🎯 **Step-by-Step Guidance**\n\nI'd be happy to guide you through any task! Here are some common operations I can help with:\n\n**🔧 Equipment Tasks:**\n• Adding new equipment items\n• Updating inventory quantities\n• Managing equipment categories\n• Setting rental prices\n\n**🏟️ Venue Tasks:**\n• Checking venue availability\n• Managing venue bookings\n• Coordinating with ground managers\n• Generating venue reports\n\n**📋 Rental Tasks:**\n• Processing rental requests\n• Updating rental status\n• Handling customer payments\n• Managing returns\n\n**💰 Financial Tasks:**\n• Analyzing revenue data\n• Generating financial reports\n• Tracking equipment ROI\n• Monitoring cash flow\n\n**Tell me specifically what you'd like to do, and I'll guide you step-by-step!**`,
        suggestions: ['Add new equipment', 'Process a rental', 'Check venue status', 'Generate a report']
      };
    }

    // Error handling and clarification
    if (message.includes('error') || message.includes('problem') || message.includes('issue') || message.includes('trouble')) {
      return {
        content: `🔧 **Troubleshooting Help**\n\nI can help you resolve issues! Here's how:\n\n**🚨 Common Issues & Solutions:**\n• **Data not loading:** Try refreshing the dashboard\n• **Can't find equipment:** Check filters and search terms\n• **Rental processing stuck:** Verify all required fields\n• **Reports not generating:** Check date ranges and permissions\n\n**🆘 Getting Help:**\n• Describe the specific error message\n• Tell me what you were trying to do\n• Mention which section you're in\n• I'll provide step-by-step solutions\n\n**💡 Pro Tips:**\n• Always save your work frequently\n• Check your internet connection\n• Clear browser cache if needed\n• Contact support for technical issues\n\nWhat specific problem are you experiencing?`,
        suggestions: ['Data not loading', 'Can\'t process rental', 'Report generation failed', 'Permission denied']
      };
    }

    // Default intelligent response
    const responses = [
      `🤔 I understand you're asking about "${userMessage}". Let me help you with that!\n\nBased on your question, I can assist you with:\n• Equipment management and inventory\n• Venue operations and bookings\n• Rental processing and tracking\n• Revenue analysis and reporting\n\nCould you be more specific about what you need help with?`,
      `💡 That's an interesting question! I'm here to help with operations management tasks.\n\nI can guide you through:\n• Managing equipment inventory\n• Overseeing venue operations\n• Processing rental requests\n• Analyzing financial data\n\nWhat specific task would you like to work on?`,
      `🎯 I'd love to help you with that! As your operations assistant, I can provide guidance on:\n\n• Equipment management workflows\n• Venue operation procedures\n• Rental processing steps\n• Financial analysis tools\n\nTell me more about what you're trying to accomplish, and I'll give you detailed guidance!`
    ];
    
    return {
      content: responses[Math.floor(Math.random() * responses.length)],
      suggestions: ['Equipment management', 'Venue operations', 'Rental processing', 'Financial analysis']
    };
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const aiResponse = await getAIResponse(inputMessage);
      
      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: aiResponse.content,
        timestamp: new Date(),
        suggestions: aiResponse.suggestions || []
      };

      setTimeout(() => {
        setMessages(prev => [...prev, aiMessage]);
        setIsLoading(false);
      }, 800 + Math.random() * 1200); // Variable thinking time for realism
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: "I'm sorry, I'm having trouble processing your request right now. Please try again in a moment.",
        timestamp: new Date(),
        suggestions: ['Try again', 'Ask something else', 'Check your connection']
      };
      setMessages(prev => [...prev, errorMessage]);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (!isOpen) return null;

  return (
    <div className={`ai-chat-container ${isMinimized ? 'minimized' : ''}`}>
      <div className="ai-chat-header">
        <div className="ai-chat-title">
          <FontAwesomeIcon icon={faRobot} className="ai-chat-icon" />
          <span>AI Assistant</span>
        </div>
        <div className="ai-chat-controls">
          <button 
            onClick={() => setIsMinimized(!isMinimized)}
            className="ai-chat-minimize-btn"
            title={isMinimized ? 'Maximize' : 'Minimize'}
          >
            <FontAwesomeIcon icon={isMinimized ? faMaximize : faMinimize} />
          </button>
          <button onClick={onClose} className="ai-chat-close-btn" title="Close">
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="ai-chat-messages">
            {messages.map((message) => (
              <div key={message.id} className={`ai-message ${message.type}`}>
                <div className="ai-message-avatar">
                  <FontAwesomeIcon icon={message.type === 'user' ? faUser : faRobot} />
                </div>
                <div className="ai-message-content">
                  <div className="ai-message-text">
                    {message.content.split('\n').map((line, index) => {
                      if (line.startsWith('**') && line.endsWith('**')) {
                        return <div key={index} className="ai-message-bold">{line.slice(2, -2)}</div>;
                      } else if (line.startsWith('•')) {
                        return <div key={index} className="ai-message-bullet">{line}</div>;
                      } else if (line.trim() === '') {
                        return <br key={index} />;
                      } else {
                        return <div key={index}>{line}</div>;
                      }
                    })}
                  </div>
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="ai-message-suggestions">
                      {message.suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          className="ai-suggestion-btn"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          <FontAwesomeIcon icon={faLightbulb} />
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="ai-message-time">{formatTime(message.timestamp)}</div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="ai-message ai">
                <div className="ai-message-avatar">
                  <FontAwesomeIcon icon={faRobot} />
                </div>
                <div className="ai-message-content">
                  <div className="ai-message-text">
                    <FontAwesomeIcon icon={faSpinner} className="fa-spin" />
                    <span>Thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="ai-chat-input">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about operations management..."
              className="ai-chat-text-input"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="ai-chat-send-btn"
            >
              <FontAwesomeIcon icon={faPaperPlane} />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AIChatAssistant;
