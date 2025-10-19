import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCreditCard, 
  faLock, 
  faShieldAlt, 
  faCheckCircle,
  faSpinner,
  faArrowLeft,
  faCalculator,
  faBuilding,
  faDollarSign,
  faPercentage,
  faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import Ground_manager_sideBar from './Ground_manager_sideBar';
import axios from 'axios';
import './styles/CommissionPayment.css';

export default function CommissionPayment() {
  const [commissionData, setCommissionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState(null);

  useEffect(() => {
    fetchCommissionDetails();
  }, []);

  const fetchCommissionDetails = async () => {
    try {
      setLoading(true);
      console.log('Fetching commission details...');
      const response = await axios.get('http://localhost:8080/api/ground-manager/commission/details', {
        withCredentials: true
      });
      console.log('Commission details response:', response.data);
      setCommissionData(response.data.data);
    } catch (err) {
      console.error('Error fetching commission details:', err);
      console.error('Error response:', err.response?.data);
      setError(err.response?.data?.message || 'Failed to load commission details');
    } finally {
      setLoading(false);
    }
  };

  const handleCardInputChange = (field, value) => {
    let formattedValue = value;
    
    if (field === 'number') {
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
      const v = value.replace(/\D/g, '');
      if (v.length >= 2) {
        formattedValue = v.substring(0, 2) + '/' + v.substring(2, 4);
      } else {
        formattedValue = v;
      }
    } else if (field === 'cvv') {
      formattedValue = value.replace(/\D/g, '');
    }
    
    setCardData(prev => ({
      ...prev,
      [field]: formattedValue
    }));
  };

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

  const handlePayment = async () => {
    if (paymentMethod === 'credit_card' || paymentMethod === 'debit_card') {
      const errors = validateCardData();
      if (Object.keys(errors).length > 0) {
        setError('Please fill in all card details correctly');
        return;
      }
    }

    setProcessing(true);
    setError(null);
    
    try {
      const paymentData = {
        paymentMethod,
        cardDetails: (paymentMethod === 'credit_card' || paymentMethod === 'debit_card') ? cardData : null,
        bankTransferDetails: paymentMethod === 'bank_transfer' ? {
          bankName: 'Commercial Bank of Ceylon',
          accountNumber: '1234567890',
          reference: `COMM_${Date.now()}`
        } : null
      };

      const response = await axios.post('http://localhost:8080/api/ground-manager/commission/pay', paymentData, {
        withCredentials: true
      });

      if (response.data.success) {
        setPaymentSuccess(true);
        setTransactionId(response.data.data.transactionId);
      } else {
        setError(response.data.message || 'Payment failed');
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError(err.response?.data?.message || 'Payment processing failed');
    } finally {
      setProcessing(false);
    }
  };

  const formatCurrency = (amount) => {
    return `LKR ${amount.toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="commission-page">
        <Ground_manager_sideBar />
        <div className="commission-main-content">
          <div className="loading-container">
            <FontAwesomeIcon icon={faSpinner} className="spinner" />
            <p>Loading commission details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !commissionData) {
    return (
      <div className="commission-page">
        <Ground_manager_sideBar />
        <div className="commission-main-content">
          <div className="error-container">
            <p className="error-message">{error}</p>
            <button 
              className="retry-btn"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (paymentSuccess) {
    return (
      <div className="commission-page">
        <Ground_manager_sideBar />
        <div className="commission-main-content">
          <div className="success-container">
            <div className="success-icon">
              <FontAwesomeIcon icon={faCheckCircle} />
            </div>
            <h2>Payment Successful!</h2>
            <p>Your commission payment has been processed successfully.</p>
            <div className="transaction-details">
              <p><strong>Transaction ID:</strong> {transactionId}</p>
              <p><strong>Amount:</strong> {formatCurrency(commissionData.commissionAmount)}</p>
              <p><strong>Status:</strong> <span className="status-completed">Completed</span></p>
            </div>
            <div className="success-actions">
              <button 
                className="primary-btn"
                onClick={() => window.location.href = '/ground-manager/payments'}
              >
                Back to Payments
              </button>
              <button 
                className="secondary-btn"
                onClick={() => window.location.reload()}
              >
                Make Another Payment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="commission-page">
      <Ground_manager_sideBar />
      
      <div className="commission-main-content">
        <div className="commission-header">
          <button 
            className="back-btn"
            onClick={() => window.history.back()}
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            Back
          </button>
          <div>
            <h1>Pay Commission</h1>
            <p>Complete your commission payment for venue revenue</p>
          </div>
        </div>

        <div className="commission-content">
          {/* Commission Summary */}
          <div className="commission-summary">
            <h2>
              <FontAwesomeIcon icon={faCalculator} />
              Commission Summary
            </h2>
            <div className="summary-cards">
              <div className="summary-card">
                <div className="card-icon">
                  <FontAwesomeIcon icon={faBuilding} />
                </div>
                <div className="card-content">
                  <h3>Total Revenue</h3>
                  <p className="amount">{formatCurrency(commissionData.totalRevenue)}</p>
                </div>
              </div>
              
              <div className="summary-card">
                <div className="card-icon">
                  <FontAwesomeIcon icon={faPercentage} />
                </div>
                <div className="card-content">
                  <h3>Commission Rate</h3>
                  <p className="rate">{commissionData.commissionRate}%</p>
                </div>
              </div>
              
              <div className="summary-card highlight">
                <div className="card-icon">
                  <FontAwesomeIcon icon={faDollarSign} />
                </div>
                <div className="card-content">
                  <h3>Commission Amount</h3>
                  <p className="amount">{formatCurrency(commissionData.commissionAmount)}</p>
                </div>
              </div>
            </div>

            {/* Venue Details */}
            <div className="venue-details">
              <h3>Revenue by Venue</h3>
              <div className="venue-list">
                {commissionData.venueDetails.map((venue, index) => (
                  <div key={index} className="venue-item">
                    <span className="venue-name">{venue.venueName}</span>
                    <span className="venue-revenue">{formatCurrency(venue.revenue)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="payment-form">
            <h2>
              <FontAwesomeIcon icon={faCreditCard} />
              Payment Details
            </h2>

            {/* Payment Method Selection */}
            <div className="payment-methods">
              <h3>Payment Method</h3>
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

            {/* Card Details */}
            {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
              <div className="card-details">
                <h3>Card Information</h3>
                <div className="card-form">
                  <div className="form-group">
                    <label>Card Number</label>
                    <input
                      type="text"
                      value={cardData.number}
                      onChange={(e) => handleCardInputChange('number', e.target.value)}
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      disabled={processing}
                    />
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
                        disabled={processing}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>CVV</label>
                      <input
                        type="text"
                        value={cardData.cvv}
                        onChange={(e) => handleCardInputChange('cvv', e.target.value)}
                        placeholder="123"
                        maxLength="4"
                        disabled={processing}
                      />
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Cardholder Name</label>
                    <input
                      type="text"
                      value={cardData.name}
                      onChange={(e) => handleCardInputChange('name', e.target.value)}
                      placeholder="Name as it appears on card"
                      disabled={processing}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Bank Transfer Details */}
            {paymentMethod === 'bank_transfer' && (
              <div className="bank-transfer-info">
                <h3>Bank Transfer Details</h3>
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
                    <span>COMM_{Date.now()}</span>
                  </div>
                </div>
                <p className="bank-note">
                  Please include the reference number when making the transfer. 
                  Your payment will be confirmed once received.
                </p>
              </div>
            )}

            {/* Security Notice */}
            <div className="payment-security">
              <FontAwesomeIcon icon={faLock} />
              <span>Your payment information is secure and encrypted</span>
            </div>

            {/* Error Message */}
            {error && (
              <div className="error-message">
                <FontAwesomeIcon icon={faInfoCircle} />
                <span>{error}</span>
              </div>
            )}

            {/* Payment Button */}
            <div className="payment-actions">
              <button
                onClick={handlePayment}
                disabled={processing}
                className="pay-button"
              >
                {processing ? (
                  <>
                    <FontAwesomeIcon icon={faSpinner} className="spinner" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faCheckCircle} />
                    Pay {formatCurrency(commissionData.commissionAmount)}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
