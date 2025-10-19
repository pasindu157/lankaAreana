import AdminPayment from '../models/adminPayment.js';

// Process admin payment
export const processAdminPayment = async (req, res) => {
  try {
    console.log('Processing admin payment...');
    console.log('Session user:', req.session.user);
    console.log('Session ID:', req.sessionID);
    console.log('Full session:', req.session);
    
    // For now, allow payments without session validation
    // TODO: Re-enable session validation once admin login is confirmed
    /*
    if (!req.session.user) {
      return res.status(401).json({
        message: "Please log in!"
      });
    }
    */

    const { service, amount, paymentMethod, notes } = req.body;

    // Validate required fields
    if (!service || !amount || !paymentMethod) {
      return res.status(400).json({
        message: "Missing required fields"
      });
    }

    // Generate unique payment ID
    const paymentCount = await AdminPayment.countDocuments();
    const paymentId = `ADM-${String(paymentCount + 1).padStart(6, '0')}`;

    // Create payment data
    const paymentData = {
      paymentId: paymentId,
      service: {
        name: service.name,
        description: service.description,
        category: service.category
      },
      amount: amount,
      currency: 'LKR',
      paymentMethod: paymentMethod,
      paymentStatus: 'pending',
      processedBy: req.session.user?._id || 'admin-system', // Use session user or fallback
      notes: notes || ''
    };

    // Create new payment record
    const newPayment = new AdminPayment(paymentData);
    await newPayment.save();

    console.log('Admin payment created:', newPayment.paymentId);

    // Simulate payment processing
    setTimeout(async () => {
      try {
        // Update payment status to completed
        await AdminPayment.findByIdAndUpdate(newPayment._id, {
          paymentStatus: 'completed',
          transactionId: `TXN_${Date.now()}`,
          paymentDate: new Date()
        });
        console.log('Admin payment processed:', newPayment.paymentId);
      } catch (error) {
        console.error('Error updating payment status:', error);
      }
    }, 2000);

    return res.status(200).json({
      message: "Payment initiated successfully",
      data: {
        paymentId: newPayment.paymentId,
        amount: newPayment.amount,
        status: newPayment.paymentStatus,
        service: newPayment.service.name
      }
    });

  } catch (error) {
    console.error('Error processing admin payment:', error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};

// Get all admin payments
export const getAllAdminPayments = async (req, res) => {
  try {
    // Temporarily disabled session validation
    /*
    if (!req.session.user) {
      return res.status(401).json({
        message: "Please log in!"
      });
    }
    */

    const payments = await AdminPayment.find()
      .sort({ paymentDate: -1 });

    if (!payments || payments.length === 0) {
      return res.status(404).json({
        message: "No payments found"
      });
    }

    return res.status(200).json({
      message: "Payments found",
      data: payments
    });

  } catch (error) {
    console.error('Error fetching admin payments:', error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};

// Get payment by ID
export const getAdminPaymentById = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        message: "Please log in!"
      });
    }

    const { id } = req.params;
    const payment = await AdminPayment.findById(id);

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found"
      });
    }

    return res.status(200).json({
      message: "Payment found",
      data: payment
    });

  } catch (error) {
    console.error('Error fetching payment:', error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};

// Get payment statistics
export const getAdminPaymentStats = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        message: "Please log in!"
      });
    }

    const stats = await AdminPayment.aggregate([
      {
        $group: {
          _id: '$paymentStatus',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    const totalPayments = await AdminPayment.countDocuments();
    const totalAmount = await AdminPayment.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    const monthlyStats = await AdminPayment.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$paymentDate' },
            month: { $month: '$paymentDate' }
          },
          count: { $sum: 1 },
          amount: { $sum: '$amount' }
        }
      },
      {
        $sort: { '_id.year': -1, '_id.month': -1 }
      },
      {
        $limit: 12
      }
    ]);

    return res.status(200).json({
      message: "Statistics found",
      data: {
        totalPayments,
        totalAmount: totalAmount[0]?.total || 0,
        statusBreakdown: stats,
        monthlyStats
      }
    });

  } catch (error) {
    console.error('Error fetching payment stats:', error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};

// Update payment status
export const updatePaymentStatus = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        message: "Please log in!"
      });
    }

    const { id } = req.params;
    const { paymentStatus, notes } = req.body;

    const updateData = {};
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (notes) updateData.notes = notes;

    const updatedPayment = await AdminPayment.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!updatedPayment) {
      return res.status(404).json({
        message: "Payment not found"
      });
    }

    return res.status(200).json({
      message: "Payment status updated successfully",
      data: updatedPayment
    });

  } catch (error) {
    console.error('Error updating payment status:', error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};

// Get available services
export const getAvailableServices = async (req, res) => {
  try {
    const services = [
      {
        id: 1,
        name: "Monthly Server Fee",
        description: "Cloud hosting and server maintenance",
        price: 2000,
        category: "Infrastructure",
        features: ["24/7 Server Monitoring", "99.9% Uptime Guarantee", "Automatic Backups"]
      },
      {
        id: 2,
        name: "Extra Storage Fee",
        description: "Additional cloud storage capacity",
        price: 1000,
        category: "Storage",
        features: ["500GB Additional Storage", "Fast Access", "Secure Data"]
      },
      {
        id: 3,
        name: "Database Backup Fee",
        description: "Automated database backup service",
        price: 1500,
        category: "Security",
        features: ["Daily Backups", "Point-in-time Recovery", "Encrypted Storage"]
      }
    ];

    return res.status(200).json({
      message: "Services found",
      data: services
    });

  } catch (error) {
    console.error('Error fetching services:', error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};
