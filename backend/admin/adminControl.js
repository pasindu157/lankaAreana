import express, { text } from 'express'
import User from '../models/Users.js'
import nodemailer from 'nodemailer'
import Booking from '../models/bookings.js'
import Venue from '../models/Venue.js'
import Rental from '../models/rental.js'
import Settings from '../models/settings.js'

const from_email = 'pasinduh84@gmail.com';
const App_pass = 'oylo ganv vrhp yimo';

const transporter = nodemailer.createTransport({
    service:'gmail',
    auth:
    {
        user:from_email,
        pass:App_pass
    }
});

export const insertUsers = async (req, res) => {

    
    const { name, email, mobile, password, role, SP_type, status } = req.body;

    try {

        const isUser = await User.findOne(
            {
                $or:
                    [
                        {
                            email: email,
                            mobile: mobile
                        }
                    ]
            }
        );

        if (isUser) {
            return res.status(400).json(
                {
                    msg: "Account already exists!"
                }
            )
        }

        const newUser = new User(
            {
                name,
                email,
                mobile,
                password,
                role,
                SP_type,
                status,
                isDeleted: false
            }
        );

        await newUser.save();

        const mailOptions = {
            from: from_email,
            to: email,
            subject: "Account Registered",
            text:`Your Account has been created!
            Your password is ${password}
            Please update Your password!`
        }

        transporter.sendMail(mailOptions,(error, info)=>{
            if(error)
            {
                console.error('Error sending email: ', error);
                return res.status(500).json({
                    message: 'Failed to send Email'
                });
            }

            return res.status(200).json({
                message: 'Email sent successfully!'
            });
        })

        return res.status(200).json(
            {
                msg: "Account created Successfully!"
            }
        )

    } catch (error) {
        return res.status(500).json(
            {
                msg:"Something went Wrong!"
            }
        )
    }
}

//all users
export const allUsers = async(req,res) =>
{
    try {
        
        const users = await User.find({isDeleted:false});

        if(!users)
        {
            return res.status(404).json({
                message:"Users Not Found"
            })
        }

        return res.status(200).json(
            {
                data:users
            }
        )

    } catch (error) {
        return res.status(500).json({
            msg:"Something went Wrong!"
        })
    }
}

//update user
export const updateUser = async(req,res) => 
{
    try {
        
        const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, {new:true});

        if(!updatedUser)
        {
            return res.status(400).json({ msg:"User not updated" });
        }

        return res.status(200).json({ success: true, data: updatedUser });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

//delete user
export const deleteUser = async(req,res) => 
{
    try {
        const deletedUser = await User.findByIdAndUpdate(req.params.id,{isDeleted:true},{new:true});
        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ message: "User deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error", error });
    }
}

