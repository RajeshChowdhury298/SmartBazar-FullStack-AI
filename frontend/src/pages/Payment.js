import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react'; 
import axios from 'axios';

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { amount, phone, points } = location.state || { amount: 0, phone: '', points: 0 };
  const [isVerifying, setIsVerifying] = useState(false);

  const upiId = "your-vpa@upi"; 
  const payeeName = "Smart Shop Admin";
  const upiLink = `upi://pay?pa=${upiId}&pn=${payeeName}&am=${amount}&tn=SmartShop_Order&cu=INR`;

  const handlePaymentDone = async () => {
    setIsVerifying(true);
    try {
      await axios.post('http://localhost:5001/api/update-points', {
        phone: phone,
        pointsToAdd: points
      });
      
      setTimeout(() => {
        alert("✅ Payment Confirmed!");
        navigate('/home');
      }, 2000);
    } catch (err) {
      navigate('/home');
    }
  };

  return (
    <div className="payment-page-wrapper">
      {/* --- BACK BUTTON --- */}
    <button className="payment-back-btn" onClick={() => navigate(-1)}>⬅️</button>
      {/* Centered Content Area */}
      <div className="payment-main-content">
        <div className="payment-card-glass">
          <div className="text-center mb-4">
            <h2 className="glow-text mb-2">
              💸 Complete Your Payment 💸
            </h2>
            <p className="payment-amount-text">Total Amount: ₹{amount}</p>
          </div>

          <div className="qr-card-white">
            <p className="qr-instruction">Option 1: Scan with GPay/Any UPI App</p>
            <div className="qr-container">
              <QRCodeCanvas value={upiLink} size={220} />
            </div>
          </div>

          <div className="payment-divider">— OR —</div>

          <div className="text-center">
            <p className="qr-instruction mb-3">Option 2: Pay directly on this device</p>
            <a href={upiLink} className="no-underline">
              <button className="upi-mobile-btn">
                Open UPI App (GPay/PhonePe)
              </button>
            </a>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Bar */}
      <button className="status-bar-fixed" onClick={handlePaymentDone}>
      {isVerifying ? "Verifying Payment... ⏳" : "I have completed the payment ✅"}
    </button>
    </div>
  );
}

export default Payment;