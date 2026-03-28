import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti'; // Import the confetti library

function Door({ onComplete }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // 1. Start swinging the doors open
    const openTimer = setTimeout(() => setIsOpen(true), 100);
    
    // 2. Fire Confetti when doors are wide open (approx 1.5s in)
    const confettiTimer = setTimeout(() => {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff6f00', '#21f545', '#ffffff', '#3498db']
      });
    }, 1500);

    // 3. Close the door component and show Home page
    const completionTimer = setTimeout(onComplete, 3500); 

    return () => {
      clearTimeout(openTimer);
      clearTimeout(confettiTimer);
      clearTimeout(completionTimer);
    };
  }, [onComplete]);

  return (
    <div id="door-layer" className={isOpen ? "door-open" : ""}>
        <div className="door-wrapper">
            <div className="door left-door"></div>
            <div className="door right-door"></div>
        </div>
        <h1 className="entry-msg text-highlight-white">Welcome to the Store! 🎊</h1>
    </div>
  );
}

export default Door;