//get all bookings
export const getAllBookings = async (req, res) => {
  try {
    console.log("=== getAllBookings API called ===");
    console.log("Session user:", req.session.user);
    
    if (!req.session.user) {
      console.log("No user session found");
      return res.status(400).json({
        message: "User not found"
      });
    }

    console.log("Fetching bookings from database...");
    const bookings = await Booking.find()
      .populate("from")
      .populate({
        path: "venue",
        populate: { path: "ground_manager", select: "name" }
      });

    console.log("Bookings found:", bookings.length);
    console.log("Sample booking:", bookings[0]);

    if (!bookings || bookings.length === 0) {
      console.log("No bookings found in database");
      return res.status(404).json({
        message: "Bookings not found"
      });
    }

    // Collect all manager names
    const managerNames = bookings.map(b => b.venue?.ground_manager?.name || "Unknown");

    console.log("Returning bookings data");
    return res.status(200).json({
      message: "Bookings found",
      data: bookings,
      managerNames
    });

  } catch (error) {
    console.error("Error in getAllBookings:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//fetch all the ground bookings
export const venueBookings = async(req,res) =>
{

   try {
    const venues = await Venue.find({ isDeleted: false })
      .populate('ground_manager', 'name email') 
      .select('name location status') 
      .lean();

    // Get booking counts for each venue
    const venuesWithBookings = await Promise.all(
      venues.map(async (venue) => {
        
        const bookingsCount = await Booking.countDocuments({
          venue: venue._id,
          
        });

        return {
          _id: venue._id,
          name: venue.name,
          location: `${venue.location.city}, ${venue.location.address}`,
          status: venue.status,
          bookings: `${bookingsCount}`
        };
      })
    );

    if(!venuesWithBookings)
    {
        return res.status(404).json({message:"Bookings not found!"});
    }

    return res.status(200).json(
        {
            message:"Found",
            data:venuesWithBookings
        });

  } catch (error) {
    console.error('Error fetching venues:', error);
    res.status(500).json({ error: 'Failed to fetch venues' });
  }

}

// Get all rentals for admin
export const getAllRentals = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    const rentals = await Rental.find()
      .populate("user", "name email")
      .populate("equipment", "item price");

    if (!rentals || rentals.length === 0) {
      return res.status(404).json({
        message: "Rentals not found"
      });
    }

    return res.status(200).json({
      message: "Rentals found",
      data: rentals
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error });
  }
};

// Get settings
export const getSettings = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    const settings = await Settings.getSettings();
    
    return res.status(200).json({
      message: "Settings found",
      data: settings
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error });
  }
};

// Update settings
export const updateSettings = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    const { commissionRate, platformFee, currency } = req.body;
    
    const settings = await Settings.getSettings();
    
    settings.commissionRate = commissionRate || settings.commissionRate;
    settings.platformFee = platformFee || settings.platformFee;
    settings.currency = currency || settings.currency;
    settings.lastUpdated = new Date();
    settings.updatedBy = req.session.user._id;
    
    await settings.save();
    
    return res.status(200).json({
      message: "Settings updated successfully",
      data: settings
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error });
  }
};

