import express from 'express';
import {
    getSecurityDashboard,
    getSecurityEvents,
    getActiveSessions,
    terminateSession,
    getBlockedIPs,
    blockIP,
    unblockIP,
    updateSecuritySettings,
    getSecurityAnalytics
} from './securityController.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// For now, we'll skip authentication to test the functionality
// TODO: Uncomment these lines when authentication is properly set up
// router.use(authenticateToken);
// router.use(requireAdmin);

// Security dashboard
router.get('/dashboard', getSecurityDashboard);

// Security events
router.get('/events', getSecurityEvents);

// Active sessions
router.get('/sessions', getActiveSessions);
router.delete('/sessions/:sessionId', terminateSession);

// Blocked IPs
router.get('/blocked-ips', getBlockedIPs);
router.post('/block-ip', blockIP);
router.delete('/unblock-ip/:id', unblockIP);

// Security settings
router.get('/settings', async (req, res) => {
    try {
        const { SecuritySettings } = await import('../models/security.js');
        let settings = await SecuritySettings.findOne();
        if (!settings) {
            settings = new SecuritySettings();
            await settings.save();
        }
        res.json({ success: true, data: settings });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});
router.put('/settings', updateSecuritySettings);

// Security analytics
router.get('/analytics', getSecurityAnalytics);

export default router;
