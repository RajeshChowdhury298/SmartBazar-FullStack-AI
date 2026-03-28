import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Welcome from './pages/welcome'; // Use the new designed file
import Register from './pages/Register';
import Home from './pages/Home'; 
import Shop from './pages/Shop';
import AdminSignup from './pages/AdminSignup';
import AdminLogin from './pages/AdminLogin'; 
import ManageAdmins from './pages/ManageAdmins';
import ProtectedRoute from './components/ProtectedRoute'; 
import AdminDashboard from './pages/AdminDashboard';
import ManageStore from './pages/ManageStore';
import Checkout from './pages/Checkout';
import Wallet from './pages/Wallet'; 
import Payment from './pages/Payment';
import './App.css'; // Global Styles

function App() {
  return (
    <Router>
      {/* We removed the .container class here to allow full-screen backgrounds on Welcome page */}
      <Routes>
        <Route path="/" element={<Welcome />} />
        
        {/* Wrap other pages in a container if you want them centered/narrow */}
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/admin-signup" element={<AdminSignup />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        
        {/* Admin Routes */}
        <Route path="/admin-dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="/manage-admins" element={<ProtectedRoute><ManageAdmins /></ProtectedRoute>} />
        <Route path="/manage-store" element={<ProtectedRoute><ManageStore /></ProtectedRoute>} />

        <Route path="/checkout" element={<Checkout />} />
        <Route path="/wallet" element={<Wallet />} />
        <Route path="/payment" element={<Payment />} />
      </Routes>
    </Router>
  );
}

export default App;