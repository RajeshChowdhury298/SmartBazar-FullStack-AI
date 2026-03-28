import React, { useState, useEffect, useCallback } from 'react';
import { Html5QrcodeScanner } from "html5-qrcode";
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Shop() {
  const navigate = useNavigate();
  const [budget, setBudget] = useState(0);
  const [spent, setSpent] = useState(0);
  const [cart, setCart] = useState([]);
  const [scanning, setScanning] = useState(false);
  
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [dish, setDish] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [availableItems, setAvailableItems] = useState([]);

  const remaining = (Number(budget) || 0) - (Number(spent) || 0);
  const isLowBudget = remaining <= 100 && remaining > 0;

  // NEW: Clear Basket Function
  const clearBasket = () => {
    if (cart.length === 0) return;
    const confirmClear = window.confirm("Are you sure you want to remove ALL items from your basket?");
    if (confirmClear) {
      setCart([]);
      setSpent(0);
    }
  };

  const updateQuantity = (barcode, amount) => {
    setCart((prevCart) => {
      return prevCart.map((item) => {
        if (item.barcode === barcode) {
          const currentQty = Number(item.quantity) || 1;
          const itemPrice = Number(item.price) || 0;
          
          const newQty = Math.max(1, currentQty + amount);
          const qtyDifference = newQty - currentQty;
          const costChange = qtyDifference * itemPrice;

          if (costChange > 0 && (spent + costChange) > budget) {
            const proceed = window.confirm(`⚠️ BUDGET EXCEEDED!\nAdding more ${item.name} costs ₹${costChange}.\nProceed?`);
            if (!proceed) return item;
          }

          setSpent((prev) => (Number(prev) || 0) + costChange);
          return { ...item, quantity: newQty };
        }
        return item;
      });
    });
  };

  const handleRefresh = () => {
    setDish('');           
    setAiReply('');        
    setAvailableItems([]); 
  };

  const addToCart = useCallback(async (barcode) => {
    const cleanBarcode = String(barcode).trim();
    try {
      const res = await axios.get(`http://localhost:5001/api/product/${cleanBarcode}`);
      const product = res.data;
      const price = Number(product.price) || 0;

      setCart((prevCart) => {
        const existingItem = prevCart.find(item => item.barcode === cleanBarcode);
        
        if (existingItem) {
          if ((spent + price) > budget) {
            if (!window.confirm(`⚠️ BUDGET EXCEEDED!\nAnother ${product.name} costs ₹${price}.\nAdd anyway?`)) return prevCart;
          }
          setSpent((prev) => (Number(prev) || 0) + price);
          return prevCart.map(item => 
            item.barcode === cleanBarcode ? { ...item, quantity: (Number(item.quantity) || 1) + 1 } : item
          );
        } else {
          if ((spent + price) > budget) {
            if (!window.confirm(`⚠️ BUDGET EXCEEDED!\nProduct: ${product.name}\nPrice: ₹${price}\nAdd anyway?`)) return prevCart;
          }
          setSpent((prev) => (Number(prev) || 0) + price);
          return [...prevCart, { ...product, quantity: 1 }];
        }
      });
    } catch (err) {
      alert(`❌ Product [${cleanBarcode}] not found!`);
    }
  }, [budget, spent]);

  useEffect(() => {
    const savedBudget = localStorage.getItem('budget');
    if (savedBudget) setBudget(parseInt(savedBudget));

    if (scanning) {
      const scanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: 250 });
      const onScanSuccess = (decodedText) => {
        scanner.clear();
        setScanning(false);
        addToCart(decodedText);
      };
      scanner.render(onScanSuccess, (err) => { /* ignore */ });
      return () => { try { scanner.clear(); } catch(e) {} };
    }
  }, [scanning, addToCart]);

  useEffect(() => {
    if (isLowBudget && "vibrate" in navigator) {
      navigator.vibrate([200, 100, 200]);
    }
  }, [spent, budget, isLowBudget]);

  const askAI = async () => {
    if (!dish) { alert("Please enter a dish name!"); return; }
    setAiReply("🤖 Chef Gemini is searching recipes...");
    setAvailableItems([]);
    try {
      const res = await axios.post('http://localhost:5001/api/ai-recipe', { dishName: dish });
      setAiReply(res.data.reply); 
    } catch (err) { setAiReply("⚠️ Gemini service is busy."); }
  };

  const handleCheckPantry = async () => {
    if (!aiReply || aiReply.includes("searching")) { alert("Please find ingredients first!"); return; }
    setAiReply("🔍 Checking shop inventory...");
    try {
      const res = await axios.post('http://localhost:5001/api/check-pantry', { ingredients: aiReply });
      setAvailableItems(res.data.matches);
      setAiReply(res.data.matches.length > 0 ? `✅ Found ${res.data.matches.length} items!` : "❌ No items in stock.");
    } catch (err) { setAiReply("⚠️ Error connecting to inventory."); }
  };

  return (
    <div id="page-4" className="active" style={{ display: 'flex' }}>
      <div className={`dashboard-wrapper ${isLowBudget ? 'budget-warning-pulse' : ''}`}>
        
        <div className="dashboard-header">
          <button className="back-icon" onClick={() => navigate('/home')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}>⬅️</button>
          <div className="status-indicators">
            <div className="status-block">
              <span className="label">AVAILABLE</span>
              <span id="display-available" className="value" style={{ color: isLowBudget ? '#ff4d4d' : '#fff' }}>
                  ₹{remaining}
              </span>
            </div>
            <div className="status-block">
              <span className="label">SPENT</span>
              <span id="display-spent" className="value">₹{spent}</span>
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          {!scanning ? (
            <button className="scan-button" onClick={() => setScanning(true)}>📷 Scan Product</button>
          ) : (
            <div style={{ background: 'white', padding: '10px', borderRadius: '15px', width: '100%', maxWidth: '300px', marginBottom: '20px' }}>
              <div id="reader"></div>
              <button className="btn" style={{ background: '#e74c3c', marginTop: '10px' }} onClick={() => setScanning(false)}>Cancel Scan</button>
            </div>
          )}

          <div className="basket-section">
            <div className="basket-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>🛒 Your Basket ({cart.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0)})</span>
              {cart.length > 0 && (
                <button 
                  onClick={clearBasket} 
                  style={{ background: 'rgba(255, 77, 77, 0.2)', border: 'none', color: '#ff4d4d', padding: '5px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                >
                  Empty 🗑️
                </button>
              )}
            </div>
            
            <div className="basket-items" id="basket-list" style={{ maxHeight: '35vh', overflowY: 'auto' }}>
              {cart.length === 0 ? (
                <p className="empty-text">No items added yet.</p>
              ) : (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {cart.map((item, index) => (
                    <li key={index} className="basket-item-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '12px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <span style={{ fontWeight: 'bold' }}>{item.name} ({item.weight}g)</span>
                        <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>₹{item.price} each</span>
                      </div>

                      <div className="quantity-controller" style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.1)', padding: '5px 12px', borderRadius: '50px', margin: '0 15px' }}>
                        <button onClick={() => updateQuantity(item.barcode, -1)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold' }}>−</button>
                        <span style={{ fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.barcode, 1)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold' }}>+</button>
                      </div>

                      <strong style={{ minWidth: '60px', textAlign: 'right' }}>₹{(Number(item.price) || 0) * (Number(item.quantity) || 0)}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {cart.length > 0 && (
              <button className="checkout-button" onClick={() => navigate('/checkout', { state: { cart, spent } })}>
                End Shopping
              </button>
            )}
          </div>
        </div>

        <div className="bot-overlay glow-effect" onClick={() => setIsAiOpen(true)}>
          <div className="shimmer-wrapper">
            <img src="/cheficon.png" alt="Assistant" />
            <div className="shine-layer"></div>
          </div>
        </div>
      </div>

      {isAiOpen && (
        <div className="modal-overlay show-flex">
          <div className="ingredient-modal">
            <div className="finder-header">
              <div className="logo-section">
                <div className="logo-circle">
                  <img src="/cheficon.png" alt="Chef" style={{ width: '100%', borderRadius: '50%' }} />
                </div>
                <div>
                  <h2 style={{ color: 'white' }}>INGREDIENT FINDER🍳</h2>
                </div>
              </div>
              <button className="exit-finder" onClick={() => setIsAiOpen(false)}>✖</button>
            </div>
           
            <div className="finder-body">
              <h1 className="main-prompt">What are we cooking today?</h1>
              <div className="search-wrapper">
                <div className="search-bar">
                  <span className="search-icon">🔍</span>
                  <input 
                    type="text" 
                    placeholder="Search for ingredients..." 
                    value={dish}
                    onChange={(e) => setDish(e.target.value)}
                  />
                  {dish && <span style={{ cursor: 'pointer', color: 'black', marginRight: '10px' }} onClick={handleRefresh}>🔄</span>}
                </div>
              </div>

              <div className="action-buttons">
                <button className="find-btn" onClick={askAI}>Find Ingredients</button>
                <button className="pantry-btn" onClick={handleCheckPantry}>Check Pantry</button>
              </div>

              {aiReply && (
                <div className="ai-results-box">
                  {aiReply}
                  {availableItems.length > 0 && (
                    <div className="stock-matches">
                      {availableItems.map((item) => (
                        <span key={item._id} className="match-tag">✅ {item.name}</span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Shop;