import React from 'react';
import { useNavigate } from 'react-router-dom';

function Welcome() {
  const navigate = useNavigate();
  return (
    <div className="container-fluid welcome-page ">
        <div className="content" style={{padding: '26%'}}>
            <h1 className="namaste-text text-highlight-white">Namaste 🙏</h1>
            <div className="realistic-bags mb-4">
                <img src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png" alt="Bag" style={{width: '250px'}} />
            </div>
            <h2 className="welcome-heading text-white">WELCOME TO <br /> <span className="text-highlight-white">E-SMART SHOPPING</span></h2>
            <p className="want-to-shop mt-3">WANT TO SHOP ?</p>
            <button className="blink-btn shadow-lg" onClick={() => navigate('/register')}>REGISTER</button>
        </div>
    </div>
  );
}
export default Welcome;