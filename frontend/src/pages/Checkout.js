import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, spent } = location.state || { cart: [], spent: 0 };

  // Final calculations
  const totalWeight = cart.reduce((sum, item) => sum + (item.weight || 0), 0);
  const pointsEarned = Math.floor(spent / 10);

  const handleFinalPay = () => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    const userPhone = storedUser?.phone;

    if (!userPhone) {
      alert("❌ Error: User session not found. Please register again.");
      return;
    }

    navigate('/payment', { 
      state: { 
        amount: spent, 
        phone: userPhone, 
        points: pointsEarned 
      } 
    });
  };

  return (
    <div className="checkout-overlay">
      <div className="checkout-card">
        <header className="checkout-header">
          <span>🏁</span>
          <h2 className="m-0">Checkout</h2>
          <span>🏁</span>
        </header>

        <div className="order-summary">
          <h3>Order Summary</h3>
          <div className="summary-details">
            <p>Items: <span>{cart.length}</span></p>
            <p>Total Weight: <span>{totalWeight}g</span></p>
          </div>
          
          <div style={{ background: 'rgba(255,255,255,0.1)', padding: '10px', borderRadius: '15px', margin: '15px 0' }}>
            {/* <span style={{ fontSize: '14px', color: '#8adb08' }}>
              ✨ You earn <strong>{pointsEarned}</strong> Loyalty Points!
            </span> */}
          </div>

          <div className="total-amount">
            Total: ₹{spent}
          </div>
        </div>

        <button className="pay-btn shadow-lg" onClick={handleFinalPay}>
          Confirm & Pay (UPI)
        </button>
        
        <button 
          className="go-back" 
          onClick={() => navigate('/shop')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', width: '100%' }}
        >
          Go Back
        </button>
      </div>
      
      <div className="footer-tag">AI-integrated IoT Retail</div>
    </div>
  );
}

export default Checkout;