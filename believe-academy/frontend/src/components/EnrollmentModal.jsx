import { useState } from 'react';
import PropTypes from 'prop-types';

const EnrollmentModal = ({ course, isOpen, onClose, onConfirm }) => {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStep, setPaymentStep] = useState('select'); // 'select', 'process', 'success'

  if (!isOpen || !course) return null;

  const handlePayment = async () => {
    setIsProcessing(true);
    setPaymentStep('process');
    
    // Simulate payment processing
    setTimeout(async () => {
      setPaymentStep('success');
      setIsProcessing(false);
      
      // Wait a moment to show success, then enroll
      setTimeout(async () => {
        await onConfirm();
      }, 1500);
    }, 2000);
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isProcessing) {
      onClose();
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const renderPaymentContent = () => {
    if (paymentStep === 'success') {
      return (
        <div className="payment-success">
          <div className="success-icon">✓</div>
          <h3>Payment Successful!</h3>
          <p>Enrolling you in {course.title}...</p>
        </div>
      );
    }

    if (paymentStep === 'process') {
      return (
        <div className="payment-processing">
          <div className="processing-spinner"></div>
          <h3>Processing Payment...</h3>
          <p>Please wait while we confirm your payment</p>
        </div>
      );
    }

    return (
      <>
        {/* Course Info */}
        <div className="enrollment-course-info">
          <div className="course-thumbnail">
            {course.thumbnail ? (
              <img src={course.thumbnail} alt={course.title} />
            ) : (
              <div className="thumbnail-placeholder">
                <span>📚</span>
              </div>
            )}
          </div>
          <div className="course-details">
            <h3>{course.title}</h3>
            <p className="course-instructor">By {course.Instructor?.User?.name || 'Instructor'}</p>
            <div className="course-meta">
              <span>📊 {course.level}</span>
              <span>⏱️ {course.duration || '8'} weeks</span>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="order-summary">
          <h4>Order Summary</h4>
          <div className="summary-row">
            <span>Course Price</span>
            <span>{formatPrice(course.price)}</span>
          </div>
          <div className="summary-row discount">
            <span>Platform Discount</span>
            <span className="discount-amount">-{formatPrice(course.price * 0.1)}</span>
          </div>
          <div className="summary-row total">
            <span>Total Amount</span>
            <span className="total-amount">{formatPrice(course.price * 0.9)}</span>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="payment-methods">
          <h4>Select Payment Method</h4>
          
          <div className="payment-options">
            <label className={`payment-option ${paymentMethod === 'card' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="payment"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div className="option-content">
                <span className="option-icon">💳</span>
                <div className="option-text">
                  <span className="option-title">Credit / Debit Card</span>
                  <span className="option-desc">Visa, Mastercard, RuPay</span>
                </div>
              </div>
            </label>

            <label className={`payment-option ${paymentMethod === 'upi' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="payment"
                value="upi"
                checked={paymentMethod === 'upi'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div className="option-content">
                <span className="option-icon">📱</span>
                <div className="option-text">
                  <span className="option-title">UPI</span>
                  <span className="option-desc">Google Pay, PhonePe, Paytm</span>
                </div>
              </div>
            </label>

            <label className={`payment-option ${paymentMethod === 'qr' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="payment"
                value="qr"
                checked={paymentMethod === 'qr'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div className="option-content">
                <span className="option-icon">📷</span>
                <div className="option-text">
                  <span className="option-title">Scan QR Code</span>
                  <span className="option-desc">Pay using any UPI app</span>
                </div>
              </div>
            </label>
          </div>

          {/* Card Payment Form */}
          {paymentMethod === 'card' && (
            <div className="payment-form card-form">
              <div className="form-group">
                <label>Card Number</label>
                <input type="text" placeholder="1234 5678 9012 3456" maxLength="19" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Expiry Date</label>
                  <input type="text" placeholder="MM/YY" maxLength="5" />
                </div>
                <div className="form-group">
                  <label>CVV</label>
                  <input type="password" placeholder="***" maxLength="3" />
                </div>
              </div>
              <div className="form-group">
                <label>Name on Card</label>
                <input type="text" placeholder="John Doe" />
              </div>
            </div>
          )}

          {/* UPI Payment Form */}
          {paymentMethod === 'upi' && (
            <div className="payment-form upi-form">
              <div className="form-group">
                <label>UPI ID</label>
                <input type="text" placeholder="yourname@upi" />
              </div>
              <div className="upi-apps">
                <span className="upi-app">GPay</span>
                <span className="upi-app">PhonePe</span>
                <span className="upi-app">Paytm</span>
                <span className="upi-app">BHIM</span>
              </div>
            </div>
          )}

          {/* QR Code Payment */}
          {paymentMethod === 'qr' && (
            <div className="payment-form qr-form">
              <div className="qr-code-container">
                <div className="qr-code">
                  {/* SVG QR Code Pattern */}
                  <svg viewBox="0 0 100 100" className="qr-svg">
                    <rect width="100" height="100" fill="white"/>
                    {/* Corner patterns */}
                    <rect x="5" y="5" width="25" height="25" fill="#355872"/>
                    <rect x="8" y="8" width="19" height="19" fill="white"/>
                    <rect x="11" y="11" width="13" height="13" fill="#355872"/>
                    
                    <rect x="70" y="5" width="25" height="25" fill="#355872"/>
                    <rect x="73" y="8" width="19" height="19" fill="white"/>
                    <rect x="76" y="11" width="13" height="13" fill="#355872"/>
                    
                    <rect x="5" y="70" width="25" height="25" fill="#355872"/>
                    <rect x="8" y="73" width="19" height="19" fill="white"/>
                    <rect x="11" y="76" width="13" height="13" fill="#355872"/>
                    
                    {/* Data pattern */}
                    <rect x="35" y="5" width="5" height="5" fill="#355872"/>
                    <rect x="45" y="5" width="5" height="5" fill="#355872"/>
                    <rect x="55" y="5" width="5" height="5" fill="#355872"/>
                    <rect x="35" y="15" width="5" height="5" fill="#355872"/>
                    <rect x="50" y="15" width="5" height="5" fill="#355872"/>
                    <rect x="60" y="15" width="5" height="5" fill="#355872"/>
                    
                    <rect x="5" y="35" width="5" height="5" fill="#355872"/>
                    <rect x="15" y="35" width="5" height="5" fill="#355872"/>
                    <rect x="5" y="45" width="5" height="5" fill="#355872"/>
                    <rect x="20" y="45" width="5" height="5" fill="#355872"/>
                    <rect x="5" y="55" width="5" height="5" fill="#355872"/>
                    <rect x="15" y="55" width="5" height="5" fill="#355872"/>
                    
                    {/* Center pattern */}
                    <rect x="35" y="35" width="30" height="30" fill="#7AAACE" opacity="0.3"/>
                    <rect x="40" y="40" width="20" height="20" fill="#355872"/>
                    <rect x="45" y="45" width="10" height="10" fill="white"/>
                    <text x="50" y="52" textAnchor="middle" fontSize="6" fill="#355872" fontWeight="bold">BA</text>
                    
                    {/* More data patterns */}
                    <rect x="70" y="35" width="5" height="5" fill="#355872"/>
                    <rect x="80" y="35" width="5" height="5" fill="#355872"/>
                    <rect x="90" y="35" width="5" height="5" fill="#355872"/>
                    <rect x="75" y="45" width="5" height="5" fill="#355872"/>
                    <rect x="85" y="45" width="5" height="5" fill="#355872"/>
                    <rect x="70" y="55" width="5" height="5" fill="#355872"/>
                    <rect x="80" y="55" width="5" height="5" fill="#355872"/>
                    
                    <rect x="35" y="70" width="5" height="5" fill="#355872"/>
                    <rect x="45" y="70" width="5" height="5" fill="#355872"/>
                    <rect x="55" y="70" width="5" height="5" fill="#355872"/>
                    <rect x="40" y="80" width="5" height="5" fill="#355872"/>
                    <rect x="50" y="80" width="5" height="5" fill="#355872"/>
                    <rect x="60" y="80" width="5" height="5" fill="#355872"/>
                    <rect x="35" y="90" width="5" height="5" fill="#355872"/>
                    <rect x="50" y="90" width="5" height="5" fill="#355872"/>
                    
                    <rect x="70" y="70" width="5" height="5" fill="#355872"/>
                    <rect x="80" y="75" width="5" height="5" fill="#355872"/>
                    <rect x="90" y="70" width="5" height="5" fill="#355872"/>
                    <rect x="75" y="85" width="5" height="5" fill="#355872"/>
                    <rect x="85" y="85" width="5" height="5" fill="#355872"/>
                    <rect x="70" y="90" width="5" height="5" fill="#355872"/>
                    <rect x="90" y="90" width="5" height="5" fill="#355872"/>
                  </svg>
                </div>
                <p className="qr-instruction">Scan with any UPI app to pay</p>
                <p className="qr-amount">{formatPrice(course.price * 0.9)}</p>
              </div>
              <div className="qr-info">
                <p>📱 Open any UPI app</p>
                <p>📷 Scan the QR code</p>
                <p>✓ Complete payment</p>
              </div>
            </div>
          )}
        </div>

        {/* Security Badge */}
        <div className="security-badge">
          <span className="lock-icon">🔒</span>
          <span>Secured by 256-bit SSL encryption</span>
        </div>

        {/* Action Buttons */}
        <div className="enrollment-actions">
          <button className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button 
            className="btn btn-primary btn-lg"
            onClick={handlePayment}
            disabled={isProcessing}
          >
            Pay {formatPrice(course.price * 0.9)} & Enroll
          </button>
        </div>
      </>
    );
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="enrollment-modal">
        <div className="modal-header">
          <h2>
            {paymentStep === 'success' ? 'Enrollment Complete!' : 
             paymentStep === 'process' ? 'Processing...' : 
             'Complete Your Enrollment'}
          </h2>
          {!isProcessing && paymentStep === 'select' && (
            <button className="modal-close" onClick={onClose}>×</button>
          )}
        </div>
        
        <div className="modal-content">
          {renderPaymentContent()}
        </div>
      </div>
    </div>
  );
};

EnrollmentModal.propTypes = {
  course: PropTypes.object,
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired
};

export default EnrollmentModal;
