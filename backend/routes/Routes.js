import express from "express";
import { login } from "../controllers/loginControl.js";
import { otpVerify, register } from "../controllers/registerControl.js";
import User from "../models/Users.js";
import { getAllBookings, getSettings, updateSettings } from "../admin/adminControl.js";
import { getAllRentals } from "../operation_manager/operation_manager_controll.js";

const router = express.Router();

router.post('/log', login);
router.post('/reg', register);
router.post('/otp', otpVerify);
router.get('/get-bookings', getAllBookings);
router.get('/get-rentals', getAllRentals);
router.get('/get-settings', getSettings);
router.put('/update-settings', updateSettings);

// Get user profile
router.get('/api/user/profile', async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated"
      });
    }

    const user = await User.findById(req.session.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      user: user
    });

  } catch (error) {
    console.error("Error in get user profile:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

export default router;