import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Door from '../components/Door';

function Home() {
  const navigate = useNavigate();
  const [showDoor, setShowDoor] = useState(true);
  const [user, setUser] = useState(null);
  const [budget, setBudget] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
    else navigate('/register');
  }, [navigate]);

  const handleStart = () => {
    if (budget >= 100) {
      localStorage.setItem('budget', budget);
      navigate('/shop');
    } else {
      alert("Minimum budget required is ₹100");
    }
  };

  if (showDoor) return <Door onComplete={() => setShowDoor(false)} />;

  return (
    <div id="page-3">
        {/* Assistant Header outside the card */}
        <div className="assistant-header">
            <h1 className="text-highlight-white">Namaste 🙏 {user?.name || 'Shopper'}</h1>
            <p>Your Smart Shopping Assistant is ready!</p>
        </div>

        {/* The White Limit Card */}
        <div className="limit-card">
            <div className="card-icon">🛍️</div>
            <h3>Set Your Limit</h3>
            <p>Enter your maximum budget to avoid overspending.</p>
            
            <input 
              type="number" 
              id="budget-input" 
              className="input"
              placeholder="Enter Amount (e.g. 500/-)" 
              value={budget} 
              onChange={(e) => setBudget(e.target.value)} 
            />
            
            <button className="set-budget-btn shadow" onClick={handleStart}>
                REDEEM COINS & START SHOPPING
            </button>
        </div>
    </div>
  );
}

export default Home;