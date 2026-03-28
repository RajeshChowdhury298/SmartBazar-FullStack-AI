import React from 'react';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
  const navigate = useNavigate();

  // --- PLACE THE CODE HERE ---
  const handleLogout = () => {
    localStorage.removeItem('adminToken'); // Clears the security token
    navigate('/admin-login'); // Safely redirects using React Router
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>📊 Admin Dashboard</h2>
        
        {/* THE LOGOUT BUTTON */}
        <button 
          onClick={handleLogout} 
          style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}
        >
          Logout
        </button>
      </div>

      <div style={{ marginTop: '30px', display: 'grid', gap: '20px' }}>
        <button className="btn" onClick={() => navigate('/manage-admins')}>Manage Admins</button>
        <button className="btn" onClick={() => navigate('/manage-store')}>Manage Store (Product Entry)</button>
      </div>
    </div>
  );
}

export default AdminDashboard;