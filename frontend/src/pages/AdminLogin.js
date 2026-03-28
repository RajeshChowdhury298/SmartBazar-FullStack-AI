import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../AdminApp.css';

function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '', otp: '' });
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [isSending, setIsSending] = useState(false); // Track loading state
  const navigate = useNavigate();

  // OTP Timer Logic
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  // NEW: Function to manually trigger the OTP email (used by both buttons)
  const triggerLoginOTP = async () => {
    if (!form.email) {
      alert("⚠️ Please enter your email address first.");
      return;
    }
    
    setIsSending(true);
    try {
      const res = await axios.post('http://localhost:5001/api/admin/send-login-otp', { 
        email: form.email 
      });
      alert("✅ " + res.data.message);
      setTimeLeft(30);
      setCanResend(false);
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Check backend console for errors.";
      alert("❌ Email Failed: " + errorMsg);
    } finally {
      setIsSending(false);
    }
  };

  // Automated Resend function that reuses the trigger logic
  const handleResendOtp = async () => {
    if (!canResend) return;
    await triggerLoginOTP();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5001/api/admin/login', form);
      localStorage.setItem('adminToken', res.data.token);
      alert("✅ Login Successful! Redirecting...");
      navigate('/admin-dashboard');
    } catch (err) {
      alert("❌ Invalid Credentials or OTP");
    }
  };

  return (
    <div className="admin-login-wrapper">
      <div className="admin-card">
        <div className="text-center" style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '600', color: '#111' }}>Admin Portal</h2>
          <p style={{ color: '#666', marginTop: '10px' }}>Enter credentials and verify your email OTP</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="admin-row">
            {/* Email Field with Manual Send Button */}
            <div className="admin-col-3">
              <label className="admin-label">Email Address</label>
              <div style={{ display: 'flex', gap: '5px' }}>
                <input 
                  type="email"
                  className="admin-input" 
                  placeholder="admin@smartbazar.com" 
                  required 
                  onChange={e => setForm({...form, email: e.target.value})} 
                />
                <button 
                  type="button" 
                  onClick={triggerLoginOTP}
                  disabled={isSending}
                  className="bg-blue-600 text-white px-2 rounded-lg text-xs"
                  style={{ whiteSpace: 'nowrap', border: 'none', cursor: 'pointer' }}
                >
                  {isSending ? "..." : "Send OTP"}
                </button>
              </div>
            </div>
            
            {/* Password Field */}
            <div className="admin-col-3">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="admin-label">Password</label>
                <a href="#" className="forgot-password-link">Forgot?</a>
              </div>
              <input 
                type="password" 
                className="admin-input" 
                placeholder="••••••••" 
                required 
                onChange={e => setForm({...form, password: e.target.value})} 
              />
            </div>

            {/* OTP Field with Timer and Resend Button */}
            <div className="admin-col-3">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="admin-label">One-Time Password</label>
                <div className="otp-timer-text">
                  {timeLeft > 0 ? `Resend in: 00:${timeLeft < 10 ? '0' + timeLeft : timeLeft}` : "OTP Expired"}
                </div>
              </div>
              <input 
                type="text" 
                maxLength="6"
                className="admin-input" 
                style={{ textAlign: 'center', letterSpacing: '4px' }}
                placeholder="000000" 
                required 
                onChange={e => setForm({...form, otp: e.target.value})} 
              />
              <div style={{ textAlign: 'right', marginTop: '5px' }}>
                <button 
                  type="button"
                  className={`resend-btn-text ${(!canResend || isSending) ? 'disabled' : ''}`}
                  onClick={handleResendOtp}
                  disabled={!canResend || isSending}
                  style={{ color: (canResend && !isSending) ? '#2563eb' : '#9ca3af', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Resend OTP
                </button>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '30px' }}>
            <button type="submit" className="login-btn shadow-sm">
              Verify & Login
            </button>
          </div>
        </form>

        <div style={{ marginTop: '40px', textAlign: 'center' }}>
          <p style={{ color: '#999', fontSize: '0.8rem' }}>
            © 2026 SmartBazar Admin Panel. Secure Access Only.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;