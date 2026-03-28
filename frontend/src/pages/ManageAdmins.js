import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../AdminApp.css';
import { useNavigate } from 'react-router-dom';

function ManageAdmins() {
  const [admins, setAdmins] = useState([]);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const res = await axios.get('http://localhost:5001/api/admins');
      setAdmins(res.data);
    } catch (err) { console.error("Fetch error", err); }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove admin: ${name}?`)) {
      await axios.delete(`http://localhost:5001/api/admins/${id}`);
      fetchAdmins();
    }
  };

  const startEdit = (admin) => {
    setEditingAdmin(admin._id);
    setFormData({ name: admin.name, email: admin.email, phone: admin.phone });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5001/api/admins/${editingAdmin}`, formData);
      alert("✅ Admin updated successfully!");
      setEditingAdmin(null);
      fetchAdmins();
    } catch (err) { alert("❌ Update failed."); }
  };

  return (
    <div className="admin-manage-wrapper">
      <div className="admin-card">
        <div className="text-center mb-8">
          <h2 className="admin-title flex items-center justify-center gap-2">
            <span>👥</span> Manage Administrators
          </h2>
        </div>

        {/* EDIT MODAL OVERLAY */}
        {editingAdmin && (
          <div className="admin-edit-box shadow-lg">
            <h3 className="mb-4">✏️ Edit Administrator</h3>
            <form onSubmit={handleUpdate} className="admin-row">
              <div className="admin-col-3">
                <input className="admin-input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Name" required />
              </div>
              <div className="admin-col-3">
                <input className="admin-input" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="Email" required />
              </div>
              <div className="admin-col-3">
                <input className="admin-input" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="Phone" required />
              </div>
              <div className="flex gap-2 w-full mt-3">
                <button className="bg-blue-500 text-white px-4 py-2 rounded-lg" type="submit">Save Changes</button>
                <button className="bg-gray-400 text-white px-4 py-2 rounded-lg" type="button" onClick={() => setEditingAdmin(null)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div className="table-responsive mt-4">
          <table className="admin-table">
            <thead>
              <tr>
                <th className="rounded-tl-lg">Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th className="rounded-tr-lg text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.length === 0 ? (
                <tr><td colSpan="4" className="text-center py-10 italic text-gray-400">No administrators found.</td></tr>
              ) : (
                admins.map(admin => (
                  <tr key={admin._id}>
                    <td className="font-medium">{admin.name}</td>
                    <td>{admin.email}</td>
                    <td>{admin.phone}</td>
                    <td>
                      <div className="flex justify-center gap-2">
                        <button onClick={() => startEdit(admin)} className="btn-edit">Edit</button>
                        <button onClick={() => handleDelete(admin._id, admin.name)} className="btn-delete">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Navigation Buttons */}
        <div className="mt-6 flex justify-between items-center" style={{ marginLeft: '35%', marginTop: '2%' }}>
          {/* Dashboard Link */}
          <button 
            onClick={() => navigate('/admin-dashboard')} 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm"
          >
            🏠 Back to Dashboard
          </button>

          {/* Signup Link */}
          <button 
            onClick={() => navigate('/admin-signup')} 
            className="bg-gray-800 hover:bg-black text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm"
          >
            + Add New Administrator
          </button>
        </div>
      </div>
    </div>
  );
}

export default ManageAdmins;