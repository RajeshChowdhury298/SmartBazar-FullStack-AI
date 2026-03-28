import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from "html5-qrcode";
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../AdminApp.css';

function ManageStore() {
  const navigate = useNavigate();
  const [product, setProduct] = useState({ name: '', price: '', barcode: '', weight: '', category: '' });
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (scanning) {
      const scanner = new Html5QrcodeScanner("admin-reader", { fps: 10, qrbox: 250 });
      scanner.render((decodedText) => {
        setProduct(prev => ({ ...prev, barcode: decodedText }));
        setScanning(false);
        scanner.clear();
      }, (err) => { /* ignore */ });
      return () => { try { scanner.clear(); } catch(e) {} };
    }
  }, [scanning]);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!product.name || !product.price || !product.barcode || !product.weight) {
      alert("Please fill all required fields including Weight!");
      return;
    }
    try {
      const res = await axios.post('http://localhost:5001/api/products/add', product);
      alert("✅ " + res.data.message);
      setProduct({ name: '', price: '', barcode: '', weight: '', category: '' });
    } catch (err) {
      const msg = err.response?.data?.error || "Error adding product.";
      alert("❌ " + msg);
    }
  };

  return (
    <div className="admin-store-wrapper">
      <div className="container-fluid">
        <button className="back-icon shadow-sm" onClick={() => navigate('/admin-dashboard')}>
          ⬅
        </button>

        <div className="text-center mb-4">
          <h2 className="admin-title-main">📦 Product Entry 📦</h2>
        </div>

        <form onSubmit={handleSave} className="mx-auto admin-store-form">
          {/* Scanner Section */}
          <div className="row mb-4">
            <div className="scanner-row">
            {!scanning ? (
              <button 
                type="button" 
                className="btn-scan rounded shadow-md"
                onClick={() => setScanning(true)}
              >
                📷 Scan Barcode
              </button>
            ) : (
              <div id="admin-reader" className="scanner-box"></div>
            )}
          </div>
          </div>

          {/* Optimized Row 1: Barcode and Name */}
          <div className="admin-row mb-3">
            <div className="admin-col-input">
              <input 
                className="admin-input" 
                placeholder="Barcode" 
                value={product.barcode} 
                readOnly 
              />
            </div>
            <div className="admin-col-input">
              <input 
                className="admin-input" 
                placeholder="Product Name" 
                value={product.name} 
                onChange={e => setProduct({...product, name: e.target.value})} 
                required
              />
            </div>
          </div>

          {/* Optimized Row 2: Price, Weight, Category */}
          <div className="admin-row mb-4">
             <div className="admin-col-input">
              <input 
                className="admin-input" 
                type="number" 
                placeholder="Price (₹)" 
                value={product.price} 
                onChange={e => setProduct({...product, price: e.target.value})} 
                required
              />
            </div>
            <div className="admin-col-input">
              <input 
                className="admin-input" 
                type="number" 
                placeholder="Weight (in grams)" 
                value={product.weight} 
                onChange={e => setProduct({...product, weight: e.target.value})} 
                required
              />
            </div>
            <div className="admin-col-input">
              <input 
                className="admin-input" 
                placeholder="Category (e.g., Beverages)" 
                value={product.category} 
                onChange={e => setProduct({...product, category: e.target.value})} 
              />
            </div>
          </div>

          {/* Centered Save Button */}
          <div className="save-btn-container">
              <button type="submit" className="btn-save shadow-lg">
                SAVE TO INVENTORY
              </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ManageStore;