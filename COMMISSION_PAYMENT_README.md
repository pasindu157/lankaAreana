# Commission Payment Feature

## Overview
This feature allows ground managers to pay their commission fees for venue revenue through a professional payment gateway. The commission rate is configurable through the settings model and is calculated as a percentage of total revenue.

## Features
- **Professional Payment Gateway**: Modern, elegant UI with light color theme
- **Multiple Payment Methods**: Credit card, debit card, and bank transfer options
- **Commission Calculation**: Automatic calculation based on total revenue and commission rate
- **Payment History**: Track all commission payments with status updates
- **Real-time Processing**: Simulated payment processing with success/failure handling
- **Responsive Design**: Works on desktop and mobile devices

## Backend Components

### 1. Commission Model (`backend/models/commission.js`)
- Stores commission payment records
- Includes payment method, transaction details, and status tracking
- Provides utility methods for commission calculation and summary

### 2. Commission Controller (`backend/ground_manager/commissionController.js`)
- `getCommissionDetails`: Retrieves commission calculation details
- `processCommissionPayment`: Processes commission payments
- `getCommissionHistory`: Fetches payment history
- `getCommissionSummary`: Provides payment statistics

### 3. Routes (`backend/ground_manager/groundManager_routes.js`)
- `GET /api/ground-manager/commission/details` - Get commission details
- `POST /api/ground-manager/commission/pay` - Process payment
- `GET /api/ground-manager/commission/history` - Get payment history
- `GET /api/ground-manager/commission/summary` - Get payment summary

## Frontend Components

### 1. Commission Payment Page (`frontend/src/pages/ground_manager/CommissionPayment.jsx`)
- Professional payment interface
- Commission summary display
- Payment method selection
- Card details form
- Bank transfer information
- Success/error handling

### 2. Updated Payments Page (`frontend/src/pages/ground_manager/GM_payments.jsx`)
- Added "Pay Commission" button
- Navigation to commission payment page

### 3. Styling (`frontend/src/pages/ground_manager/styles/CommissionPayment.css`)
- Modern, elegant design
- Light color theme
- Responsive layout
- Professional animations and transitions

## Database Schema

### Commission Collection
```javascript
{
  groundManagerId: ObjectId, // Reference to user
  venueId: ObjectId,         // Reference to venue
  totalRevenue: Number,      // Total revenue amount
  commissionRate: Number,    // Commission rate percentage
  commissionAmount: Number,  // Calculated commission amount
  paymentMethod: String,     // 'credit_card', 'debit_card', 'bank_transfer'
  transactionId: String,     // Unique transaction identifier
  status: String,            // 'pending', 'completed', 'failed', 'refunded'
  paymentDate: Date,         // Payment initiation date
  processedDate: Date,       // Payment completion date
  cardDetails: Object,       // Card information (if applicable)
  bankTransferDetails: Object, // Bank transfer info (if applicable)
  notes: String,             // Additional notes
  timestamps: true           // Created/updated timestamps
}
```

## Usage

### 1. Access Commission Payment
1. Navigate to Ground Manager Payments page
2. Click "Pay Commission" button
3. Review commission summary
4. Select payment method
5. Enter payment details
6. Process payment

### 2. Commission Calculation
- Commission amount = (Total Revenue × Commission Rate) / 100
- Commission rate is retrieved from settings model
- Total revenue is calculated from all venues owned by the ground manager

### 3. Payment Processing
- Simulated payment processing (2-second delay)
- 90% success rate for testing
- Real-time status updates
- Transaction ID generation

## Configuration

### Settings Model
The commission rate is stored in the settings model:
```javascript
{
  commissionRate: Number, // Default: 10, Range: 0-100
  currency: String,       // Default: 'LKR'
  // ... other settings
}
```

## Testing

### Test File (`test_commission.js`)
Run the test file to verify commission functionality:
```bash
node test_commission.js
```

### Manual Testing
1. Start the backend server
2. Start the frontend development server
3. Login as a ground manager
4. Navigate to payments page
5. Click "Pay Commission" button
6. Test different payment methods
7. Verify payment processing

## Security Considerations

### Production Implementation
- Encrypt card details before storing
- Use real payment gateway integration
- Implement proper authentication and authorization
- Add rate limiting for payment endpoints
- Validate all input data
- Log all payment activities

### Current Implementation
- Simulated payment processing
- Basic input validation
- Session-based authentication
- Error handling and logging

## API Endpoints

### Get Commission Details
```http
GET /api/ground-manager/commission/details
Authorization: Required (Ground Manager)
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalRevenue": 100000,
    "commissionRate": 10,
    "commissionAmount": 10000,
    "venueDetails": [
      {
        "venueId": "venue_id",
        "venueName": "Venue Name",
        "revenue": 50000
      }
    ],
    "currency": "LKR"
  }
}
```

### Process Commission Payment
```http
POST /api/ground-manager/commission/pay
Authorization: Required (Ground Manager)
Content-Type: application/json

{
  "paymentMethod": "credit_card",
  "cardDetails": {
    "number": "1234 5678 9012 3456",
    "expiry": "12/25",
    "cvv": "123",
    "name": "Cardholder Name"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Commission payment initiated successfully",
  "data": {
    "transactionId": "COMM_1234567890_abc123",
    "commissionAmount": 10000,
    "status": "pending"
  }
}
```

## Error Handling

### Common Errors
- **401 Unauthorized**: User not authenticated
- **404 Not Found**: No venues found for ground manager
- **400 Bad Request**: Invalid payment data
- **500 Internal Server Error**: Server-side processing error

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## Future Enhancements

1. **Real Payment Gateway Integration**
   - Stripe, PayPal, or local payment providers
   - Webhook handling for payment status updates
   - Refund processing

2. **Advanced Features**
   - Payment scheduling
   - Partial payments
   - Payment reminders
   - Commission reports

3. **UI/UX Improvements**
   - Payment progress indicators
   - Better error messages
   - Payment confirmation emails
   - Mobile app integration

## Dependencies

### Backend
- mongoose (for database operations)
- express (for API routes)
- axios (for HTTP requests)

### Frontend
- react (for UI components)
- react-router-dom (for navigation)
- @fortawesome/react-fontawesome (for icons)
- axios (for API calls)

## Installation

1. **Backend Setup**
   ```bash
   cd backend
   npm install
   # Add commission routes to main app
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   # Add route to App.js
   ```

3. **Database Setup**
   - Ensure MongoDB is running
   - Commission collection will be created automatically

## Support

For issues or questions regarding the commission payment feature:
1. Check the console for error messages
2. Verify database connectivity
3. Ensure proper authentication
4. Review API endpoint responses
