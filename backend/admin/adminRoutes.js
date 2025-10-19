import express from 'express'
import {allUsers, deleteUser, getAllBookings, insertUsers, updateUser, venueBookings, getSettings, updateSettings, getAdminDashboardStats} from './adminControl.js'
import { getAllRentals } from '../operation_manager/operation_manager_controll.js'
import { logout } from '../controllers/logout.js';
import securityRoutes from './securityRoutes.js';
import { 
  processAdminPayment, 
  getAllAdminPayments, 
  getAdminPaymentById, 
  getAdminPaymentStats, 
  updatePaymentStatus, 
  getAvailableServices 
} from './adminPaymentController.js';

const adminRouter = express.Router();

adminRouter.post('/admin-add-users', insertUsers);
adminRouter.get('/all-users', allUsers);
adminRouter.put('/update-user/:id', updateUser);
adminRouter.delete('/delete-user/:id', deleteUser);
adminRouter.post('/logout',logout);
adminRouter.get('/admin-get-bookings',getAllBookings);
adminRouter.get('/get-venue-bookings',venueBookings);
adminRouter.get('/get-rentals',getAllRentals);
adminRouter.get('/get-settings',getSettings);
adminRouter.put('/update-settings',updateSettings);
adminRouter.get('/dashboard-stats',getAdminDashboardStats);

// Admin Payment routes
adminRouter.post('/admin-payment/process', processAdminPayment);
adminRouter.get('/admin-payment/all', getAllAdminPayments);
adminRouter.get('/admin-payment/:id', getAdminPaymentById);
adminRouter.get('/admin-payment/stats', getAdminPaymentStats);
adminRouter.put('/admin-payment/:id/status', updatePaymentStatus);
adminRouter.get('/admin-payment/services', getAvailableServices);

// Security routes
adminRouter.use('/security', securityRoutes);

export default adminRouter;