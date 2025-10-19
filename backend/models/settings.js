import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  commissionRate: {
    type: Number,
    required: true,
    default: 10,
    min: 0,
    max: 100
  },
  platformFee: {
    type: Number,
    required: true,
    default: 5,
    min: 0,
    max: 100
  },
  currency: {
    type: String,
    required: true,
    default: 'LKR'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user'
  }
}, {
  timestamps: true
});

// Ensure only one settings document exists
settingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = new this({});
    await settings.save();
  }
  return settings;
};

export default mongoose.model('settings', settingsSchema);
