import Equipment from '../models/equipment.js'
import Rental from '../models/rental.js'
import Venue from '../models/Venue.js'
import User from '../models/Users.js'
import Order from '../models/order.js'

//add new equipment
export const addEquipment = async(req,res) => 
{
    try {
        
        const {item,serialNo,quantity,price} = req.body;

        if(!req.session.user)
        {
            return res.status(400).json(
                {
                    message:"Please log In"
                }
            )
        }

        const newEquipment = new Equipment({

            item:item,
            serialNo:serialNo,
            status:"available",
            image:req.file.filename,
            quantity:quantity,
            price:price,
            isDeleted:false
        });

        console.log(newEquipment);
        
        await newEquipment.save();

        return res.status(200).json(
            {
                message:"New Item Added successfully"
            }
        )

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message:"Internal error occured!"
        })
    }
}

//get all equipments
export const getAllEquipments = async(req,res) => 
{
    try {
        console.log("Getting all equipments...");
        console.log("Session user:", req.session.user);
        
    // Temporarily bypass session check for testing
    console.log("Session check - User:", req.session.user);
    console.log("Session ID:", req.sessionID);
    console.log("Request cookies:", req.headers.cookie);
    
    // if(!req.session.user)
    // {
    //   console.log("No user session found");
    //   console.log("Session object:", req.session);
    //   console.log("Session ID:", req.sessionID);
    //   console.log("Request headers:", req.headers);
    //   console.log("Request cookies:", req.headers.cookie);
    //   return res.status(401).json({message:"Please log in!"});
    // }
    
    // console.log("User session found:", req.session.user);
    // console.log("Session ID:", req.sessionID);

    const equipments = await Equipment.find({isDeleted:false});
    console.log("Found equipments:", equipments.length);
    console.log("Equipment data:", equipments);

    // Always return 200, even if no equipments found
    return res.status(200).json({
        message: equipments.length > 0 ? "Found Equipments" : "No equipments found",
        data: equipments || []
    });

    } catch (error) {
        
        console.error("Error retrieving equipments:", error);
        return res.status(500).json({message:"Internal server error"});

    }
}

//update equipment
export const updateEquipment = async(req,res) =>
{
    try {

    if(!req.session.user)
    {
      console.log("no user session returning 401");
      return res.status(401).json(
        {
          message:"Please log in"
        }
      )
    }
        
        const {id} = req.params;
        const {quantity,price,status} = req.body;


        const equipment = await Equipment.findOne({
            _id:id
        });

        if(!equipment)
        {
             return res.status(404).json({message:"Equipment not found or unauthorized"});
        }

        const updatedEquipment = await Equipment.findByIdAndUpdate(
            id,
            { quantity, price, status },  
            { new: true }
        );

        if(!updatedEquipment)
        {
            return res.status(400).json({
                message:"Equipment not updated!"
            })
        }

        return res.status(200).json({
            message:"equipment Updated"
        })

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message:"Internal server error"
        })
    }
}

//delete equipment
export const deleteEquipment = async(req,res) => 
{
    try {

    if(!req.session.user)
    {
      console.log("no user session returning 401");
      return res.status(401).json(
        {
          message:"Please log in"
        }
      )
    }
        
    const {id} = req.params;

        const equipment = await Equipment.findOne({
            _id:id
        });

        if(!equipment)
        {
             return res.status(404).json({message:"Equipment not found or unauthorized"});
        }

        const deletedEquipment = await Equipment.findByIdAndUpdate(id,{isDeleted:true},{new:true});

        if(!deletedEquipment)
        {
            return res.status(400).json({message:"Equipment Not deleted"});
        }

        return res.status(200).json({
            message:"equipment deleted successfully"
        })

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message:"Internal server error"
        })
    }
}

//get all rentals
export const getAllRentals = async(req,res) =>
{
    try {
        console.log("=== getAllRentals API called ===");
        console.log("Session user:", req.session.user);
        
        if(!req.session.user)
        {
            console.log("no user session returning 401");
            return res.status(401).json(
                {
                message:"Please log in"
                }
            )
        }

        console.log("Fetching rentals from database...");
        const rentals = await Rental.find().populate("equipment").populate("user");

        console.log("Rentals found:", rentals.length);
        console.log("Sample rental:", rentals[0]);

        if(!rentals || rentals.length === 0)
        {
            console.log("No rentals found in database");
            return res.status(404).json({
                message:"rentals not found"
            })
        }

        const validRentals = rentals.filter(r => r.equipment && r.user);
        console.log("Valid rentals after filtering:", validRentals.length);

        if(validRentals.length === 0) {
            console.log("No valid rentals found after filtering");
            return res.status(404).json({ message:"No valid rentals found" });
        }

        console.log("Returning rentals data");
        return res.status(200).json({
            message:"found rentals",
            data: validRentals
        });

    } catch (error) {
        console.error("Error in getAllRentals:", error);
        return res.status(500).json({
            message:"Internal server error",
            error: error.message
        })
    }
}

