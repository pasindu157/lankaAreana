import mongoose from 'mongoose'

const securityEventSchema = new mongoose.Schema({
    eventType: {
        type: String,
        required: true,
        enum: ['login', 'logout', 'failed_login', 'password_change', 'account_locked', 'suspicious_activity', 'data_access', 'system_change']
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    userEmail: {
        type: String,
        required: true
    },
    ipAddress: {
        type: String,
        required: true
    },
    userAgent: {
        type: String,
        required: true
    },
    location: {
        country: String,
        city: String,
        coordinates: {
            lat: Number,
            lng: Number
        }
    },
    severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        default: 'low'
    },
    description: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'resolved', 'investigating'],
        default: 'active'
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
}, {
    timestamps: true
});

const userSessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    sessionId: {
        type: String,
        required: true,
        unique: true
    },
    ipAddress: {
        type: String,
        required: true
    },
    userAgent: {
        type: String,
        required: true
    },
    location: {
        country: String,
        city: String,
        coordinates: {
            lat: Number,
            lng: Number
        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastActivity: {
        type: Date,
        default: Date.now
    },
    expiresAt: {
        type: Date,
        required: true
    }
}, {
    timestamps: true
});

const securitySettingsSchema = new mongoose.Schema({
    passwordPolicy: {
        minLength: {
            type: Number,
            default: 8
        },
        requireUppercase: {
            type: Boolean,
            default: true
        },
        requireLowercase: {
            type: Boolean,
            default: true
        },
        requireNumbers: {
            type: Boolean,
            default: true
        },
        requireSpecialChars: {
            type: Boolean,
            default: true
        },
        maxAge: {
            type: Number,
            default: 90 // days
        }
    },
    loginSecurity: {
        maxFailedAttempts: {
            type: Number,
            default: 5
        },
        lockoutDuration: {
            type: Number,
            default: 30 // minutes
        },
        requireTwoFactor: {
            type: Boolean,
            default: false
        },
        sessionTimeout: {
            type: Number,
            default: 480 // minutes
        }
    },
    systemSecurity: {
        enableAuditLog: {
            type: Boolean,
            default: true
        },
        enableIPWhitelist: {
            type: Boolean,
            default: false
        },
        allowedIPs: [String],
        enableGeolocationTracking: {
            type: Boolean,
            default: true
        },
        enableSuspiciousActivityDetection: {
            type: Boolean,
            default: true
        }
    },
    notifications: {
        emailAlerts: {
            type: Boolean,
            default: true
        },
        criticalEventsOnly: {
            type: Boolean,
            default: false
        },
        alertEmail: {
            type: String,
            default: 'admin@lankaarena.com'
        }
    }
}, {
    timestamps: true
});

const blockedIPSchema = new mongoose.Schema({
    ipAddress: {
        type: String,
        required: true,
        unique: true
    },
    reason: {
        type: String,
        required: true
    },
    blockedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    expiresAt: {
        type: Date
    }
}, {
    timestamps: true
});

export const SecurityEvent = mongoose.model('SecurityEvent', securityEventSchema);
export const UserSession = mongoose.model('UserSession', userSessionSchema);
export const SecuritySettings = mongoose.model('SecuritySettings', securitySettingsSchema);
export const BlockedIP = mongoose.model('BlockedIP', blockedIPSchema);
