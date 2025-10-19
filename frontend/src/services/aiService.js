// aiService.js - Advanced AI Service with comprehensive system knowledge

class AIService {
  constructor() {
    this.apis = [
      {
        name: 'Hugging Face',
        url: 'https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium',
        headers: {
          'Authorization': 'Bearer hf_your_token_here', // Replace with your free token
          'Content-Type': 'application/json',
        },
        enabled: false // Set to true when you get a token
      },
      {
        name: 'OpenAI Compatible (Free)',
        url: 'https://api.openai.com/v1/chat/completions',
        headers: {
          'Authorization': 'Bearer your_openai_key', // Replace with your key
          'Content-Type': 'application/json',
        },
        enabled: false // Set to true when you get a key
      }
    ];

    // System knowledge base
    this.systemKnowledge = {
      platform: {
        name: "LankaArena",
        description: "A comprehensive sports venue booking and management platform",
        version: "2.0",
        features: [
          "Multi-role user management (Admin, Ground Manager, Operation Manager, Users)",
          "Venue booking and reservation system",
          "Equipment rental management",
          "Payment processing and financial tracking",
          "Real-time dashboard analytics",
          "Security monitoring and audit logs",
          "Mobile-responsive design",
          "Multi-language support"
        ]
      },
      userRoles: {
        admin: {
          permissions: ["Full system access", "User management", "Financial oversight", "Security monitoring", "System configuration"],
          features: ["Dashboard analytics", "User management", "Financial reports", "Security logs", "Venue oversight", "Payment management"]
        },
        groundManager: {
          permissions: ["Venue management", "Booking management", "Equipment management", "Revenue tracking"],
          features: ["Venue dashboard", "Booking management", "Equipment rental", "Maintenance scheduling", "Revenue analytics"]
        },
        operationManager: {
          permissions: ["Equipment management", "Rental processing", "Inventory tracking"],
          features: ["Equipment dashboard", "Rental management", "Inventory tracking", "Maintenance logs"]
        },
        user: {
          permissions: ["Book venues", "Rent equipment", "View booking history", "Make payments"],
          features: ["Venue search", "Booking system", "Equipment rental", "Payment processing", "Booking history"]
        }
      },
      modules: {
        dashboard: {
          description: "Central hub for system overview and analytics",
          components: ["Statistics cards", "Recent transactions", "Top venues", "Revenue analytics", "User growth metrics"],
          dataSources: ["User database", "Booking records", "Payment transactions", "Venue information"]
        },
        userManagement: {
          description: "Comprehensive user account and role management",
          features: ["User registration", "Role assignment", "Account status management", "User analytics", "Bulk operations"],
          security: ["Password policies", "Account verification", "Access control", "Audit trails"]
        },
        venueManagement: {
          description: "Complete venue lifecycle management",
          features: ["Venue registration", "Availability management", "Pricing configuration", "Image management", "Location services"],
          analytics: ["Booking patterns", "Revenue tracking", "Popularity metrics", "Performance indicators"]
        },
        bookingSystem: {
          description: "Advanced booking and reservation management",
          features: ["Real-time availability", "Conflict resolution", "Automated confirmations", "Cancellation handling", "Waitlist management"],
          notifications: ["Email confirmations", "SMS alerts", "Push notifications", "Calendar integration"]
        },
        paymentSystem: {
          description: "Secure payment processing and financial management",
          methods: ["Credit/Debit cards", "Bank transfers", "Digital wallets", "Cash payments"],
          features: ["Payment tracking", "Refund processing", "Financial reporting", "Tax calculations", "Commission management"]
        },
        equipmentRental: {
          description: "Equipment inventory and rental management",
          features: ["Inventory tracking", "Availability management", "Condition monitoring", "Maintenance scheduling", "Rental pricing"],
          categories: ["Sports equipment", "Audio/Visual", "Furniture", "Safety equipment", "Maintenance tools"]
        },
        securitySystem: {
          description: "Comprehensive security monitoring and access control",
          features: ["User authentication", "Role-based access", "Audit logging", "Threat detection", "Data encryption"],
          monitoring: ["Login attempts", "Data access", "System changes", "Security events", "Performance metrics"]
        }
      },
      technicalSpecs: {
        frontend: {
          framework: "React.js",
          styling: "CSS3 with custom properties",
          icons: "FontAwesome",
          charts: "Custom SVG components",
          stateManagement: "React Hooks",
          routing: "React Router"
        },
        backend: {
          runtime: "Node.js",
          framework: "Express.js",
          database: "MongoDB",
          authentication: "Session-based",
          fileUpload: "Multer",
          email: "Nodemailer"
        },
        deployment: {
          frontend: "Static hosting",
          backend: "Node.js server",
          database: "MongoDB Atlas",
          storage: "Local file system"
        }
      },
      businessLogic: {
        bookingFlow: [
          "User searches for venues",
          "Selects date and time",
          "Views availability",
          "Makes booking request",
          "Payment processing",
          "Confirmation sent",
          "Venue notification"
        ],
        paymentFlow: [
          "Payment method selection",
          "Amount calculation",
          "Tax and commission calculation",
          "Payment processing",
          "Confirmation generation",
          "Receipt delivery",
          "Revenue distribution"
        ],
        userRegistration: [
          "Account creation",
          "Email verification",
          "Profile completion",
          "Role assignment",
          "Access permissions",
          "Welcome notification"
        ]
      }
    };
  }