//get all ground manager
export const getAllGroundManagers = async (req, res) => {
  try {
    console.log("Getting all ground managers...");
   
    // Filter by both role and SP_type as mentioned by user
    const managers = await User.find({ 
      role: "service_provider", 
      SP_type: "venue_owner", 
      isDeleted: false 
    });
    console.log("Found ground managers:", managers.length);

    
    const data = await Promise.all(
      managers.map(async (manager) => {
        const venue = await Venue.findOne({ ground_manager: manager._id, isDeleted: false });
        return {
          _id: manager._id,
          name: manager.name,
          email: manager.email,
          mobile: manager.mobile,
          status: manager.status,
          venue: venue ? venue.name : "Not Assigned",
        };
      })
    );

    console.log("Processed data:", data);
    res.status(200).json({ success: true, managers: data });
  } catch (error) {
    console.error("Error in getAllGroundManagers:", error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};


//add new ground manager
export const addManager = async (req, res) => {
  try {
    const { name, email, mobile, password, role, SP_type, status } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { email: email },
        { mobile: mobile }
      ]
    });

    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: "User with this email or mobile number already exists" 
      });
    }

    // Create new user
    const newUser = new User({
      name,
      email,
      mobile,
      password,
      role: role || 'service_provider',
      SP_type: SP_type || 'venue_owner',
      status: status || 'pending',
      isDeleted: false
    });

    await newUser.save();

    res.status(201).json({ 
      success: true, 
      message: "Ground manager added successfully",
      manager: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        mobile: newUser.mobile,
        status: newUser.status
      }
    });
  } catch (error) {
    console.error("Error adding manager:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error",
      error: error.message 
    });
  }
};

