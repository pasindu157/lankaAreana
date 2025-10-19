import mongoose from 'mongoose';

const adminPaymentSchema = new mongoose.Schema({
  paymentId: {
    type: String,
    required: true,
    unique: true
  },
  
  service: {
    name: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true,
      enum: ['Infrastructure', 'Storage', 'Security', 'Feature', 'Maintenance']
    }
  },
  
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  
  currency: {
    type: String,
    default: 'LKR'
  },
  
  paymentMethod: {
    type: String,
    required: true,
    enum: ['credit_card', 'debit_card', 'bank_transfer']
  },
  
  paymentStatus: {
    type: String,
    required: true,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  
  transactionId: {
    type: String,
    default: ''
  },
  
  paymentDate: {
    type: Date,
    default: Date.now
  },
  
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  notes: {
    type: String,
    default: ''
  },
  
  isRecurring: {
    type: Boolean,
    default: false
  },
  
  recurringInterval: {
    type: String,
    enum: ['monthly', 'quarterly', 'yearly'],
    default: null
  },
  
  nextPaymentDate: {
    type: Date,
    default: null
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Update the updatedAt field before saving
adminPaymentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for better query performance
adminPaymentSchema.index({ paymentId: 1 });
adminPaymentSchema.index({ processedBy: 1 });
adminPaymentSchema.index({ paymentStatus: 1 });
adminPaymentSchema.index({ paymentDate: -1 });

// Virtual for formatted amount
adminPaymentSchema.virtual('formattedAmount').get(function() {
  return `${this.currency} ${this.amount.toLocaleString()}`;
});

// Method to check if payment is overdue
adminPaymentSchema.methods.isOverdue = function() {
  if (this.isRecurring && this.nextPaymentDate) {
    return new Date() > this.nextPaymentDate;
  }
  return false;
};

// Method to get payment summary
adminPaymentSchema.methods.getSummary = function() {
  return {
    paymentId: this.paymentId,
    service: this.service.name,
    amount: this.formattedAmount,
    status: this.paymentStatus,
    date: this.paymentDate,
    method: this.paymentMethod
  };
};

export default mongoose.model('AdminPayment', adminPaymentSchema);
