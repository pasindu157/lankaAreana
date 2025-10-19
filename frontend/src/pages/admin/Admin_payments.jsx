import React, { useState, useEffect } from 'react';
import Admin_nav from './Admin_nav';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faServer, 
  faDatabase, 
  faHdd, 
  faCreditCard, 
  faCheckCircle,
  faArrowLeft,
  faSpinner,
  faLock,
  faShieldAlt,
  faExclamationTriangle,
  faEye,
  faEyeSlash
} from '@fortawesome/free-solid-svg-icons';
import './styles/admin_payments.css';

export default function AdminPayments() {
  const [selectedService, setSelectedService] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Payment form states
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [showCVV, setShowCVV] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Load payment history from database on component mount
  useEffect(() => {
    loadPaymentHistory();
  }, []);

  const loadPaymentHistory = async () => {
    try {
      console.log('Loading payment history from database...');
      const response = await fetch('http://localhost:8080/api/admin/admin-payment/all', {
        method: 'GET',
        credentials: 'include'
      });

      console.log('Payment history response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Loaded payment history from database:', result);
        console.log('Result data:', result.data);
        console.log('Data length:', result.data ? result.data.length : 'undefined');
        
        if (result.data && result.data.length > 0) {
          console.log('Processing payments...');
          const formattedPayments = result.data.map(payment => {
            console.log('Processing payment:', payment);
            return {
              id: payment.paymentId,
              service: payment.service.name,
              amount: payment.amount,
              date: new Date(payment.paymentDate).toLocaleDateString(),
              status: payment.paymentStatus,
              method: payment.paymentMethod
            };
          });
          
          console.log('Formatted payments for display:', formattedPayments);
          setPaymentHistory(formattedPayments);
        } else {
          console.log('No payments found in database or data is empty');
          setPaymentHistory([]);
        }
      } else {
        console.error('Failed to load payment history:', response.status);
        const errorText = await response.text();
        console.error('Error response:', errorText);
      }
    } catch (error) {
      console.error('Error loading payment history:', error);
    }
  };

  const services = [
    {
      id: 1,
      name: "Monthly Server Fee",
      description: "Cloud hosting and server maintenance",
      price: 2000,
      icon: faServer,
      category: "Infrastructure",
      features: ["24/7 Server Monitoring", "99.9% Uptime Guarantee", "Automatic Backups"]
    },
    {
      id: 2,
      name: "Extra Storage Fee",
      description: "Additional cloud storage capacity",
      price: 1000,
      icon: faHdd,
      category: "Storage",
      features: ["500GB Additional Storage", "Fast Access", "Secure Data"]
    },
    {
      id: 3,
      name: "Database Backup Fee",
      description: "Automated database backup service",
      price: 1500,
      icon: faDatabase,
      category: "Security",
      features: ["Daily Backups", "Point-in-time Recovery", "Encrypted Storage"]
    }
  ];

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setShowPayment(true);
  };

  // Card input formatting
  const handleCardInputChange = (field, value) => {
    let formattedValue = value;
    
    if (field === 'number') {
      // Format card number with spaces
      const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
      const matches = v.match(/\d{4,16}/g);
      const match = matches && matches[0] || '';
      const parts = [];
      for (let i = 0, len = match.length; i < len; i += 4) {
        parts.push(match.substring(i, i + 4));
      }
      if (parts.length) {
        formattedValue = parts.join(' ');
      } else {
        formattedValue = v;
      }
    } else if (field === 'expiry') {
      // Format expiry date
      const v = value.replace(/\D/g, '');
      if (v.length >= 2) {
        formattedValue = v.substring(0, 2) + '/' + v.substring(2, 4);
      } else {
        formattedValue = v;
      }
    } else if (field === 'cvv') {
      // Only allow numbers for CVV
      formattedValue = value.replace(/\D/g, '');
    }
    
    setCardData(prev => ({
      ...prev,
      [field]: formattedValue
    }));
    
    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Validate card data
  const validateCardData = () => {
    const errors = {};
    
    if (!cardData.number || cardData.number.replace(/\s/g, '').length !== 16) {
      errors.number = 'Please enter a valid 16-digit card number';
    }
    
    if (!cardData.expiry || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardData.expiry)) {
      errors.expiry = 'Please enter expiry date in MM/YY format';
    }
    
    if (!cardData.cvv || !/^\d{3,4}$/.test(cardData.cvv)) {
      errors.cvv = 'Please enter a valid CVV';
    }
    
    if (!cardData.name.trim()) {
      errors.name = 'Please enter cardholder name';
    }
    
    return errors;
  };

  // Process payment
  const handlePayment = async () => {
    if (paymentMethod === 'credit_card' || paymentMethod === 'debit_card') {
      const errors = validateCardData();
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }
    }

    setIsProcessing(true);
    
    try {
      // Prepare payment data for API
      const paymentData = {
        service: {
          name: selectedService.name,
          description: selectedService.description,
          category: selectedService.category
        },
        amount: selectedService.price,
        paymentMethod: paymentMethod,
        notes: `Admin payment for ${selectedService.name}`
      };

      console.log('Sending payment to API:', paymentData);

      // Call backend API to process payment
      const response = await fetch('http://localhost:8080/api/admin/admin-payment/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for session
        body: JSON.stringify(paymentData)
      });

      const result = await response.json();
      console.log('API Response Status:', response.status);
      console.log('API Response:', result);

      if (response.ok && result.message === "Payment initiated successfully") {
        // Payment successful - add to local history
        const newPayment = {
          id: result.data.paymentId,
          service: selectedService.name,
          amount: selectedService.price,
          date: new Date().toLocaleDateString(),
          status: 'completed',
          method: paymentMethod
        };
        
        // Reload payment history from database
        await loadPaymentHistory();
        
        setShowPayment(false);
        setSelectedService(null);
        setIsProcessing(false);
        
        // Reset form
        setCardData({ number: '', expiry: '', cvv: '', name: '' });
        setFormErrors({});
        
        // Show success message
        alert(`Payment successful!\nPayment ID: ${result.data.paymentId}\nAmount: LKR ${selectedService.price.toLocaleString()}`);
      } else {
        setIsProcessing(false);
        console.error('Payment failed:', result);
        alert(`Payment failed: ${result.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Payment error:', error);
      console.error('Error details:', error.message);
      setIsProcessing(false);
      alert(`Payment processing error: ${error.message}. Please check your connection and try again.`);
    }
  };

  const handlePaymentSuccess = (paymentData) => {
    // This function is no longer needed but kept for compatibility
  };

  const handlePaymentError = (error) => {
    // This function is no longer needed but kept for compatibility
  };

  const handleBackToServices = () => {
    setShowPayment(false);
    setSelectedService(null);
  };

  if (showPayment && selectedService) {
    return (
      <div className="admin-payments-container">
        <Admin_nav />
        <div className="payment-flow-container" style={{backgroundColor: 'white', minHeight: '100vh', padding: '2rem'}}>
          <div className="payment-header">
            <button 
              className="back-button"
              onClick={handleBackToServices}
            >
              <FontAwesomeIcon icon={faArrowLeft} />
              Back to Services
            </button>
            <h2>Complete Payment</h2>
          </div>
          
          
          <div className="service-summary">
            <div className="service-info">
              <div className="service-icon">
                <FontAwesomeIcon icon={selectedService.icon} />
              </div>
              <div className="service-details">
                <h3>{selectedService.name}</h3>
                <p>{selectedService.description}</p>
                <span className="service-category">{selectedService.category}</span>
              </div>
            </div>
            <div className="service-price">
              <span className="price-amount">LKR {selectedService.price.toLocaleString()}</span>
              <span className="price-period">One-time payment</span>
            </div>
          </div>

          {/* Built-in Payment Gateway */}
          <div className="payment-gateway">
            <div className="payment-header">
              <h3>Payment Details</h3>
              <div className="payment-amount">
                <span>Total Amount:</span>
                <span className="amount">LKR {selectedService.price.toLocaleString()}</span>
              </div>
            </div>

            <div className="payment-methods">
              <h4>Payment Method</h4>
              <div className="method-options">
                <label className={`method-option ${paymentMethod === 'credit_card' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="credit_card"
                    checked={paymentMethod === 'credit_card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <FontAwesomeIcon icon={faCreditCard} />
                  <span>Credit Card</span>
                </label>
                
                <label className={`method-option ${paymentMethod === 'debit_card' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="debit_card"
                    checked={paymentMethod === 'debit_card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <FontAwesomeIcon icon={faCreditCard} />
                  <span>Debit Card</span>
                </label>
                
                <label className={`method-option ${paymentMethod === 'bank_transfer' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank_transfer"
                    checked={paymentMethod === 'bank_transfer'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <FontAwesomeIcon icon={faShieldAlt} />
                  <span>Bank Transfer</span>
                </label>
              </div>
            </div>

            {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
              <div className="card-details">
                <h4>Card Information</h4>
                <div className="card-form">
                  <div className="form-group">
                    <label>Card Number</label>
                    <input
                      type="text"
                      value={cardData.number}
                      onChange={(e) => handleCardInputChange('number', e.target.value)}
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      disabled={isProcessing}
                      className={formErrors.number ? 'error' : ''}
                    />
                    {formErrors.number && <span className="error-message">{formErrors.number}</span>}
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input
                        type="text"
                        value={cardData.expiry}
                        onChange={(e) => handleCardInputChange('expiry', e.target.value)}
                        placeholder="MM/YY"
                        maxLength="5"
                        disabled={isProcessing}
                        className={formErrors.expiry ? 'error' : ''}
                      />
                      {formErrors.expiry && <span className="error-message">{formErrors.expiry}</span>}
                    </div>
                    
                    <div className="form-group">
                      <label>CVV</label>
                      <div className="cvv-input-container">
                        <input
                          type={showCVV ? "text" : "password"}
                          value={cardData.cvv}
                          onChange={(e) => handleCardInputChange('cvv', e.target.value)}
                          placeholder="123"
                          maxLength="4"
                          disabled={isProcessing}
                          className={formErrors.cvv ? 'error' : ''}
                        />
                        <button
                          type="button"
                          className="cvv-toggle"
                          onClick={() => setShowCVV(!showCVV)}
                          disabled={isProcessing}
                        >
                          <FontAwesomeIcon icon={showCVV ? faEyeSlash : faEye} />
                        </button>
                      </div>
                      {formErrors.cvv && <span className="error-message">{formErrors.cvv}</span>}
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Cardholder Name</label>
                    <input
                      type="text"
                      value={cardData.name}
                      onChange={(e) => handleCardInputChange('name', e.target.value)}
                      placeholder="Name as it appears on card"
                      disabled={isProcessing}
                      className={formErrors.name ? 'error' : ''}
                    />
                    {formErrors.name && <span className="error-message">{formErrors.name}</span>}
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'bank_transfer' && (
              <div className="bank-transfer-info">
                <h4>Bank Transfer Details</h4>
                <div className="bank-details">
                  <div className="bank-item">
                    <span>Bank Name:</span>
                    <span>Commercial Bank of Ceylon</span>
                  </div>
                  <div className="bank-item">
                    <span>Account Number:</span>
                    <span>1234567890</span>
                  </div>
                  <div className="bank-item">
                    <span>Account Name:</span>
                    <span>LankaArena Sports Management</span>
                  </div>
                  <div className="bank-item">
                    <span>Reference:</span>
                    <span>ADM-{Date.now()}</span>
                  </div>
                </div>
                <p className="bank-note">
                  Please include the reference number when making the transfer. 
                  Your payment will be confirmed once received.
                </p>
              </div>
            )}

            <div className="payment-security">
              <FontAwesomeIcon icon={faLock} />
              <span>Your payment information is secure and encrypted</span>
            </div>

            <div className="payment-actions">
              <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="pay-button"
              >
                {isProcessing ? (
                  <>
                    <FontAwesomeIcon icon={faSpinner} className="spinner" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    Pay LKR {selectedService.price.toLocaleString()}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-payments-container">
      <Admin_nav />
      
      <div className="admin-payments-content">
        <div className="payments-header">
          <h1>Admin Payments</h1>
          <p>Manage platform services and subscriptions</p>
          <button 
            className="refresh-button"
            onClick={loadPaymentHistory}
            style={{
              background: '#667eea',
              color: 'white',
              border: 'none',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              cursor: 'pointer',
              marginTop: '1rem'
            }}
          >
            <FontAwesomeIcon icon={faSpinner} style={{marginRight: '0.5rem'}} />
            Refresh Payment History
          </button>
        </div>

        <div className="services-grid">
          {services.map((service) => (
            <div key={service.id} className="service-card">
              <div className="service-card-header">
                <div className="service-icon">
                  <FontAwesomeIcon icon={service.icon} />
                </div>
                <div className="service-price">
                  <span className="price">LKR {service.price.toLocaleString()}</span>
                  <span className="period">One-time</span>
                </div>
              </div>
              
              <div className="service-content">
                <h3>{service.name}</h3>
                <p className="service-description">{service.description}</p>
                <span className="service-category">{service.category}</span>
                
                <div className="service-features">
                  <h4>Features:</h4>
                  <ul>
                    {service.features.map((feature, index) => (
                      <li key={index}>
                        <FontAwesomeIcon icon={faCheckCircle} className="feature-icon" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <button 
                className="pay-button"
                onClick={() => handleServiceSelect(service)}
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: '2px solid #667eea',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  width: '100%',
                  padding: '1rem 1.5rem',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  minHeight: '50px',
                  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
                }}
              >
                <FontAwesomeIcon icon={faCreditCard} />
                Pay Now
              </button>
            </div>
          ))}
        </div>

        <div className="payment-history">
          <h2>Payment History</h2>
          <div className="history-table">
            <table>
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Service</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paymentHistory.length > 0 ? (
                  paymentHistory.map((payment) => (
                    <tr key={payment.id}>
                      <td>{payment.id}</td>
                      <td>{payment.service}</td>
                      <td>LKR {payment.amount.toLocaleString()}</td>
                      <td>{payment.date}</td>
                      <td className="payment-method">{payment.method}</td>
                      <td>
                        <span className={`status-badge status-${payment.status}`}>
                          {payment.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{textAlign: 'center', padding: '2rem', color: '#666'}}>
                      <FontAwesomeIcon icon={faDatabase} style={{fontSize: '2rem', marginBottom: '1rem', display: 'block'}} />
                      <p>No payments found in database</p>
                      <small>Make a payment to see it here</small>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