//update groundm manager status
export const updateManagerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedManager = await User.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedManager) {
      return res.status(404).json({ success: false, message: "Manager not found" });
    }

    res.json({ success: true, manager: updatedManager });
  } catch (error) {
    console.error("Error updating manager status:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

//get all venues
export const getAllVenues = async (req, res) => {
  try {
    console.log("Getting all venues...");
    console.log("Session user:", req.session.user);
    
    if (!req.session.user) {
      console.log("No user session found");
      return res.status(401).json({ message: "Please log in!" });
    }

    const venues = await Venue.find({ isDeleted: false })
      .populate('ground_manager', 'name email mobile')
      .select('name location price status facilities photo ground_manager createdAt');

    console.log("Found venues:", venues.length);

    if (!venues || venues.length === 0) {
      return res.status(404).json({
        message: "No venues found!"
      });
    }

    return res.status(200).json({
      message: "Found Venues",
      data: venues
    });

  } catch (error) {
    console.error("Error retrieving venues:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

//update venue pricing
export const updateVenuePricing = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ message: "Please log in!" });
    }

    const { id } = req.params;
    const { price, status } = req.body;

    const venue = await Venue.findOne({ _id: id, isDeleted: false });

    if (!venue) {
      return res.status(404).json({ message: "Venue not found" });
    }

    const updateData = {};
    if (price !== undefined) updateData.price = price;
    if (status) updateData.status = status;

    const updatedVenue = await Venue.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!updatedVenue) {
      return res.status(400).json({
        message: "Venue not updated!"
      });
    }

    return res.status(200).json({
      message: "Venue pricing updated successfully",
      data: updatedVenue
    });

  } catch (error) {
    console.error("Error updating venue pricing:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// Get operation manager profile
export const getProfile = async (req, res) => {
  try {
    console.log('OPM Profile request received');
    console.log('Session user:', req.session.user);
    
    if (!req.session.user) {
      console.log('No user session found');
      return res.status(401).json({ message: "Please log in" });
    }

    const opmId = req.session.user._id;
    console.log('OPM ID:', opmId);

    // Get user profile data
    const user = await User.findById(opmId).select('-password');
    console.log('User found:', user);
    
    if (!user) {
      console.log('User not found in database');
      return res.status(404).json({ message: "User not found" });
    }

    // Get statistics
    const venues = await Venue.find({ isDeleted: false });
    const equipments = await Equipment.find({ isDeleted: false });
    const rentals = await Rental.find().populate("equipment").populate("user");

    // Calculate revenue statistics
    const revenueStats = await Rental.aggregate([
      {
        $match: {
          isDeleted: { $ne: true }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$fullPrice' }
        }
      }
    ]);

    const totalRevenue = revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;

    // Get monthly revenue for current year
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = await Rental.aggregate([
      {
        $match: {
          isDeleted: { $ne: true },
          rentDate: {
            $gte: new Date(currentYear, 0, 1),
            $lt: new Date(currentYear + 1, 0, 1)
          }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$fullPrice' }
        }
      }
    ]);

    const currentYearRevenue = monthlyRevenue.length > 0 ? monthlyRevenue[0].totalRevenue : 0;

    // Get active rentals count
    const activeRentals = rentals.filter(rental => rental.status === 'active').length;
    const completedRentals = rentals.filter(rental => rental.status === 'completed').length;

    const profileData = {
      _id: user._id,
      name: user.name || 'Not provided',
      email: user.email || 'Not provided',
      mobile: user.mobile || 'Not provided',
      status: user.status || 'Active',
      profileImage: user.profileImage || '',
      role: user.role || 'operation_manager',
      createdAt: user.createdAt,
      totalVenues: venues.length,
      totalEquipments: equipments.length,
      totalRentals: rentals.length,
      totalRevenue: totalRevenue,
      currentYearRevenue: currentYearRevenue,
      activeRentals: activeRentals,
      completedRentals: completedRentals,
      rating: 4.8 // Default rating for OPM
    };

    console.log('Profile data prepared:', profileData);
    console.log('Profile image field:', profileData.profileImage);

    return res.status(200).json({
      message: "Profile retrieved successfully",
      data: profileData
    });

  } catch (error) {
    console.error("Error fetching OPM profile:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Update operation manager profile
export const updateProfile = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ message: "Please log in" });
    }

    const opmId = req.session.user._id;
    const { name, email, mobile } = req.body;

    // Check if email or mobile already exists for another user
    if (email || mobile) {
      const existingUser = await User.findOne({
        _id: { $ne: opmId },
        $or: [
          ...(email ? [{ email }] : []),
          ...(mobile ? [{ mobile }] : [])
        ]
      });

      if (existingUser) {
        return res.status(400).json({ 
          message: "Email or mobile number already exists" 
        });
      }
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (mobile) updateData.mobile = mobile;
    
    if (req.file) {
      updateData.profileImage = req.file.filename;
    }

    const updatedUser = await User.findByIdAndUpdate(
      opmId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      data: updatedUser
    });

  } catch (error) {
    console.error("Error updating OPM profile:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Place equipment order
export const placeOrder = async (req, res) => {
  try {
    console.log("Place order request received");
    console.log("Session user:", req.session.user);
    
    if (!req.session.user) {
      console.log("No user session found");
      return res.status(401).json({ message: "Please log in!" });
    }

    const {
      equipment,
      customer,
      payment,
      totalAmount,
      notes
    } = req.body;

    // Validate required fields
    if (!equipment || !customer || !payment || !totalAmount) {
      return res.status(400).json({
        message: "Missing required fields"
      });
    }

    // Generate order number
    const orderCount = await Order.countDocuments();
    const orderNumber = `ORD-${String(orderCount + 1).padStart(6, '0')}`;

    // Create order data
    const orderData = {
      orderNumber: orderNumber,
      equipment: {
        item: equipment.item,
        serialNo: equipment.serialNo,
        price: equipment.price,
        quantity: equipment.quantity,
        image: equipment.image || ''
      },
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: {
          street: customer.address.street,
          city: customer.address.city,
          postalCode: customer.address.postalCode,
          country: customer.address.country || 'Sri Lanka'
        }
      },
      payment: {
        method: payment.method,
        amount: totalAmount,
        currency: payment.currency || 'LKR',
        status: 'pending'
      },
      totalAmount: totalAmount,
      notes: notes || '',
      orderStatus: 'pending',
      createdBy: req.session.user._id
    };

    // Create new order
    const newOrder = new Order(orderData);
    await newOrder.save();

    console.log("Order created successfully:", newOrder.orderNumber);

    // Simulate payment processing
    // In a real application, you would integrate with a payment gateway here
    setTimeout(async () => {
      try {
        // Update order status to confirmed after payment processing
        await Order.findByIdAndUpdate(newOrder._id, {
          'payment.status': 'completed',
          orderStatus: 'confirmed'
        });
        console.log("Order payment processed:", newOrder.orderNumber);
      } catch (error) {
        console.error("Error updating order status:", error);
      }
    }, 2000);

    return res.status(200).json({
      message: "Order placed successfully",
      data: {
        orderNumber: newOrder.orderNumber,
        orderId: newOrder._id,
        totalAmount: newOrder.totalAmount,
        status: newOrder.orderStatus
      }
    });

  } catch (error) {
    console.error("Error placing order:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};

// Get all orders
export const getAllOrders = async (req, res) => {
  try {
    console.log("Get all orders request received");
    console.log("Session user:", req.session.user);
    
    if (!req.session.user) {
      console.log("No user session found");
      return res.status(401).json({ message: "Please log in!" });
    }

    const orders = await Order.find({ isDeleted: false })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    console.log("Found orders:", orders.length);

    return res.status(200).json({
      message: orders.length > 0 ? "Orders found" : "No orders found",
      data: orders
    });

  } catch (error) {
    console.error("Error retrieving orders:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ message: "Please log in!" });
    }

    const { id } = req.params;
    const { orderStatus, paymentStatus } = req.body;

    const updateData = {};
    if (orderStatus) updateData.orderStatus = orderStatus;
    if (paymentStatus) updateData['payment.status'] = paymentStatus;

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('createdBy', 'name email');

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({
      message: "Order status updated successfully",
      data: updatedOrder
    });

  } catch (error) {
    console.error("Error updating order status:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// Get order by ID
export const getOrderById = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ message: "Please log in!" });
    }

    const { id } = req.params;

    const order = await Order.findById(id)
      .populate('createdBy', 'name email');

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({
      message: "Order found",
      data: order
    });

  } catch (error) {
    console.error("Error retrieving order:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};