import Commission from '../models/commission.js';
import Settings from '../models/settings.js';
import User from '../models/Users.js';
import Venue from '../models/Venue.js';
import Booking from '../models/bookings.js';
import mongoose from 'mongoose';

// Get commission details for payment
export const getCommissionDetails = async (req, res) => {
  try {
    console.log('Commission details request received');
    console.log('Session:', req.session);
    console.log('Session user:', req.session?.user);
    
    // Check if user is authenticated via session
    if (!req.session.user) {
      console.log('No user session found');
      return res.status(401).json({
        success: false,
        message: 'Please log in to view commission details'
      });
    }

    const groundManagerId = req.session.user._id;
    console.log('Ground manager ID:', groundManagerId);
    
    // Get settings for commission rate
    const settings = await Settings.getSettings();
    console.log('Settings retrieved:', settings);
    
    // Get ground manager's venues
    const venues = await Venue.find({ 
      ground_manager: groundManagerId,
      isDeleted: false 
    });
    console.log('Venues found:', venues.length);
    
    if (venues.length === 0) {
      console.log('No venues found for ground manager');
      return res.status(404).json({
        success: false,
        message: 'No venues found for this ground manager'
      });
    }
    
    // Calculate total revenue from all venues
    let totalRevenue = 0;
    const venueDetails = [];
    
    for (const venue of venues) {
      // Get total revenue for this venue (you may need to adjust this based on your booking model)
      const venueRevenue = await calculateVenueRevenue(venue._id);
      totalRevenue += venueRevenue;
      
      venueDetails.push({
        venueId: venue._id,
        venueName: venue.name,
        revenue: venueRevenue
      });
    }
    
    // Calculate commission amount
    const commissionAmount = Commission.calculateCommission(totalRevenue, settings.commissionRate);
    
    res.json({
      success: true,
      data: {
        totalRevenue,
        commissionRate: settings.commissionRate,
        commissionAmount,
        venueDetails,
        currency: settings.currency
      }
    });
  } catch (error) {
    console.error('Error getting commission details:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get commission details',
      error: error.message
    });
  }
};

// Process commission payment
export const processCommissionPayment = async (req, res) => {
  try {
    // Check if user is authenticated via session
    if (!req.session.user) {
      return res.status(401).json({
        success: false,
        message: 'Please log in to process commission payment'
      });
    }

    const groundManagerId = req.session.user._id;
    const { paymentMethod, cardDetails, bankTransferDetails, notes } = req.body;
    
    // Get commission details
    const settings = await Settings.getSettings();
    const venues = await Venue.find({ 
      ground_manager: groundManagerId,
      isDeleted: false 
    });
    
    if (venues.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No venues found for this ground manager'
      });
    }
    
    // Calculate total revenue
    let totalRevenue = 0;
    for (const venue of venues) {
      const venueRevenue = await calculateVenueRevenue(venue._id);
      totalRevenue += venueRevenue;
    }
    
    // Calculate commission amount
    const commissionAmount = Commission.calculateCommission(totalRevenue, settings.commissionRate);
    
    if (commissionAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No commission amount to pay'
      });
    }
    
    // Generate transaction ID
    const transactionId = `COMM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Create commission record
    const commission = new Commission({
      groundManagerId,
      venueId: venues[0]._id, // Use first venue as primary
      totalRevenue,
      commissionRate: settings.commissionRate,
      commissionAmount,
      paymentMethod,
      transactionId,
      status: 'pending',
      notes,
      cardDetails: cardDetails ? {
        lastFourDigits: cardDetails.number ? cardDetails.number.slice(-4) : null,
        cardType: cardDetails.cardType || 'Unknown',
        expiryMonth: cardDetails.expiry ? cardDetails.expiry.split('/')[0] : null,
        expiryYear: cardDetails.expiry ? cardDetails.expiry.split('/')[1] : null
      } : undefined,
      bankTransferDetails: bankTransferDetails || undefined
    });
    
    await commission.save();
    
    // Simulate payment processing (in production, integrate with actual payment gateway)
    setTimeout(async () => {
      try {
        // Simulate 90% success rate
        const isSuccess = Math.random() > 0.1;
        
        if (isSuccess) {
          commission.status = 'completed';
          commission.processedDate = new Date();
        } else {
          commission.status = 'failed';
        }
        
        await commission.save();
      } catch (error) {
        console.error('Error updating commission status:', error);
      }
    }, 2000);
    
    res.json({
      success: true,
      message: 'Commission payment initiated successfully',
      data: {
        transactionId: commission.transactionId,
        commissionAmount,
        status: commission.status
      }
    });
  } catch (error) {
    console.error('Error processing commission payment:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process commission payment',
      error: error.message
    });
  }
};

// Get commission history
export const getCommissionHistory = async (req, res) => {
  try {
    // Check if user is authenticated via session
    if (!req.session.user) {
      return res.status(401).json({
        success: false,
        message: 'Please log in to view commission history'
      });
    }

    const groundManagerId = req.session.user._id;
    const { page = 1, limit = 10, status } = req.query;
    
    const query = { groundManagerId };
    if (status) {
      query.status = status;
    }
    
    const commissions = await Commission.find(query)
      .populate('venueId', 'name location')
      .sort({ paymentDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Commission.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        commissions,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
        }
      }
    });
  } catch (error) {
    console.error('Error getting commission history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get commission history',
      error: error.message
    });
  }
};

// Get commission summary
export const getCommissionSummary = async (req, res) => {
  try {
    // Check if user is authenticated via session
    if (!req.session.user) {
      return res.status(401).json({
        success: false,
        message: 'Please log in to view commission summary'
      });
    }

    const groundManagerId = req.session.user._id;
    
    const summary = await Commission.getCommissionSummary(groundManagerId);
    
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Error getting commission summary:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get commission summary',
      error: error.message
    });
  }
};

// Helper function to calculate venue revenue
async function calculateVenueRevenue(venueId) {
  try {
    // Calculate total revenue from paid bookings for this venue
    const revenueStats = await Booking.aggregate([
      {
        $match: {
          venue: new mongoose.Types.ObjectId(venueId),
          isPaid: { $in: ['Paid', 'paid'] }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$price' }
        }
      }
    ]);

    return revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;
  } catch (error) {
    console.error('Error calculating venue revenue:', error);
    return 0;
  }
}