  // Get AI response with fallbacks
  async getResponse(userMessage) {
    // First try Hugging Face API
    if (this.apis[0].enabled) {
      try {
        return await this.callHuggingFace(userMessage);
      } catch (error) {
        console.log('Hugging Face API failed, trying fallback...');
      }
    }

    // Try OpenAI compatible API
    if (this.apis[1].enabled) {
      try {
        return await this.callOpenAI(userMessage);
      } catch (error) {
        console.log('OpenAI API failed, using local fallback...');
      }
    }

    // Use local fallback responses
    return this.getLocalResponse(userMessage);
  }

  // Hugging Face API call
  async callHuggingFace(message) {
    const response = await fetch(this.apis[0].url, {
      method: 'POST',
      headers: this.apis[0].headers,
      body: JSON.stringify({
        inputs: message,
        parameters: {
          max_length: 150,
          temperature: 0.7,
          do_sample: true
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Hugging Face API error: ${response.status}`);
    }

    const data = await response.json();
    return data[0]?.generated_text || "I couldn't process that request.";
  }

  // OpenAI compatible API call
  async callOpenAI(message) {
    const response = await fetch(this.apis[1].url, {
      method: 'POST',
      headers: this.apis[1].headers,
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful AI assistant for a sports venue booking platform admin dashboard. Help users with dashboard questions, data analysis, and general queries. Keep responses concise and helpful.'
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 150,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "I couldn't process that request.";
  }

  // Advanced local response system with comprehensive knowledge
  getLocalResponse(userMessage) {
    const message = userMessage.toLowerCase();
    
    // System overview and platform information
    if (this.matchesKeywords(message, ['what is', 'about', 'platform', 'system', 'lankaarena'])) {
      return `LankaArena is a comprehensive sports venue booking and management platform (v${this.systemKnowledge.platform.version}). It provides multi-role user management, venue booking systems, equipment rental, payment processing, and real-time analytics. The platform supports Admin, Ground Manager, Operation Manager, and regular User roles with specific permissions and features for each.`;
    }
    
    // User roles and permissions
    if (this.matchesKeywords(message, ['roles', 'permissions', 'admin', 'ground manager', 'operation manager', 'user types'])) {
      return this.getRoleInformation(message);
    }
    
    // Dashboard and analytics
    if (this.matchesKeywords(message, ['dashboard', 'analytics', 'data', 'stats', 'metrics', 'overview'])) {
      return this.getDashboardInformation(message);
    }
    
    // User management
    if (this.matchesKeywords(message, ['users', 'customers', 'members', 'accounts', 'registration', 'user management'])) {
      return this.getUserManagementInformation(message);
    }
    
    // Venue management
    if (this.matchesKeywords(message, ['venues', 'locations', 'facilities', 'venue management', 'booking venues'])) {
      return this.getVenueManagementInformation(message);
    }
    
    // Booking system
    if (this.matchesKeywords(message, ['bookings', 'reservations', 'appointments', 'booking system', 'schedule'])) {
      return this.getBookingSystemInformation(message);
    }
    
    // Payment system
    if (this.matchesKeywords(message, ['payments', 'transactions', 'billing', 'money', 'revenue', 'financial', 'payment methods'])) {
      return this.getPaymentSystemInformation(message);
    }
    
    // Equipment rental
    if (this.matchesKeywords(message, ['equipment', 'rental', 'inventory', 'tools', 'gear'])) {
      return this.getEquipmentRentalInformation(message);
    }
    
    // Security system
    if (this.matchesKeywords(message, ['security', 'safety', 'protection', 'authentication', 'access control', 'audit'])) {
      return this.getSecuritySystemInformation(message);
    }
    
    // Technical specifications
    if (this.matchesKeywords(message, ['technical', 'technology', 'framework', 'database', 'backend', 'frontend', 'architecture'])) {
      return this.getTechnicalInformation(message);
    }
    
    // Business processes
    if (this.matchesKeywords(message, ['process', 'workflow', 'how does', 'how to', 'steps', 'procedure'])) {
      return this.getBusinessProcessInformation(message);
    }
    
    // Help and support
    if (this.matchesKeywords(message, ['help', 'support', 'assistance', 'guide', 'tutorial', 'how can i'])) {
      return this.getHelpInformation(message);
    }
    
    // Greetings
    if (this.matchesKeywords(message, ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'greetings'])) {
      return `Hello! I'm your advanced AI assistant for LankaArena. I have comprehensive knowledge about the entire platform including user management, venue operations, booking systems, payment processing, equipment rental, security features, and technical architecture. How can I help you today?`;
    }
    
    // Capabilities
    if (this.matchesKeywords(message, ['what can you do', 'capabilities', 'features', 'abilities', 'functions'])) {
      return `I can provide detailed information about all aspects of LankaArena including: user roles and permissions, dashboard analytics, venue management, booking systems, payment processing, equipment rental, security features, technical specifications, business processes, troubleshooting, and system administration. I can also help with data interpretation, feature explanations, and operational guidance.`;
    }
    
    // Time and date
    if (this.matchesKeywords(message, ['time', 'date', 'when', 'current', 'now'])) {
      return `Current time: ${new Date().toLocaleString()}. You can use this for scheduling, time-sensitive operations, and data analysis. The system tracks all activities with timestamps for audit purposes.`;
    }
    
    // Weather and external factors
    if (this.matchesKeywords(message, ['weather', 'forecast', 'rain', 'sunny', 'climate', 'conditions'])) {
      return `Weather conditions significantly impact outdoor venue bookings. While I can't provide real-time weather data, I recommend integrating with weather APIs for automated booking adjustments. The system can be configured to send weather alerts to users and adjust pricing based on conditions.`;
    }
    
    // Thank you
    if (this.matchesKeywords(message, ['thank', 'thanks', 'appreciate', 'grateful'])) {
      return `You're very welcome! I'm here to help you maximize the potential of LankaArena. Feel free to ask me about any aspect of the platform - from technical details to business processes.`;
    }
    
    // Troubleshooting
    if (this.matchesKeywords(message, ['error', 'problem', 'issue', 'bug', 'troubleshoot', 'fix', 'broken'])) {
      return this.getTroubleshootingInformation(message);
    }
    
    // Default intelligent response
    return this.getIntelligentDefaultResponse(userMessage);
  }

  // Helper method to check if message matches keywords
  matchesKeywords(message, keywords) {
    return keywords.some(keyword => message.includes(keyword));
  }

  // Role-specific information
  getRoleInformation(message) {
    const roles = this.systemKnowledge.userRoles;
    
    if (message.includes('admin')) {
      return `Admin Role: Full system access with permissions for user management, financial oversight, security monitoring, and system configuration. Features include dashboard analytics, user management, financial reports, security logs, venue oversight, and payment management. Admins can manage all aspects of the platform.`;
    }
    
    if (message.includes('ground manager') || message.includes('groundmanager')) {
      return `Ground Manager Role: Manages venues and bookings with permissions for venue management, booking management, equipment management, and revenue tracking. Features include venue dashboard, booking management, equipment rental, maintenance scheduling, and revenue analytics.`;
    }
    
    if (message.includes('operation manager') || message.includes('operationmanager')) {
      return `Operation Manager Role: Handles equipment and rental operations with permissions for equipment management, rental processing, and inventory tracking. Features include equipment dashboard, rental management, inventory tracking, and maintenance logs.`;
    }
    
    if (message.includes('user') || message.includes('customer')) {
      return `User Role: Standard customer access with permissions to book venues, rent equipment, view booking history, and make payments. Features include venue search, booking system, equipment rental, payment processing, and booking history.`;
    }
    
    return `LankaArena has four main user roles: Admin (full system access), Ground Manager (venue management), Operation Manager (equipment management), and Users (booking and rental). Each role has specific permissions and features tailored to their responsibilities.`;
  }

  // Dashboard information
  getDashboardInformation(message) {
    const dashboard = this.systemKnowledge.modules.dashboard;
    
    if (message.includes('components') || message.includes('widgets')) {
      return `Dashboard Components: ${dashboard.components.join(', ')}. The dashboard provides real-time analytics from multiple data sources including user database, booking records, payment transactions, and venue information.`;
    }
    
    if (message.includes('data') || message.includes('sources')) {
      return `Dashboard Data Sources: ${dashboard.dataSources.join(', ')}. The system aggregates data from all modules to provide comprehensive analytics and insights for decision-making.`;
    }
    
    return `The dashboard is the central hub for system overview and analytics. It displays key metrics, recent activities, and performance indicators to help you monitor and manage the platform effectively.`;
  }

  // User management information
  getUserManagementInformation(message) {
    const userMgmt = this.systemKnowledge.modules.userManagement;
    
    if (message.includes('features')) {
      return `User Management Features: ${userMgmt.features.join(', ')}. This module handles the complete user lifecycle from registration to account management.`;
    }
    
    if (message.includes('security')) {
      return `User Security Features: ${userMgmt.security.join(', ')}. The system implements comprehensive security measures to protect user accounts and data.`;
    }
    
    return `User Management provides comprehensive account and role management capabilities. It handles user registration, role assignment, account status management, user analytics, and bulk operations with robust security features.`;
  }

  // Venue management information
  getVenueManagementInformation(message) {
    const venueMgmt = this.systemKnowledge.modules.venueManagement;
    
    if (message.includes('features')) {
      return `Venue Management Features: ${venueMgmt.features.join(', ')}. This module manages the complete venue lifecycle.`;
    }
    
    if (message.includes('analytics')) {
      return `Venue Analytics: ${venueMgmt.analytics.join(', ')}. Track venue performance and optimize operations.`;
    }
    
    return `Venue Management handles complete venue lifecycle management including registration, availability, pricing, images, and location services with comprehensive analytics for performance tracking.`;
  }

  // Booking system information
  getBookingSystemInformation(message) {
    const booking = this.systemKnowledge.modules.bookingSystem;
    
    if (message.includes('features')) {
      return `Booking System Features: ${booking.features.join(', ')}. Advanced booking management with real-time capabilities.`;
    }
    
    if (message.includes('notifications')) {
      return `Booking Notifications: ${booking.notifications.join(', ')}. Automated communication system for booking events.`;
    }
    
    return `The booking system provides advanced reservation management with real-time availability, conflict resolution, automated confirmations, and comprehensive notification system.`;
  }

  // Payment system information
  getPaymentSystemInformation(message) {
    const payment = this.systemKnowledge.modules.paymentSystem;
    
    if (message.includes('methods')) {
      return `Payment Methods: ${payment.methods.join(', ')}. Multiple payment options for user convenience.`;
    }
    
    if (message.includes('features')) {
      return `Payment Features: ${payment.features.join(', ')}. Comprehensive financial management capabilities.`;
    }
    
    return `The payment system provides secure processing with multiple payment methods, comprehensive tracking, refund processing, financial reporting, and commission management.`;
  }

  // Equipment rental information
  getEquipmentRentalInformation(message) {
    const equipment = this.systemKnowledge.modules.equipmentRental;
    
    if (message.includes('features')) {
      return `Equipment Rental Features: ${equipment.features.join(', ')}. Complete inventory and rental management.`;
    }
    
    if (message.includes('categories')) {
      return `Equipment Categories: ${equipment.categories.join(', ')}. Organized inventory for easy management.`;
    }
    
    return `Equipment Rental manages inventory tracking, availability, condition monitoring, maintenance scheduling, and rental pricing across multiple equipment categories.`;
  }

  // Security system information
  getSecuritySystemInformation(message) {
    const security = this.systemKnowledge.modules.securitySystem;
    
    if (message.includes('features')) {
      return `Security Features: ${security.features.join(', ')}. Comprehensive security implementation.`;
    }
    
    if (message.includes('monitoring')) {
      return `Security Monitoring: ${security.monitoring.join(', ')}. Real-time security surveillance and logging.`;
    }
    
    return `The security system provides comprehensive monitoring with user authentication, role-based access, audit logging, threat detection, and data encryption with real-time monitoring capabilities.`;
  }

  // Technical information
  getTechnicalInformation(message) {
    const tech = this.systemKnowledge.technicalSpecs;
    
    if (message.includes('frontend')) {
      return `Frontend Technology: ${tech.frontend.framework} with ${tech.frontend.styling}, ${tech.frontend.icons}, ${tech.frontend.charts}, ${tech.frontend.stateManagement}, and ${tech.frontend.routing}.`;
    }
    
    if (message.includes('backend')) {
      return `Backend Technology: ${tech.backend.runtime} with ${tech.backend.framework}, ${tech.backend.database}, ${tech.backend.authentication}, ${tech.backend.fileUpload}, and ${tech.backend.email}.`;
    }
    
    if (message.includes('deployment')) {
      return `Deployment: ${tech.deployment.frontend} for frontend, ${tech.deployment.backend} for backend, ${tech.deployment.database} for database, and ${tech.deployment.storage} for file storage.`;
    }
    
    return `LankaArena is built with modern technologies: React.js frontend, Node.js/Express.js backend, MongoDB database, with comprehensive security and deployment configurations.`;
  }

  // Business process information
  getBusinessProcessInformation(message) {
    const business = this.systemKnowledge.businessLogic;
    
    if (message.includes('booking') || message.includes('reservation')) {
      return `Booking Process: ${business.bookingFlow.join(' → ')}. This is the complete user journey for making a booking.`;
    }
    
    if (message.includes('payment') || message.includes('transaction')) {
      return `Payment Process: ${business.paymentFlow.join(' → ')}. This is the complete payment processing workflow.`;
    }
    
    if (message.includes('registration') || message.includes('signup')) {
      return `User Registration Process: ${business.userRegistration.join(' → ')}. This is the complete user onboarding workflow.`;
    }
    
    return `LankaArena implements structured business processes for bookings, payments, and user registration with automated workflows and comprehensive tracking.`;
  }

  // Help information
  getHelpInformation(message) {
    return `I can help you with comprehensive information about LankaArena including: system architecture, user roles, dashboard analytics, venue management, booking systems, payment processing, equipment rental, security features, technical specifications, business processes, troubleshooting, and operational guidance. Ask me about any specific aspect of the platform!`;
  }

  // Troubleshooting information
  getTroubleshootingInformation(message) {
    if (message.includes('login') || message.includes('authentication')) {
      return `Login Issues: Check user credentials, account status, and session validity. The system uses session-based authentication with security monitoring. Contact admin if persistent issues occur.`;
    }
    
    if (message.includes('booking') || message.includes('reservation')) {
      return `Booking Issues: Check venue availability, payment status, and user permissions. The system has conflict resolution and automated confirmation features.`;
    }
    
    if (message.includes('payment') || message.includes('transaction')) {
      return `Payment Issues: Verify payment method, check transaction status, and review financial logs. The system supports multiple payment methods with comprehensive tracking.`;
    }
    
    return `For troubleshooting: Check system logs, verify user permissions, review error messages, and ensure all required data is properly configured. The system has comprehensive monitoring and logging capabilities.`;
  }

  // Intelligent default response
  getIntelligentDefaultResponse(userMessage) {
    // Try to extract key concepts from the message
    const words = userMessage.toLowerCase().split(' ');
    const systemTerms = Object.keys(this.systemKnowledge.modules);
    const foundTerms = words.filter(word => 
      systemTerms.some(term => term.includes(word) || word.includes(term))
    );
    
    if (foundTerms.length > 0) {
      return `I understand you're asking about "${userMessage}". Based on the terms I recognize (${foundTerms.join(', ')}), I can provide detailed information about those aspects of LankaArena. Could you be more specific about what you'd like to know?`;
    }
    
    return `I understand you're asking about: "${userMessage}". While I have comprehensive knowledge about LankaArena's platform architecture, user management, venue operations, booking systems, payment processing, equipment rental, security features, and technical specifications, I might need more specific information to provide the most helpful answer. Could you rephrase your question or ask about a specific aspect of the system?`;
  }

  // Enable specific API (call this when you get API keys)
  enableAPI(apiName, apiKey) {
    if (apiName === 'huggingface') {
      this.apis[0].enabled = true;
      this.apis[0].headers.Authorization = `Bearer ${apiKey}`;
    } else if (apiName === 'openai') {
      this.apis[1].enabled = true;
      this.apis[1].headers.Authorization = `Bearer ${apiKey}`;
    }
  }
}

// Export singleton instance
export default new AIService();
