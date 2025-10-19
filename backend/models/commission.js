import mongoose from 'mongoose';

const commissionSchema = new mongoose.Schema({
  groundManagerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  venueId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'venue',
    required: true
  },
  totalRevenue: {
    type: Number,
    required: true,
    min: 0
  },
  commissionRate: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  commissionAmount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'bank_transfer'],
    required: true
  },
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentDate: {
    type: Date,
    default: Date.now
  },
  processedDate: {
    type: Date
  },
  refundDate: {
    type: Date
  },
  notes: {
    type: String,
    maxlength: 500
  },
  // Store card details for reference (encrypted in production)
  cardDetails: {
    lastFourDigits: String,
    cardType: String,
    expiryMonth: String,
    expiryYear: String
  },
  // Bank transfer details
  bankTransferDetails: {
    bankName: String,
    accountNumber: String,
    reference: String
  }
}, {
  timestamps: true
});

// Index for efficient queries
commissionSchema.index({ groundManagerId: 1, status: 1 });
commissionSchema.index({ venueId: 1 });
commissionSchema.index({ paymentDate: -1 });

// Virtual for formatted commission amount
commissionSchema.virtual('formattedCommissionAmount').get(function() {
  return `LKR ${this.commissionAmount.toLocaleString()}`;
});

// Virtual for formatted total revenue
commissionSchema.virtual('formattedTotalRevenue').get(function() {
  return `LKR ${this.totalRevenue.toLocaleString()}`;
});

// Method to calculate commission
commissionSchema.statics.calculateCommission = function(totalRevenue, commissionRate) {
  return (totalRevenue * commissionRate) / 100;
};

// Method to get commission summary for a ground manager
commissionSchema.statics.getCommissionSummary = async function(groundManagerId) {
  const summary = await this.aggregate([
    { $match: { groundManagerId: new mongoose.Types.ObjectId(groundManagerId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$commissionAmount' }
      }
    }
  ]);
  
  return summary.reduce((acc, item) => {
    acc[item._id] = {
      count: item.count,
      totalAmount: item.totalAmount
    };
    return acc;
  }, {});
};

export default mongoose.model('commission', commissionSchema);
