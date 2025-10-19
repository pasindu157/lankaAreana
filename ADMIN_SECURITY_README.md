# Admin Security System

A comprehensive security management system for the LankaArena admin panel with modern UI and full database integration.

## Features

### 🔐 Security Dashboard
- Real-time security statistics
- Critical events monitoring
- Active sessions overview
- Recent security events timeline
- Visual analytics and charts

### 📊 Security Events Management
- Complete audit trail of all security events
- Advanced filtering by event type, severity, and date range
- Real-time event monitoring
- Event categorization and status tracking
- Detailed event metadata and user information

### 👥 Active Sessions Management
- View all active user sessions
- Session details including IP, location, and device info
- Terminate suspicious or unwanted sessions
- Geolocation tracking
- Session timeout management

### 🚫 IP Blocking System
- Block malicious or suspicious IP addresses
- Temporary or permanent IP blocks
- Reason tracking for blocked IPs
- Bulk IP management
- IP whitelist functionality

### ⚙️ Security Settings
- Password policy configuration
- Login security settings
- System security options
- Notification preferences
- Two-factor authentication setup

## Database Models

### SecurityEvent
Tracks all security-related events in the system:
- Event types: login, logout, failed_login, password_change, account_locked, suspicious_activity, data_access, system_change
- User information and IP tracking
- Severity levels: low, medium, high, critical
- Geolocation data
- Event metadata and descriptions

### UserSession
Manages active user sessions:
- Session tracking and management
- IP address and user agent logging
- Geolocation information
- Session timeout and expiration
- Activity monitoring

### SecuritySettings
Stores system-wide security configurations:
- Password policy settings
- Login security parameters
- System security options
- Notification preferences
- Audit logging settings

### BlockedIP
Manages blocked IP addresses:
- IP address blocking
- Reason tracking
- Expiration dates
- Admin who blocked the IP
- Active/inactive status

## API Endpoints

### Security Dashboard
- `GET /admin/security/dashboard` - Get security overview data

### Security Events
- `GET /admin/security/events` - Get security events with filtering
- Query parameters: page, limit, eventType, severity, status, startDate, endDate

### Active Sessions
- `GET /admin/security/sessions` - Get active sessions
- `DELETE /admin/security/sessions/:sessionId` - Terminate a session

### Blocked IPs
- `GET /admin/security/blocked-ips` - Get blocked IP addresses
- `POST /admin/security/block-ip` - Block a new IP address
- `DELETE /admin/security/unblock-ip/:id` - Unblock an IP address

### Security Settings
- `GET /admin/security/settings` - Get current security settings
- `PUT /admin/security/settings` - Update security settings

### Analytics
- `GET /admin/security/analytics` - Get security analytics data
- Query parameters: period (24h, 7d, 30d)

## Security Features

### Authentication & Authorization
- JWT token-based authentication
- Admin role verification
- Secure API endpoints
- Session management

### Data Protection
- Encrypted sensitive data
- Secure password policies
- IP address validation
- Geolocation tracking

### Monitoring & Alerting
- Real-time event logging
- Critical event notifications
- Suspicious activity detection
- Automated security responses

## UI Components

### Modern Design
- Light color theme with professional appearance
- Responsive design for all screen sizes
- Smooth animations and transitions
- Intuitive user interface

### Interactive Elements
- Real-time data updates
- Advanced filtering and search
- Interactive charts and graphs
- Drag-and-drop functionality

### Accessibility
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode
- Mobile-friendly interface

## Installation & Setup

1. **Backend Setup**
   ```bash
   # Install dependencies
   npm install

   # Add security models to your MongoDB
   # The models will be created automatically when first accessed
   ```

2. **Frontend Setup**
   ```bash
   # Install dependencies
   npm install

   # The component is already integrated into the admin panel
   ```

3. **Environment Variables**
   ```env
   JWT_SECRET=your-jwt-secret-key
   MONGODB_URI=your-mongodb-connection-string
   ```

## Usage

1. **Access the Security Panel**
   - Navigate to the admin dashboard
   - Click on "System Security" in the sidebar
   - The security panel will load with real-time data

2. **Monitor Security Events**
   - View the dashboard for an overview
   - Use the "Security Events" tab for detailed event logs
   - Apply filters to find specific events

3. **Manage Sessions**
   - Go to "Active Sessions" tab
   - View all active user sessions
   - Terminate suspicious sessions if needed

4. **Block IP Addresses**
   - Use the "Blocked IPs" tab
   - Add new IP addresses to block
   - Manage existing blocked IPs

5. **Configure Security Settings**
   - Access the "Settings" tab
   - Modify password policies
   - Adjust login security settings
   - Configure system security options

## Security Best Practices

1. **Regular Monitoring**
   - Check the security dashboard daily
   - Review critical events immediately
   - Monitor failed login attempts

2. **IP Management**
   - Block suspicious IPs promptly
   - Review blocked IPs regularly
   - Use whitelist for trusted IPs

3. **Session Management**
   - Monitor active sessions
   - Terminate inactive sessions
   - Watch for unusual session patterns

4. **Settings Configuration**
   - Enforce strong password policies
   - Enable two-factor authentication
   - Configure appropriate session timeouts

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Ensure JWT token is valid
   - Check user role permissions
   - Verify API endpoint access

2. **Data Loading Issues**
   - Check database connection
   - Verify model imports
   - Review API response format

3. **UI Rendering Problems**
   - Clear browser cache
   - Check CSS file loading
   - Verify component imports

### Support

For technical support or feature requests, please contact the development team or create an issue in the project repository.

## License

This security system is part of the LankaArena project and follows the same licensing terms.
