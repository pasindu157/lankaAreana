import { SecurityEvent, UserSession, SecuritySettings, BlockedIP } from '../models/security.js';
import User from '../models/Users.js';

// Get security dashboard data
export const getSecurityDashboard = async (req, res) => {
    try {
        const today = new Date();
        const last7Days = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const last30Days = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

        // Get security events statistics
        const totalEvents = await SecurityEvent.countDocuments();
        const recentEvents = await SecurityEvent.countDocuments({
            createdAt: { $gte: last7Days }
        });
        const criticalEvents = await SecurityEvent.countDocuments({
            severity: 'critical',
            status: 'active'
        });
        const failedLogins = await SecurityEvent.countDocuments({
            eventType: 'failed_login',
            createdAt: { $gte: last7Days }
        });

        // Get active sessions
        const activeSessions = await UserSession.countDocuments({ isActive: true });
        const suspiciousSessions = await UserSession.countDocuments({
            isActive: true,
            $or: [
                { location: { $exists: false } },
                { lastActivity: { $lt: new Date(Date.now() - 30 * 60 * 1000) } }
            ]
        });

        // Get recent security events
        const recentSecurityEvents = await SecurityEvent.find()
            .populate('userId', 'name email')
            .sort({ createdAt: -1 })
            .limit(10);

        // Get blocked IPs
        const blockedIPs = await BlockedIP.countDocuments({ isActive: true });

        // Get security settings
        let securitySettings = await SecuritySettings.findOne();
        if (!securitySettings) {
            securitySettings = new SecuritySettings();
            await securitySettings.save();
        }

        res.json({
            success: true,
            data: {
                stats: {
                    totalEvents,
                    recentEvents,
                    criticalEvents,
                    failedLogins,
                    activeSessions,
                    suspiciousSessions,
                    blockedIPs
                },
                recentEvents: recentSecurityEvents,
                settings: securitySettings
            }
        });
    } catch (error) {
        console.error('Error fetching security dashboard:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Get security events with filters
export const getSecurityEvents = async (req, res) => {
    try {
        const { page = 1, limit = 20, eventType, severity, status, startDate, endDate } = req.query;
        
        const filter = {};
        if (eventType) filter.eventType = eventType;
        if (severity) filter.severity = severity;
        if (status) filter.status = status;
        if (startDate && endDate) {
            filter.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const events = await SecurityEvent.find(filter)
            .populate('userId', 'name email role')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await SecurityEvent.countDocuments(filter);

        res.json({
            success: true,
            data: {
                events,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Error fetching security events:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Get active sessions
export const getActiveSessions = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const sessions = await UserSession.find({ isActive: true })
            .populate('userId', 'name email role')
            .sort({ lastActivity: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await UserSession.countDocuments({ isActive: true });

        res.json({
            success: true,
            data: {
                sessions,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Error fetching active sessions:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Terminate session
export const terminateSession = async (req, res) => {
    try {
        const { sessionId } = req.params;

        const session = await UserSession.findOneAndUpdate(
            { sessionId, isActive: true },
            { isActive: false },
            { new: true }
        );

        if (!session) {
            return res.status(404).json({ success: false, message: 'Session not found' });
        }

        // Log the event
        await SecurityEvent.create({
            eventType: 'system_change',
            userId: req.user?.id || 'system',
            userEmail: req.user?.email || 'system@lankaarena.com',
            ipAddress: req.ip || '127.0.0.1',
            userAgent: req.get('User-Agent') || 'Unknown',
            description: `Session terminated for user ${session.userId}`,
            severity: 'medium'
        });

        res.json({ success: true, message: 'Session terminated successfully' });
    } catch (error) {
        console.error('Error terminating session:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Get blocked IPs
export const getBlockedIPs = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const blockedIPs = await BlockedIP.find({ isActive: true })
            .populate('blockedBy', 'name email')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await BlockedIP.countDocuments({ isActive: true });

        res.json({
            success: true,
            data: {
                blockedIPs,
                pagination: {
                    current: page,
                    pages: Math.ceil(total / limit),
                    total
                }
            }
        });
    } catch (error) {
        console.error('Error fetching blocked IPs:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Block IP
export const blockIP = async (req, res) => {
    try {
        const { ipAddress, reason, expiresAt } = req.body;

        const existingBlock = await BlockedIP.findOne({ ipAddress, isActive: true });
        if (existingBlock) {
            return res.status(400).json({ success: false, message: 'IP is already blocked' });
        }

        const blockedIP = new BlockedIP({
            ipAddress,
            reason,
            blockedBy: req.user?.id || 'system',
            expiresAt: expiresAt ? new Date(expiresAt) : null
        });

        await blockedIP.save();

        // Log the event
        await SecurityEvent.create({
            eventType: 'system_change',
            userId: req.user?.id || 'system',
            userEmail: req.user?.email || 'system@lankaarena.com',
            ipAddress: req.ip || '127.0.0.1',
            userAgent: req.get('User-Agent') || 'Unknown',
            description: `IP address ${ipAddress} blocked: ${reason}`,
            severity: 'high'
        });

        res.json({ success: true, message: 'IP blocked successfully' });
    } catch (error) {
        console.error('Error blocking IP:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Unblock IP
export const unblockIP = async (req, res) => {
    try {
        const { id } = req.params;

        const blockedIP = await BlockedIP.findByIdAndUpdate(
            id,
            { isActive: false },
            { new: true }
        );

        if (!blockedIP) {
            return res.status(404).json({ success: false, message: 'Blocked IP not found' });
        }

        // Log the event
        await SecurityEvent.create({
            eventType: 'system_change',
            userId: req.user?.id || 'system',
            userEmail: req.user?.email || 'system@lankaarena.com',
            ipAddress: req.ip || '127.0.0.1',
            userAgent: req.get('User-Agent') || 'Unknown',
            description: `IP address ${blockedIP.ipAddress} unblocked`,
            severity: 'medium'
        });

        res.json({ success: true, message: 'IP unblocked successfully' });
    } catch (error) {
        console.error('Error unblocking IP:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Update security settings
export const updateSecuritySettings = async (req, res) => {
    try {
        const settings = await SecuritySettings.findOneAndUpdate(
            {},
            req.body,
            { upsert: true, new: true }
        );

        // Log the event
        await SecurityEvent.create({
            eventType: 'system_change',
            userId: req.user?.id || 'system',
            userEmail: req.user?.email || 'system@lankaarena.com',
            ipAddress: req.ip || '127.0.0.1',
            userAgent: req.get('User-Agent') || 'Unknown',
            description: 'Security settings updated',
            severity: 'high'
        });

        res.json({ success: true, data: settings, message: 'Security settings updated successfully' });
    } catch (error) {
        console.error('Error updating security settings:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Get security analytics
export const getSecurityAnalytics = async (req, res) => {
    try {
        const { period = '7d' } = req.query;
        
        let startDate;
        switch (period) {
            case '24h':
                startDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
                break;
            case '7d':
                startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                break;
            case '30d':
                startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
                break;
            default:
                startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        }

        // Get events by type
        const eventsByType = await SecurityEvent.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            { $group: { _id: '$eventType', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Get events by severity
        const eventsBySeverity = await SecurityEvent.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            { $group: { _id: '$severity', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Get daily events
        const dailyEvents = await SecurityEvent.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
        ]);

        res.json({
            success: true,
            data: {
                eventsByType,
                eventsBySeverity,
                dailyEvents
            }
        });
    } catch (error) {
        console.error('Error fetching security analytics:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};
