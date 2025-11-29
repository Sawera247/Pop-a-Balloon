import React, { useEffect, useState, useRef } from "react";

export default function Balloon({ id, color, onPop, speed, initialPos, paused }) {
  const [pos, setPos] = useState({
    top: 90, 
    left: parseFloat(initialPos?.left) || Math.random() * 80,
  });

  const [popped, setPopped] = useState(false);
  const requestRef = useRef();
  const velocity = useRef({ y: -(0.2 + (speed || 1) * 0.05) });

  const move = () => {
    if (paused) {
      requestRef.current = requestAnimationFrame(move);
      return;
    }

    setPos((prev) => {
      const newTop = prev.top + velocity.current.y;
      if (newTop + 10 < 0) { 
        if (onPop) onPop({ id, color, pos: prev, time: Date.now(), disappeared: true });
        cancelAnimationFrame(requestRef.current);
        return prev;
      }
      return { ...prev, top: newTop };
    });

    requestRef.current = requestAnimationFrame(move);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(move);
    return () => cancelAnimationFrame(requestRef.current);
  }, [speed, paused]);

  const handleClick = () => {
    setPopped(true);
    setTimeout(() => setPopped(false), 600);
    if (onPop) onPop({ id, color, pos, time: Date.now() });
  };

  return (
    <div
      onClick={handleClick}
      className="absolute w-[70px] h-[90px] cursor-pointer flex items-end justify-center transition-transform duration-150"
      style={{ top: `${pos.top}%`, left: `${pos.left}%` }}
    >
      {/* Balloon shape */}
      <div className="relative w-16 h-16 rounded-full" style={{ background: color }}>
        {/* Shine */}
        <div className="absolute w-3 h-3 rounded-full top-4 right-2 opacity-70" style={{ background: 'rgba(255,255,255,0.6)' }} />
        {/* String */}
        <div className="absolute w-0.5 h-7 bg-[#E0E0E0] bottom-[-28.5px] left-1/2 -translate-x-1/2" />
      </div>

      {/* POP text */}
      {popped && (
        <div className="absolute -top-8 text-accent font-bold text-xl drop-shadow-lg animate-pop z-50">
          POP!
        </div>
      )}
    </div>
  );
}
