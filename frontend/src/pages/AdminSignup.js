import React, { useState } from 'react';
import axios from 'axios'; // ✅ UN-COMMENTED: Now connected to your backend
import { useNavigate, Link } from 'react-router-dom';
import '../AdminApp.css'; 

function AdminSignup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    console.log("🚀 Attempting to register admin to MongoDB:", form); 
    try {
      // ✅ ACTUAL API CALL: This sends data to your server.js route
      const res = await axios.post('http://localhost:5001/api/admin/signup', form);
      
      alert("✅ " + res.data.message); 
      navigate('/admin-login');
    } catch (err) {
      // Improved error handling to show exactly what went wrong
      const errorMsg = err.response?.data?.error || "Signup failed. Is your backend server running on port 5001?";
      console.error("❌ Signup Error:", err.response?.data);
      alert(`❌ Error: ${errorMsg}`);
    }
  };

  return (
    <div className="admin-page-wrapper">
      <div className="admin-card">
        <div className="text-center mb-5" style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '300', color: '#333' }}>Admin Sign Up</h2>
          <div className="orange-divider"></div>
        </div>

        <form onSubmit={handleSignup}>
          {/* Row 1: Name, Email, Password */}
          <div className="admin-row">
            <div className="admin-col-3">
              <label className="admin-label">Full Name</label>
              <input 
                className="admin-input" 
                placeholder="Enter full name" 
                required 
                onChange={e => setForm({...form, name: e.target.value})} 
              />
            </div>
            
            <div className="admin-col-3">
              <label className="admin-label">Email Address</label>
              <input 
                className="admin-input" 
                type="email" 
                placeholder="email@example.com" 
                required 
                onChange={e => setForm({...form, email: e.target.value})} 
              />
            </div>

            <div className="admin-col-3">
              <label className="admin-label">Password</label>
              <input 
                className="admin-input" 
                type="password" 
                placeholder="Create password" 
                required 
                onChange={e => setForm({...form, password: e.target.value})} 
              />
            </div>
          </div>

          {/* Row 2: Phone */}
          <div className="admin-row" style={{ marginBottom: '40px' }}>
            <div className="admin-col-3" style={{ maxWidth: '32%' }}>
              <label className="admin-label">Phone Number</label>
              <input 
                className="admin-input" 
                placeholder="+91 XXXXX XXXXX" 
                required 
                onChange={e => setForm({...form, phone: e.target.value})} 
              />
            </div>
          </div>

          {/* Submit Button */}
          <button type="submit" className="register-btn shadow-md">
            Register Admin
          </button>

          <div style={{ marginTop: '30px', textAlign: 'center' }}>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Already have an account? 
              <Link to="/admin-login" style={{ color: '#e91809', fontWeight: 'bold', marginLeft: '5px', textDecoration: 'none' }}>
                Login here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminSignup;