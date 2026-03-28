import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Wallet() {
  const [points, setPoints] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPoints = async () => {
      const userEmail = localStorage.getItem('userEmail'); // Assuming you store email on login
      try {
        const res = await axios.get(`http://localhost:5001/api/user-points/${userEmail}`);
        setPoints(res.data.points);
      } catch (err) {
        console.error("Error fetching wallet balance");
      }
    };
    fetchPoints();
  }, []);

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <button onClick={() => navigate('/home')} style={{border:'none', background:'none', cursor:'pointer', fontSize:'24px', float:'left'}}>⬅️</button>
      <h2 style={{marginTop: '40px'}}>💳 Your Digital Wallet</h2>
      
      <div style={{ background: 'linear-gradient(135deg, #3498db, #8e44ad)', color: 'white', padding: '40px 20px', borderRadius: '20px', boxShadow: '0 10px 20px rgba(0,0,0,0.1)', marginTop: '20px' }}>
        <p style={{ margin: 0, opacity: 0.8 }}>Available E-Currency</p>
        <h1 style={{ fontSize: '48px', margin: '10px 0' }}>✨ {points}</h1>
        <p style={{ fontSize: '14px' }}>10 Points = ₹1 Discount</p>
      </div>

      <div style={{ marginTop: '30px', textAlign: 'left', background: 'white', padding: '20px', borderRadius: '15px' }}>
        <h3>How to earn?</h3>
        <ul style={{ color: '#666', lineHeight: '2' }}>
          <li>Shop for more than ₹100 (+10 pts)</li>
          <li>Scan daily for bonus (+5 pts)</li>
          <li>Recycle old packaging (+20 pts)</li>
        </ul>
      </div>
    </div>
  );
}

export default Wallet;