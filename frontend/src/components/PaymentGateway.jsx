import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCreditCard, 
  faLock, 
  faShieldAlt, 
  faCheckCircle,
  faSpinner
} from '@fortawesome/free-solid-svg-icons';

const PaymentGateway = ({ 
  orderData, 
  onPaymentSuccess, 
  onPaymentError, 
  isProcessing = false 
}) => {
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cardData, setCardData] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [processing, setProcessing] = useState(false);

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
        onPaymentError('Please fill in all card details correctly');
        return;
      }
    }

    setProcessing(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate payment success/failure (90% success rate)
      const isSuccess = Math.random() > 0.1;
      
      if (isSuccess) {
        onPaymentSuccess({
          transactionId: `TXN_${Date.now()}`,
          paymentMethod,
          amount: orderData.totalAmount,
          status: 'completed'
        });
      } else {
        onPaymentError('Payment failed. Please try again or use a different payment method.');
      }
    } catch (error) {
      onPaymentError('Payment processing error. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="payment-gateway">
      <div className="payment-header">
        <h3>Complete Your Payment</h3>
        <div className="payment-amount">
          <span>Total Amount:</span>
          <span className="amount">LKR {orderData.totalAmount?.toLocaleString()}</span>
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
                disabled={processing || isProcessing}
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
                  disabled={processing || isProcessing}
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
                  disabled={processing || isProcessing}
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
                disabled={processing || isProcessing}
              />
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
              <span>Order #{orderData.orderNumber || 'PENDING'}</span>
            </div>
          </div>
          <p className="bank-note">
            Please include the reference number when making the transfer. 
            Your order will be confirmed once payment is received.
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
          disabled={processing || isProcessing}
          className="pay-button"
        >
          {processing || isProcessing ? (
            <>
              <FontAwesomeIcon icon={faSpinner} className="spinner" />
              Processing Payment...
            </>
          ) : (
            <>
              <FontAwesomeIcon icon={faCheckCircle} />
              Pay LKR {orderData.totalAmount?.toLocaleString()}
            </>
          )}
        </button>
      </div>

      <style jsx>{`
        .payment-gateway {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .payment-header {
          text-align: center;
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid #e9ecef;
        }

        .payment-header h3 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #2c3e50;
          margin: 0 0 1rem 0;
        }

        .payment-amount {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 1.1rem;
          font-weight: 500;
        }

        .amount {
          color: #28a745;
          font-weight: 600;
          font-size: 1.2rem;
        }

        .payment-methods h4,
        .card-details h4,
        .bank-transfer-info h4 {
          font-size: 1.1rem;
          font-weight: 600;
          color: #2c3e50;
          margin: 0 0 1rem 0;
        }

        .method-options {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .method-option {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 1rem;
          border: 2px solid #e9ecef;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          background: white;
        }

        .method-option:hover {
          border-color: #667eea;
          background: #f8f9ff;
        }

        .method-option.selected {
          border-color: #667eea;
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
        }

        .method-option input[type="radio"] {
          margin: 0;
          accent-color: #667eea;
        }

        .method-option span {
          font-weight: 500;
          color: #2c3e50;
        }

        .card-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          font-weight: 500;
          color: #2c3e50;
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
        }

        .form-group input {
          padding: 0.75rem;
          border: 2px solid #e9ecef;
          border-radius: 8px;
          font-size: 1rem;
          color: #2c3e50;
          background: white;
          transition: all 0.3s ease;
        }

        .form-group input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .form-group input:disabled {
          background: #f8f9fa;
          color: #6c757d;
          cursor: not-allowed;
        }

        .bank-transfer-info {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 1.5rem;
          margin-bottom: 2rem;
        }

        .bank-details {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .bank-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem 0;
          border-bottom: 1px solid #e9ecef;
        }

        .bank-item:last-child {
          border-bottom: none;
        }

        .bank-item span:first-child {
          font-weight: 500;
          color: #6c757d;
        }

        .bank-item span:last-child {
          font-weight: 600;
          color: #2c3e50;
        }

        .bank-note {
          color: #6c757d;
          font-size: 0.9rem;
          margin: 0;
          font-style: italic;
        }

        .payment-security {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #28a745;
          font-size: 0.9rem;
          font-weight: 500;
          background: rgba(40, 167, 69, 0.1);
          padding: 1rem;
          border-radius: 8px;
          border: 1px solid rgba(40, 167, 69, 0.2);
          margin-bottom: 2rem;
        }

        .payment-actions {
          text-align: center;
        }

        .pay-button {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 12px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          min-width: 200px;
          justify-content: center;
        }

        .pay-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
        }

        .pay-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .method-options {
            grid-template-columns: 1fr;
          }
          
          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default PaymentGateway;
