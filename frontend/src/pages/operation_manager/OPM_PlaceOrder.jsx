import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faCreditCard,
  faShoppingCart,
  faUser,
  faMapMarkerAlt,
  faPhone,
  faEnvelope,
  faCheckCircle,
  faExclamationTriangle,
  faSpinner,
  faLock,
  faShieldAlt
} from '@fortawesome/free-solid-svg-icons';
import './styles/opm_place_order.css';
import OPM_sideBar from './OPM_sideBar';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';

const OPMPlaceOrder = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [equipments, setEquipments] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState(1);
  
  // Form data
  const [formData, setFormData] = useState({
    customer: {
      name: '',
      email: '',
      phone: '',
      address: {
        street: '',
        city: '',
        postalCode: '',
        country: 'Sri Lanka'
      }
    },
    payment: {
      method: 'credit_card',
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      cardName: ''
    },
    notes: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchEquipments();
  }, []);

  const fetchEquipments = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/operation-manager/get-equipments', {
        withCredentials: true
      });
      
      if (res.status === 200) {
        setEquipments(res.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching equipments:', error);
      toast.error('Failed to load equipment list', {
        position: 'top-center',
        autoClose: 1500
      });
    }
  };

  const handleEquipmentSelect = (equipment) => {
    setSelectedEquipment(equipment);
    setOrderQuantity(1);
  };

  const handleInputChange = (field, value) => {
    if (field.includes('address.')) {
      // Handle address fields: customer.address.street, customer.address.city, etc.
      const addressField = field.split('.')[2]; // Get the field after customer.address.
      setFormData(prev => ({
        ...prev,
        customer: {
          ...(prev.customer || {}),
          address: {
            ...(prev.customer?.address || {}),
            [addressField]: value
          }
        }
      }));
    } else if (field.includes('.')) {
      // Handle other nested fields: customer.name, customer.email, etc.
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent] || {}),
          [child]: value
        }
      }));
    } else {
      // Handle top-level fields: notes, etc.
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 1) {
      if (!selectedEquipment) {
        newErrors.equipment = 'Please select an equipment item';
      }
      if (!orderQuantity || orderQuantity < 1) {
        newErrors.quantity = 'Please enter a valid quantity';
      }
    } else if (step === 2) {
      if (!formData.customer?.name || !formData.customer.name.trim()) {
        newErrors['customer.name'] = 'Customer name is required';
      }
      if (!formData.customer?.email || !formData.customer.email.trim()) {
        newErrors['customer.email'] = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.customer.email)) {
        newErrors['customer.email'] = 'Please enter a valid email';
      }
      if (!formData.customer?.phone || !formData.customer.phone.trim()) {
        newErrors['customer.phone'] = 'Phone number is required';
      }
      if (!formData.customer?.address?.street || !formData.customer.address.street.trim()) {
        newErrors['customer.address.street'] = 'Street address is required';
      }
      if (!formData.customer?.address?.city || !formData.customer.address.city.trim()) {
        newErrors['customer.address.city'] = 'City is required';
      }
      if (!formData.customer?.address?.postalCode || !formData.customer.address.postalCode.trim()) {
        newErrors['customer.address.postalCode'] = 'Postal code is required';
      }
    } else if (step === 3) {
      if (formData.payment?.method === 'credit_card' || formData.payment?.method === 'debit_card') {
        if (!formData.payment?.cardNumber || !formData.payment.cardNumber.trim()) {
          newErrors['payment.cardNumber'] = 'Card number is required';
        } else if (!/^\d{16}$/.test(formData.payment.cardNumber.replace(/\s/g, ''))) {
          newErrors['payment.cardNumber'] = 'Please enter a valid 16-digit card number';
        }
        if (!formData.payment?.expiryDate || !formData.payment.expiryDate.trim()) {
          newErrors['payment.expiryDate'] = 'Expiry date is required';
        } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(formData.payment.expiryDate)) {
          newErrors['payment.expiryDate'] = 'Please enter expiry date in MM/YY format';
        }
        if (!formData.payment?.cvv || !formData.payment.cvv.trim()) {
          newErrors['payment.cvv'] = 'CVV is required';
        } else if (!/^\d{3,4}$/.test(formData.payment.cvv)) {
          newErrors['payment.cvv'] = 'Please enter a valid CVV';
        }
        if (!formData.payment?.cardName || !formData.payment.cardName.trim()) {
          newErrors['payment.cardName'] = 'Cardholder name is required';
        }
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => prev - 1);
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\D/g, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const calculateTotal = () => {
    if (selectedEquipment) {
      return selectedEquipment.price * orderQuantity;
    }
    return 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateStep(3)) return;
    
    setLoading(true);
    
    try {
      const orderData = {
        equipment: {
          item: selectedEquipment.item,
          serialNo: selectedEquipment.serialNo,
          price: selectedEquipment.price,
          quantity: orderQuantity,
          image: selectedEquipment.image
        },
        customer: formData.customer,
        payment: {
          method: formData.payment.method,
          amount: calculateTotal(),
          currency: 'LKR'
        },
        totalAmount: calculateTotal(),
        notes: formData.notes,
        orderStatus: 'pending'
      };

      const res = await axios.post('http://localhost:8080/api/operation-manager/place-order', orderData, {
        withCredentials: true
      });

      if (res.status === 200) {
        toast.success('Order placed successfully!', {
          position: 'top-center',
          autoClose: 2000
        });
        
        // Simulate payment processing
        setTimeout(() => {
          setCurrentStep(4); // Success step
        }, 2000);
      }
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order. Please try again.', {
        position: 'top-center',
        autoClose: 2000
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="opm-po-order-step">
      <h2>Select Equipment</h2>
      <p>Choose the equipment you want to order</p>
      
      <div className="opm-po-equipment-grid">
        {equipments.map((equipment) => (
          <div 
            key={equipment._id}
            className={`opm-po-equipment-card ${selectedEquipment?._id === equipment._id ? 'opm-po-selected' : ''}`}
            onClick={() => handleEquipmentSelect(equipment)}
          >
            <div className="opm-po-equipment-image">
              <img 
                src={`/uploads/${equipment.image}`} 
                alt={equipment.item}
                onError={(e) => {
                  e.target.src = '/images/equipment.png';
                }}
              />
            </div>
            <div className="opm-po-equipment-details">
              <h3>{equipment.item}</h3>
              <p className="opm-po-equipment-serial">Serial: {equipment.serialNo}</p>
              <p className="opm-po-equipment-price">LKR {equipment.price}</p>
              <p className="opm-po-equipment-status">Status: {equipment.status}</p>
            </div>
          </div>
        ))}
      </div>
      
      {selectedEquipment && (
        <div className="opm-po-quantity-section">
          <label>Quantity:</label>
          <div className="opm-po-quantity-controls">
            <button 
              type="button" 
              onClick={() => setOrderQuantity(Math.max(1, orderQuantity - 1))}
              className="opm-po-quantity-btn"
            >
              -
            </button>
            <input
              type="number"
              value={orderQuantity}
              onChange={(e) => setOrderQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              className="opm-po-quantity-input"
            />
            <button 
              type="button" 
              onClick={() => setOrderQuantity(orderQuantity + 1)}
              className="opm-po-quantity-btn"
            >
              +
            </button>
          </div>
        </div>
      )}
      
      {errors.equipment && <div className="opm-po-error-message">{errors.equipment}</div>}
      {errors.quantity && <div className="opm-po-error-message">{errors.quantity}</div>}
    </div>
  );

  const renderStep2 = () => (
    <div className="opm-po-order-step">
      <h2>Customer Information</h2>
      <p>Please provide the customer's details</p>
      
      <div className="opm-po-form-grid">
        <div className="opm-po-form-group">
          <label>Full Name *</label>
          <div className="opm-po-input-group">
            <FontAwesomeIcon icon={faUser} className="opm-po-input-icon" />
            <input
              type="text"
              value={formData.customer.name}
              onChange={(e) => handleInputChange('customer.name', e.target.value)}
              placeholder="Enter customer's full name"
              className={errors['customer.name'] ? 'opm-po-error' : ''}
            />
          </div>
          {errors['customer.name'] && <div className="opm-po-error-message">{errors['customer.name']}</div>}
        </div>

        <div className="opm-po-form-group">
          <label>Email Address *</label>
          <div className="opm-po-input-group">
            <FontAwesomeIcon icon={faEnvelope} className="opm-po-input-icon" />
            <input
              type="email"
              value={formData.customer.email}
              onChange={(e) => handleInputChange('customer.email', e.target.value)}
              placeholder="Enter email address"
              className={errors['customer.email'] ? 'opm-po-error' : ''}
            />
          </div>
          {errors['customer.email'] && <div className="opm-po-error-message">{errors['customer.email']}</div>}
        </div>

        <div className="opm-po-form-group">
          <label>Phone Number *</label>
          <div className="opm-po-input-group">
            <FontAwesomeIcon icon={faPhone} className="opm-po-input-icon" />
            <input
              type="tel"
              value={formData.customer.phone}
              onChange={(e) => handleInputChange('customer.phone', e.target.value)}
              placeholder="Enter phone number"
              className={errors['customer.phone'] ? 'opm-po-error' : ''}
            />
          </div>
          {errors['customer.phone'] && <div className="opm-po-error-message">{errors['customer.phone']}</div>}
        </div>

        <div className="opm-po-form-group opm-po-full-width">
          <label>Street Address *</label>
          <div className="opm-po-input-group">
            <FontAwesomeIcon icon={faMapMarkerAlt} className="opm-po-input-icon" />
            <input
              type="text"
              value={formData.customer.address.street}
              onChange={(e) => handleInputChange('customer.address.street', e.target.value)}
              placeholder="Enter street address"
              className={errors['customer.address.street'] ? 'opm-po-error' : ''}
            />
          </div>
          {errors['customer.address.street'] && <div className="opm-po-error-message">{errors['customer.address.street']}</div>}
        </div>

        <div className="opm-po-form-group">
          <label>City *</label>
          <input
            type="text"
            value={formData.customer.address.city}
            onChange={(e) => handleInputChange('customer.address.city', e.target.value)}
            placeholder="Enter city"
            className={errors['customer.address.city'] ? 'opm-po-error' : ''}
          />
          {errors['customer.address.city'] && <div className="opm-po-error-message">{errors['customer.address.city']}</div>}
        </div>

        <div className="opm-po-form-group">
          <label>Postal Code *</label>
          <input
            type="text"
            value={formData.customer.address.postalCode}
            onChange={(e) => handleInputChange('customer.address.postalCode', e.target.value)}
            placeholder="Enter postal code"
            className={errors['customer.address.postalCode'] ? 'opm-po-error' : ''}
          />
          {errors['customer.address.postalCode'] && <div className="opm-po-error-message">{errors['customer.address.postalCode']}</div>}
        </div>

        <div className="opm-po-form-group">
          <label>Country</label>
          <input
            type="text"
            value={formData.customer.address.country}
            onChange={(e) => handleInputChange('customer.address.country', e.target.value)}
            placeholder="Enter country"
          />
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="opm-po-order-step">
      <h2>Payment Information</h2>
      <p>Complete your order with secure payment</p>
      
      <div className="opm-po-payment-methods">
        <h3>Payment Method</h3>
        <div className="opm-po-payment-options">
          <label className="opm-po-payment-option">
            <input
              type="radio"
              name="paymentMethod"
              value="credit_card"
              checked={formData.payment.method === 'credit_card'}
              onChange={(e) => handleInputChange('payment.method', e.target.value)}
            />
            <FontAwesomeIcon icon={faCreditCard} />
            <span>Credit Card</span>
          </label>
          
          <label className="opm-po-payment-option">
            <input
              type="radio"
              name="paymentMethod"
              value="debit_card"
              checked={formData.payment.method === 'debit_card'}
              onChange={(e) => handleInputChange('payment.method', e.target.value)}
            />
            <FontAwesomeIcon icon={faCreditCard} />
            <span>Debit Card</span>
          </label>
          
          <label className="opm-po-payment-option">
            <input
              type="radio"
              name="paymentMethod"
              value="bank_transfer"
              checked={formData.payment.method === 'bank_transfer'}
              onChange={(e) => handleInputChange('payment.method', e.target.value)}
            />
            <FontAwesomeIcon icon={faShieldAlt} />
            <span>Bank Transfer</span>
          </label>
          
          <label className="opm-po-payment-option">
            <input
              type="radio"
              name="paymentMethod"
              value="cash_on_delivery"
              checked={formData.payment.method === 'cash_on_delivery'}
              onChange={(e) => handleInputChange('payment.method', e.target.value)}
            />
            <FontAwesomeIcon icon={faShoppingCart} />
            <span>Cash on Delivery</span>
          </label>
        </div>
      </div>

      {(formData.payment.method === 'credit_card' || formData.payment.method === 'debit_card') && (
        <div className="opm-po-card-details">
          <h3>Card Details</h3>
          <div className="opm-po-form-grid">
            <div className="opm-po-form-group opm-po-full-width">
              <label>Card Number *</label>
              <div className="opm-po-input-group">
                <FontAwesomeIcon icon={faCreditCard} className="opm-po-input-icon" />
                <input
                  type="text"
                  value={formData.payment.cardNumber}
                  onChange={(e) => handleInputChange('payment.cardNumber', formatCardNumber(e.target.value))}
                  placeholder="1234 5678 9012 3456"
                  maxLength="19"
                  className={errors['payment.cardNumber'] ? 'opm-po-error' : ''}
                />
              </div>
              {errors['payment.cardNumber'] && <div className="opm-po-error-message">{errors['payment.cardNumber']}</div>}
            </div>

            <div className="opm-po-form-group">
              <label>Expiry Date *</label>
              <input
                type="text"
                value={formData.payment.expiryDate}
                onChange={(e) => handleInputChange('payment.expiryDate', formatExpiryDate(e.target.value))}
                placeholder="MM/YY"
                maxLength="5"
                className={errors['payment.expiryDate'] ? 'opm-po-error' : ''}
              />
              {errors['payment.expiryDate'] && <div className="opm-po-error-message">{errors['payment.expiryDate']}</div>}
            </div>

            <div className="opm-po-form-group">
              <label>CVV *</label>
              <input
                type="text"
                value={formData.payment.cvv}
                onChange={(e) => handleInputChange('payment.cvv', e.target.value.replace(/\D/g, ''))}
                placeholder="123"
                maxLength="4"
                className={errors['payment.cvv'] ? 'opm-po-error' : ''}
              />
              {errors['payment.cvv'] && <div className="opm-po-error-message">{errors['payment.cvv']}</div>}
            </div>

            <div className="opm-po-form-group opm-po-full-width">
              <label>Cardholder Name *</label>
              <input
                type="text"
                value={formData.payment.cardName}
                onChange={(e) => handleInputChange('payment.cardName', e.target.value)}
                placeholder="Name as it appears on card"
                className={errors['payment.cardName'] ? 'opm-po-error' : ''}
              />
              {errors['payment.cardName'] && <div className="opm-po-error-message">{errors['payment.cardName']}</div>}
            </div>
          </div>
        </div>
      )}

      <div className="opm-po-form-group">
        <label>Order Notes (Optional)</label>
        <textarea
          value={formData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          placeholder="Any special instructions or notes for this order..."
          rows="3"
        />
      </div>

      <div className="opm-po-security-notice">
        <FontAwesomeIcon icon={faLock} />
        <span>Your payment information is secure and encrypted</span>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="opm-po-order-step opm-po-success-step">
      <div className="opm-po-success-content">
        <FontAwesomeIcon icon={faCheckCircle} className="opm-po-success-icon" />
        <h2>Order Placed Successfully!</h2>
        <p>Your order has been confirmed and is being processed.</p>
        
        <div className="opm-po-order-summary">
          <h3>Order Summary</h3>
          <div className="opm-po-summary-item">
            <span>Equipment:</span>
            <span>{selectedEquipment?.item}</span>
          </div>
          <div className="opm-po-summary-item">
            <span>Quantity:</span>
            <span>{orderQuantity}</span>
          </div>
          <div className="opm-po-summary-item">
            <span>Total Amount:</span>
            <span>LKR {calculateTotal().toLocaleString()}</span>
          </div>
          <div className="opm-po-summary-item">
            <span>Order Status:</span>
            <span className="opm-po-status-pending">Pending</span>
          </div>
        </div>
        
        <div className="opm-po-success-actions">
          <button 
            onClick={() => navigate('/opm-equipment-inventory')}
            className="opm-po-btn opm-po-btn-primary"
          >
            Back to Inventory
          </button>
          <button 
            onClick={() => {
              setCurrentStep(1);
              setSelectedEquipment(null);
              setOrderQuantity(1);
              setFormData({
                customer: {
                  name: '',
                  email: '',
                  phone: '',
                  address: {
                    street: '',
                    city: '',
                    postalCode: '',
                    country: 'Sri Lanka'
                  }
                },
                payment: {
                  method: 'credit_card',
                  cardNumber: '',
                  expiryDate: '',
                  cvv: '',
                  cardName: ''
                },
                notes: ''
              });
            }}
            className="opm-po-btn opm-po-btn-outline"
          >
            Place Another Order
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="opm-po-opm-place-order-container">
      <ToastContainer />
      <OPM_sideBar />

      <div className="opm-po-opm-place-order-main">
        <div className="opm-po-main-content">
          <div className="opm-po-order-header">
            <button 
              onClick={() => navigate('/opm-equipment-inventory')}
              className="opm-po-back-btn"
            >
              <FontAwesomeIcon icon={faArrowLeft} />
              Back to Inventory
            </button>
            <h1>Place Equipment Order</h1>
            <p>Order sports equipment for your facility</p>
          </div>

          <div className="opm-po-order-progress">
            <div className={`opm-po-progress-step ${currentStep >= 1 ? 'opm-po-active' : ''} ${currentStep > 1 ? 'opm-po-completed' : ''}`}>
              <div className="opm-po-step-number">1</div>
              <div className="opm-po-step-label">Select Equipment</div>
            </div>
            <div className={`opm-po-progress-step ${currentStep >= 2 ? 'opm-po-active' : ''} ${currentStep > 2 ? 'opm-po-completed' : ''}`}>
              <div className="opm-po-step-number">2</div>
              <div className="opm-po-step-label">Customer Info</div>
            </div>
            <div className={`opm-po-progress-step ${currentStep >= 3 ? 'opm-po-active' : ''} ${currentStep > 3 ? 'opm-po-completed' : ''}`}>
              <div className="opm-po-step-number">3</div>
              <div className="opm-po-step-label">Payment</div>
            </div>
            <div className={`opm-po-progress-step ${currentStep >= 4 ? 'opm-po-active' : ''}`}>
              <div className="opm-po-step-number">4</div>
              <div className="opm-po-step-label">Complete</div>
            </div>
          </div>

          <div className="opm-po-order-content">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}
          </div>

          {currentStep < 4 && (
            <div className="opm-po-order-actions">
              {currentStep > 1 && (
                <button 
                  onClick={handlePrevious}
                  className="opm-po-btn opm-po-btn-outline"
                  disabled={loading}
                >
                  Previous
                </button>
              )}
              
              {currentStep < 3 ? (
                <button 
                  onClick={handleNext}
                  className="opm-po-btn opm-po-btn-primary"
                  disabled={loading}
                >
                  Next
                </button>
              ) : (
                <button 
                  onClick={handlePlaceOrder}
                  className="opm-po-btn opm-po-btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <FontAwesomeIcon icon={faSpinner} className="opm-po-spinner" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faCheckCircle} />
                      Place Order
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {selectedEquipment && currentStep < 4 && (
          <div className="opm-po-sidebar-container">
            <div className="opm-po-order-summary-sidebar">
              <h3>Order Summary</h3>
              <div className="opm-po-summary-content">
                <div className="opm-po-summary-item">
                  <span>Equipment:</span>
                  <span>{selectedEquipment.item}</span>
                </div>
                <div className="opm-po-summary-item">
                  <span>Price per unit:</span>
                  <span>LKR {selectedEquipment.price.toLocaleString()}</span>
                </div>
                <div className="opm-po-summary-item">
                  <span>Quantity:</span>
                  <span>{orderQuantity}</span>
                </div>
                <div className="opm-po-summary-item opm-po-total">
                  <span>Total:</span>
                  <span>LKR {calculateTotal().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OPMPlaceOrder;