// Get admin dashboard statistics
export const getAdminDashboardStats = async (req, res) => {
  try {
    console.log("=== getAdminDashboardStats API called ===");
    
    // Get current date and calculate date ranges
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Get user statistics
    const totalUsers = await User.countDocuments({ isDeleted: false });
    const newUsersToday = await User.countDocuments({ 
      isDeleted: false, 
      createdAt: { $gte: startOfToday } 
    });
    const newUsersThisWeek = await User.countDocuments({ 
      isDeleted: false, 
      createdAt: { $gte: startOfWeek } 
    });
    const newUsersThisMonth = await User.countDocuments({ 
      isDeleted: false, 
      createdAt: { $gte: startOfMonth } 
    });

    // Get booking statistics
    const totalBookings = await Booking.countDocuments();
    const bookingsToday = await Booking.countDocuments({ 
      createdAt: { $gte: startOfToday } 
    });
    const bookingsThisWeek = await Booking.countDocuments({ 
      createdAt: { $gte: startOfWeek } 
    });
    const bookingsThisMonth = await Booking.countDocuments({ 
      createdAt: { $gte: startOfMonth } 
    });

    // Get revenue statistics
    const revenueStats = await Booking.aggregate([
      {
        $match: {
          isPaid: { $in: ['Paid', 'paid'] }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$price' },
          todayRevenue: {
            $sum: {
              $cond: [
                { $gte: ['$createdAt', startOfToday] },
                '$price',
                0
              ]
            }
          },
          weekRevenue: {
            $sum: {
              $cond: [
                { $gte: ['$createdAt', startOfWeek] },
                '$price',
                0
              ]
            }
          },
          monthRevenue: {
            $sum: {
              $cond: [
                { $gte: ['$createdAt', startOfMonth] },
                '$price',
                0
              ]
            }
          }
        }
      }
    ]);

    const revenue = revenueStats[0] || {
      totalRevenue: 0,
      todayRevenue: 0,
      weekRevenue: 0,
      monthRevenue: 0
    };

    // Get venue statistics
    const totalVenues = await Venue.countDocuments({ isDeleted: false });
    const activeVenues = await Venue.countDocuments({ 
      isDeleted: false, 
      status: 'active' 
    });

    // Get rental statistics
    const totalRentals = await Rental.countDocuments();
    const activeRentals = await Rental.countDocuments({ 
      status: 'active' 
    });

    // Get recent transactions (bookings)
    const recentTransactions = await Booking.find()
      .populate('from', 'name email')
      .populate({
        path: 'venue',
        select: 'name'
      })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('_id from venue price isPaid createdAt');

    // Get monthly revenue data for charts
    const monthlyRevenue = await Booking.aggregate([
      {
        $match: {
          isPaid: { $in: ['Paid', 'paid'] },
          createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 11, 1) }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$price' },
          bookings: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Get user growth data
    const userGrowth = await User.aggregate([
      {
        $match: {
          isDeleted: false,
          createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 11, 1) }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          users: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Get booking status breakdown
    const bookingStatusBreakdown = await Booking.aggregate([
      {
        $group: {
          _id: '$isPaid',
          count: { $sum: 1 },
          totalAmount: { $sum: '$price' }
        }
      }
    ]);

    // Get top venues by bookings
    const topVenues = await Booking.aggregate([
      {
        $group: {
          _id: '$venue',
          bookings: { $sum: 1 },
          revenue: { $sum: '$price' }
        }
      },
      {
        $lookup: {
          from: 'venues',
          localField: '_id',
          foreignField: '_id',
          as: 'venueInfo'
        }
      },
      {
        $unwind: '$venueInfo'
      },
      {
        $project: {
          venueName: '$venueInfo.name',
          bookings: 1,
          revenue: 1
        }
      },
      {
        $sort: { bookings: -1 }
      },
      {
        $limit: 5
      }
    ]);

    // Calculate growth percentages
    const userGrowthPercentage = newUsersThisMonth > 0 ? 
      ((newUsersThisMonth - newUsersThisMonth) / Math.max(newUsersThisMonth, 1)) * 100 : 0;
    
    const revenueGrowthPercentage = revenue.monthRevenue > 0 ? 
      ((revenue.monthRevenue - revenue.monthRevenue) / Math.max(revenue.monthRevenue, 1)) * 100 : 0;

    const dashboardData = {
      overview: {
        totalUsers,
        totalBookings,
        totalRevenue: revenue.totalRevenue,
        totalVenues,
        activeVenues,
        totalRentals,
        activeRentals
      },
      today: {
        newUsers: newUsersToday,
        bookings: bookingsToday,
        revenue: revenue.todayRevenue
      },
      thisWeek: {
        newUsers: newUsersThisWeek,
        bookings: bookingsThisWeek,
        revenue: revenue.weekRevenue
      },
      thisMonth: {
        newUsers: newUsersThisMonth,
        bookings: bookingsThisMonth,
        revenue: revenue.monthRevenue
      },
      growth: {
        users: userGrowthPercentage,
        revenue: revenueGrowthPercentage
      },
      recentTransactions: recentTransactions.map(transaction => ({
        id: transaction._id,
        user: transaction.from?.name || 'Unknown User',
        venue: transaction.venue?.name || 'Unknown Venue',
        amount: transaction.price,
        status: transaction.isPaid,
        date: transaction.createdAt
      })),
      charts: {
        monthlyRevenue,
        userGrowth,
        bookingStatusBreakdown
      },
      topVenues
    };

    console.log("Dashboard data prepared:", {
      totalUsers,
      totalBookings,
      totalRevenue: revenue.totalRevenue
    });

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics retrieved successfully",
      data: dashboardData
    });

  } catch (error) {
    console.error("Error in getAdminDashboardStats:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
};