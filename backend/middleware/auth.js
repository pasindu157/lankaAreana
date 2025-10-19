import User from '../models/Users.js';

export const authenticateToken = async (req, res, next) => {
    try {
        // Check if user is authenticated via session
        if (req.session && req.session.userId) {
            const user = await User.findById(req.session.userId);
            if (user) {
                req.user = user;
                return next();
            }
        }

        // Fallback: Check for JWT token in Authorization header
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            try {
                const jwt = await import('jsonwebtoken');
                const decoded = jwt.verify(token, process.env.JWT_SECRET || 'lankaarena-default-secret-key-2024');
                const user = await User.findById(decoded.userId);
                
                if (user) {
                    req.user = user;
                    return next();
                }
            } catch (jwtError) {
                console.log('JWT verification failed:', jwtError.message);
            }
        }

        return res.status(401).json({ success: false, message: 'Authentication required' });
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(500).json({ success: false, message: 'Authentication error' });
    }
};

export const requireAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
};
