import React, { useState, useEffect } from 'react';
import './styles/Admin_security.css';
import Admin_nav from './Admin_nav';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faShieldAlt, 
    faExclamationTriangle, 
    faUserShield, 
    faLock, 
    faEye, 
    faBan, 
    faChartLine,
    faCog,
    faSearch,
    faFilter,
    faDownload,
    faRefresh,
    faTimes,
    faCheck,
    faWarning,
    faInfoCircle,
    faGlobe,
    faDesktop,
    faMobile,
    faClock,
    faMapMarkerAlt
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';

const Admin_security = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [securityData, setSecurityData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [events, setEvents] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [blockedIPs, setBlockedIPs] = useState([]);
    const [settings, setSettings] = useState(null);
    const [filters, setFilters] = useState({
        eventType: '',
        severity: '',
        status: '',
        startDate: '',
        endDate: ''
    });
    const [newBlockIP, setNewBlockIP] = useState({
        ipAddress: '',
        reason: '',
        expiresAt: ''
    });

    useEffect(() => {
        fetchSecurityData();
    }, []);

    const fetchSecurityData = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:8080/api/admin/security/dashboard');
            setSecurityData(response.data.data);
            setEvents(response.data.data.recentEvents);
            setSettings(response.data.data.settings);
        } catch (error) {
            console.error('Error fetching security data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSecurityEvents = async () => {
        try {
            const params = new URLSearchParams();
            Object.keys(filters).forEach(key => {
                if (filters[key]) params.append(key, filters[key]);
            });
            
            const response = await axios.get(`http://localhost:8080/api/admin/security/events?${params}`);
            setEvents(response.data.data.events);
        } catch (error) {
            console.error('Error fetching security events:', error);
        }
    };

    const fetchActiveSessions = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/security/sessions');
            setSessions(response.data.data.sessions);
        } catch (error) {
            console.error('Error fetching active sessions:', error);
        }
    };

    const fetchBlockedIPs = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/security/blocked-ips');
            setBlockedIPs(response.data.data.blockedIPs);
        } catch (error) {
            console.error('Error fetching blocked IPs:', error);
        }
    };

    const terminateSession = async (sessionId) => {
        try {
            await axios.delete(`http://localhost:8080/api/admin/security/sessions/${sessionId}`);
            fetchActiveSessions();
            fetchSecurityData();
        } catch (error) {
            console.error('Error terminating session:', error);
        }
    };

    const blockIP = async () => {
        try {
            await axios.post('http://localhost:8080/api/admin/security/block-ip', newBlockIP);
            setNewBlockIP({ ipAddress: '', reason: '', expiresAt: '' });
            fetchBlockedIPs();
            fetchSecurityData();
        } catch (error) {
            console.error('Error blocking IP:', error);
        }
    };

    const unblockIP = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/admin/security/unblock-ip/${id}`);
            fetchBlockedIPs();
            fetchSecurityData();
        } catch (error) {
            console.error('Error unblocking IP:', error);
        }
    };

    const updateSettings = async (updatedSettings) => {
        try {
            await axios.put('http://localhost:8080/api/admin/security/settings', updatedSettings);
            setSettings(updatedSettings);
            fetchSecurityData();
        } catch (error) {
            console.error('Error updating settings:', error);
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'critical': return '#ff4444';
            case 'high': return '#ff8800';
            case 'medium': return '#ffaa00';
            case 'low': return '#00aa44';
            default: return '#666';
        }
    };

    const getEventTypeIcon = (eventType) => {
        switch (eventType) {
            case 'login': return faUserShield;
            case 'logout': return faUserShield;
            case 'failed_login': return faExclamationTriangle;
            case 'password_change': return faLock;
            case 'account_locked': return faBan;
            case 'suspicious_activity': return faWarning;
            case 'data_access': return faEye;
            case 'system_change': return faCog;
            default: return faInfoCircle;
        }
    };

    const renderDashboard = () => (
        <div className="security-dashboard">
            <div className="security-stats-grid">
                <div className="security-stat-card">
                    <div className="stat-icon">
                        <FontAwesomeIcon icon={faShieldAlt} />
                    </div>
                    <div className="stat-content">
                        <h3>{securityData?.stats?.totalEvents || 0}</h3>
                        <p>Total Security Events</p>
                    </div>
                </div>
                <div className="security-stat-card">
                    <div className="stat-icon critical">
                        <FontAwesomeIcon icon={faExclamationTriangle} />
                    </div>
                    <div className="stat-content">
                        <h3>{securityData?.stats?.criticalEvents || 0}</h3>
                        <p>Critical Events</p>
                    </div>
                </div>
                <div className="security-stat-card">
                    <div className="stat-icon warning">
                        <FontAwesomeIcon icon={faUserShield} />
                    </div>
                    <div className="stat-content">
                        <h3>{securityData?.stats?.activeSessions || 0}</h3>
                        <p>Active Sessions</p>
                    </div>
                </div>
                <div className="security-stat-card">
                    <div className="stat-icon danger">
                        <FontAwesomeIcon icon={faBan} />
                    </div>
                    <div className="stat-content">
                        <h3>{securityData?.stats?.blockedIPs || 0}</h3>
                        <p>Blocked IPs</p>
                    </div>
                </div>
            </div>

            <div className="security-charts">
                <div className="chart-card">
                    <h3>Recent Security Events</h3>
                    <div className="events-timeline">
                        {events.slice(0, 5).map((event, index) => (
                            <div key={index} className="timeline-item">
                                <div className="timeline-icon" style={{ color: getSeverityColor(event.severity) }}>
                                    <FontAwesomeIcon icon={getEventTypeIcon(event.eventType)} />
                                </div>
                                <div className="timeline-content">
                                    <p className="event-description">{event.description}</p>
                                    <p className="event-meta">
                                        {event.userEmail} • {new Date(event.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderEvents = () => (
        <div className="security-events">
            <div className="events-header">
                <h3>Security Events</h3>
                <div className="events-filters">
                    <select 
                        value={filters.eventType} 
                        onChange={(e) => setFilters({...filters, eventType: e.target.value})}
                    >
                        <option value="">All Event Types</option>
                        <option value="login">Login</option>
                        <option value="logout">Logout</option>
                        <option value="failed_login">Failed Login</option>
                        <option value="password_change">Password Change</option>
                        <option value="account_locked">Account Locked</option>
                        <option value="suspicious_activity">Suspicious Activity</option>
                        <option value="data_access">Data Access</option>
                        <option value="system_change">System Change</option>
                    </select>
                    <select 
                        value={filters.severity} 
                        onChange={(e) => setFilters({...filters, severity: e.target.value})}
                    >
                        <option value="">All Severities</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                    </select>
                    <button onClick={fetchSecurityEvents} className="filter-btn">
                        <FontAwesomeIcon icon={faFilter} /> Apply Filters
                    </button>
                </div>
            </div>
            <div className="events-table">
                <table>
                    <thead>
                        <tr>
                            <th>Event Type</th>
                            <th>User</th>
                            <th>Description</th>
                            <th>Severity</th>
                            <th>IP Address</th>
                            <th>Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {events.map((event, index) => (
                            <tr key={index}>
                                <td>
                                    <div className="event-type">
                                        <FontAwesomeIcon icon={getEventTypeIcon(event.eventType)} />
                                        {event.eventType.replace('_', ' ').toUpperCase()}
                                    </div>
                                </td>
                                <td>{event.userEmail}</td>
                                <td>{event.description}</td>
                                <td>
                                    <span 
                                        className="severity-badge" 
                                        style={{ backgroundColor: getSeverityColor(event.severity) }}
                                    >
                                        {event.severity.toUpperCase()}
                                    </span>
                                </td>
                                <td>{event.ipAddress}</td>
                                <td>{new Date(event.createdAt).toLocaleString()}</td>
                                <td>
                                    <span className={`status-badge ${event.status}`}>
                                        {event.status.toUpperCase()}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderSessions = () => (
        <div className="security-sessions">
            <div className="sessions-header">
                <h3>Active Sessions</h3>
                <button onClick={fetchActiveSessions} className="refresh-btn">
                    <FontAwesomeIcon icon={faRefresh} /> Refresh
                </button>
            </div>
            <div className="sessions-grid">
                {sessions.map((session, index) => (
                    <div key={index} className="session-card">
                        <div className="session-header">
                            <div className="session-user">
                                <FontAwesomeIcon icon={faUserShield} />
                                <span>{session.userId?.name || 'Unknown User'}</span>
                            </div>
                            <button 
                                onClick={() => terminateSession(session.sessionId)}
                                className="terminate-btn"
                            >
                                <FontAwesomeIcon icon={faTimes} />
                            </button>
                        </div>
                        <div className="session-details">
                            <div className="session-info">
                                <FontAwesomeIcon icon={faGlobe} />
                                <span>{session.ipAddress}</span>
                            </div>
                            <div className="session-info">
                                <FontAwesomeIcon icon={faDesktop} />
                                <span>{session.userAgent}</span>
                            </div>
                            <div className="session-info">
                                <FontAwesomeIcon icon={faClock} />
                                <span>Last Activity: {new Date(session.lastActivity).toLocaleString()}</span>
                            </div>
                            {session.location && (
                                <div className="session-info">
                                    <FontAwesomeIcon icon={faMapMarkerAlt} />
                                    <span>{session.location.city}, {session.location.country}</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderBlockedIPs = () => (
        <div className="security-blocked-ips">
            <div className="blocked-ips-header">
                <h3>Blocked IP Addresses</h3>
                <button onClick={fetchBlockedIPs} className="refresh-btn">
                    <FontAwesomeIcon icon={faRefresh} /> Refresh
                </button>
            </div>
            
            <div className="add-block-ip">
                <h4>Block New IP</h4>
                <div className="block-ip-form">
                    <input
                        type="text"
                        placeholder="IP Address"
                        value={newBlockIP.ipAddress}
                        onChange={(e) => setNewBlockIP({...newBlockIP, ipAddress: e.target.value})}
                    />
                    <input
                        type="text"
                        placeholder="Reason"
                        value={newBlockIP.reason}
                        onChange={(e) => setNewBlockIP({...newBlockIP, reason: e.target.value})}
                    />
                    <input
                        type="datetime-local"
                        value={newBlockIP.expiresAt}
                        onChange={(e) => setNewBlockIP({...newBlockIP, expiresAt: e.target.value})}
                    />
                    <button onClick={blockIP} className="block-btn">
                        <FontAwesomeIcon icon={faBan} /> Block IP
                    </button>
                </div>
            </div>

            <div className="blocked-ips-table">
                <table>
                    <thead>
                        <tr>
                            <th>IP Address</th>
                            <th>Reason</th>
                            <th>Blocked By</th>
                            <th>Date Blocked</th>
                            <th>Expires</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {blockedIPs.map((ip, index) => (
                            <tr key={index}>
                                <td>{ip.ipAddress}</td>
                                <td>{ip.reason}</td>
                                <td>{ip.blockedBy?.name || 'Unknown'}</td>
                                <td>{new Date(ip.createdAt).toLocaleString()}</td>
                                <td>{ip.expiresAt ? new Date(ip.expiresAt).toLocaleString() : 'Never'}</td>
                                <td>
                                    <button 
                                        onClick={() => unblockIP(ip._id)}
                                        className="unblock-btn"
                                    >
                                        <FontAwesomeIcon icon={faCheck} /> Unblock
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderSettings = () => (
        <div className="security-settings">
            <h3>Security Settings</h3>
            {settings && (
                <div className="settings-sections">
                    <div className="settings-section">
                        <h4>Password Policy</h4>
                        <div className="settings-grid">
                            <div className="setting-item">
                                <label>Minimum Length</label>
                                <input
                                    type="number"
                                    value={settings.passwordPolicy.minLength}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        passwordPolicy: {
                                            ...settings.passwordPolicy,
                                            minLength: parseInt(e.target.value)
                                        }
                                    })}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Require Uppercase</label>
                                <input
                                    type="checkbox"
                                    checked={settings.passwordPolicy.requireUppercase}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        passwordPolicy: {
                                            ...settings.passwordPolicy,
                                            requireUppercase: e.target.checked
                                        }
                                    })}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Require Numbers</label>
                                <input
                                    type="checkbox"
                                    checked={settings.passwordPolicy.requireNumbers}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        passwordPolicy: {
                                            ...settings.passwordPolicy,
                                            requireNumbers: e.target.checked
                                        }
                                    })}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Require Special Characters</label>
                                <input
                                    type="checkbox"
                                    checked={settings.passwordPolicy.requireSpecialChars}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        passwordPolicy: {
                                            ...settings.passwordPolicy,
                                            requireSpecialChars: e.target.checked
                                        }
                                    })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="settings-section">
                        <h4>Login Security</h4>
                        <div className="settings-grid">
                            <div className="setting-item">
                                <label>Max Failed Attempts</label>
                                <input
                                    type="number"
                                    value={settings.loginSecurity.maxFailedAttempts}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        loginSecurity: {
                                            ...settings.loginSecurity,
                                            maxFailedAttempts: parseInt(e.target.value)
                                        }
                                    })}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Lockout Duration (minutes)</label>
                                <input
                                    type="number"
                                    value={settings.loginSecurity.lockoutDuration}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        loginSecurity: {
                                            ...settings.loginSecurity,
                                            lockoutDuration: parseInt(e.target.value)
                                        }
                                    })}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Session Timeout (minutes)</label>
                                <input
                                    type="number"
                                    value={settings.loginSecurity.sessionTimeout}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        loginSecurity: {
                                            ...settings.loginSecurity,
                                            sessionTimeout: parseInt(e.target.value)
                                        }
                                    })}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Require Two-Factor Authentication</label>
                                <input
                                    type="checkbox"
                                    checked={settings.loginSecurity.requireTwoFactor}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        loginSecurity: {
                                            ...settings.loginSecurity,
                                            requireTwoFactor: e.target.checked
                                        }
                                    })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="settings-section">
                        <h4>System Security</h4>
                        <div className="settings-grid">
                            <div className="setting-item">
                                <label>Enable Audit Log</label>
                                <input
                                    type="checkbox"
                                    checked={settings.systemSecurity.enableAuditLog}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        systemSecurity: {
                                            ...settings.systemSecurity,
                                            enableAuditLog: e.target.checked
                                        }
                                    })}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Enable Geolocation Tracking</label>
                                <input
                                    type="checkbox"
                                    checked={settings.systemSecurity.enableGeolocationTracking}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        systemSecurity: {
                                            ...settings.systemSecurity,
                                            enableGeolocationTracking: e.target.checked
                                        }
                                    })}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Enable Suspicious Activity Detection</label>
                                <input
                                    type="checkbox"
                                    checked={settings.systemSecurity.enableSuspiciousActivityDetection}
                                    onChange={(e) => updateSettings({
                                        ...settings,
                                        systemSecurity: {
                                            ...settings.systemSecurity,
                                            enableSuspiciousActivityDetection: e.target.checked
                                        }
                                    })}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    if (loading) {
        return (
            <div className="admin-security-container">
                <Admin_nav />
                <div className="security-loading">
                    <FontAwesomeIcon icon={faRefresh} spin />
                    <p>Loading security data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-security-container">
            <Admin_nav />
            
            <div className="admin-security-main-content">
                <div className="security-header">
                    <h1 className="security-page-title">System Security</h1>
                    <div className="security-header-actions">
                        <div className="security-search-box">
                            <FontAwesomeIcon icon={faSearch} />
                            <input type="text" placeholder="Search security events..." />
                        </div>
                        <button onClick={fetchSecurityData} className="refresh-btn">
                            <FontAwesomeIcon icon={faRefresh} />
                        </button>
                        <button className="export-btn">
                            <FontAwesomeIcon icon={faDownload} />
                        </button>
                    </div>
                </div>

                <div className="security-tabs">
                    <button 
                        className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        <FontAwesomeIcon icon={faChartLine} />
                        Dashboard
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'events' ? 'active' : ''}`}
                        onClick={() => setActiveTab('events')}
                    >
                        <FontAwesomeIcon icon={faExclamationTriangle} />
                        Security Events
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'sessions' ? 'active' : ''}`}
                        onClick={() => setActiveTab('sessions')}
                    >
                        <FontAwesomeIcon icon={faUserShield} />
                        Active Sessions
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'blocked' ? 'active' : ''}`}
                        onClick={() => setActiveTab('blocked')}
                    >
                        <FontAwesomeIcon icon={faBan} />
                        Blocked IPs
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
                        onClick={() => setActiveTab('settings')}
                    >
                        <FontAwesomeIcon icon={faCog} />
                        Settings
                    </button>
                </div>

                <div className="security-content">
                    {activeTab === 'dashboard' && renderDashboard()}
                    {activeTab === 'events' && renderEvents()}
                    {activeTab === 'sessions' && renderSessions()}
                    {activeTab === 'blocked' && renderBlockedIPs()}
                    {activeTab === 'settings' && renderSettings()}
                </div>
            </div>
        </div>
    );
};

export default Admin_security;
