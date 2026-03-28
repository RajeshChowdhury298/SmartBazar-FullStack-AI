import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Register() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', phone: '', otp: '' });
  const [timeLeft, setTimeLeft] = useState(59);
  const navigate = useNavigate();

  // OTP Countdown Timer Logic
  useEffect(() => {
    if (step === 2 && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [step, timeLeft]);

  const handleSendOtp = () => {
    if (form.name && form.phone) {
      alert(`OTP sent to ${form.phone}. (Use 1234)`);
      setStep(2);
      setTimeLeft(59); // Reset timer when OTP is sent
    } else { alert("Please fill details"); }
  };

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    if (form.otp === "1234") {
      try {
        const res = await axios.post('http://localhost:5001/api/register', { name: form.name, phone: form.phone });
        localStorage.setItem('user', JSON.stringify(res.data)); 
        navigate('/home'); 
      } catch (err) { alert("Backend server error"); }
    } else { alert("Wrong OTP!"); }
  };

  return (
    <div className="registration-page-wrapper">
      <div className="registration-card">
        {/* Left Side: Form Content */}
        <div className="reg-left">
          <h2 className="text-3xl font-bold text-green-800 mb-1">
            {step === 1 ? "Create Your Account" : "Verify OTP"}
          </h2>
          <p className="text-gray-600 mb-8">Start shopping in seconds</p>

          <form onSubmit={handleVerify}>
            {step === 1 ? (
              <>
                <input 
                  className="form-control" 
                  placeholder="Enter Your Name" 
                  onChange={e => setForm({...form, name: e.target.value})} 
                  required 
                />
                <input 
                  className="form-control" 
                  placeholder="Enter mobile no." 
                  onChange={e => setForm({...form, phone: e.target.value})} 
                  required 
                />
                <button type="button" className="get-otp-btn mb-4" onClick={handleSendOtp}>
                  GET OTP
                </button>
              </>
            ) : (
              <>
                <input 
                  className="form-control" 
                  placeholder="Enter OTP" 
                  onChange={e => setForm({...form, otp: e.target.value})} 
                  required 
                />
                <div className="flex justify-between items-center px-1 mb-6">
                  <span className="text-red-600 font-bold">
                    00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
                  </span>
                  <button 
                    type="button" 
                    className="resend-link-btn" 
                    onClick={() => { setTimeLeft(59); alert("OTP Resent!"); }}
                    disabled={timeLeft > 0}
                  >
                    Resend OTP
                  </button>
                </div>
                <button type="submit" className="start-shopping-btn uppercase tracking-wider">
                  Start Shopping
                </button>
              </>
            )}
          </form>
        </div>

        {/* Right Side: Image Section */}
        <div className="reg-right">
          <img src="1_bag.png" alt="Groceries" /> 
        </div>
      </div>
    </div>
  );
}

export default Register;