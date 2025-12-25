import React, { useEffect, useState } from 'react';

const houseColors = {
  Gryffindor: ['#740001', '#d3a625', '#ae0001'],
  Ravenclaw: ['#0e1a40', '#946b2d', '#1a2e5a'],
  Hufflepuff: ['#ecb939', '#000000', '#f0c75e'],
  Slytherin: ['#1a472a', '#5d5d5d', '#2a623d'],
};

const Confetti = ({ house }) => {
  const [pieces, setPieces] = useState([]);
  const colors = houseColors[house] || ['#ffd700', '#6a3d9a', '#4a2c6b'];

  useEffect(() => {
    const newPieces = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 2 + Math.random() * 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      size: 8 + Math.random() * 8,
    }));
    setPieces(newPieces);

    // Clean up after animation
    const timer = setTimeout(() => setPieces([]), 5000);
    return () => clearTimeout(timer);
  }, [house]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="absolute"
          style={{
            left: `${piece.left}%`,
            top: '-20px',
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            backgroundColor: piece.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '0',
            transform: `rotate(${piece.rotation}deg)`,
            animation: `confettiFall ${piece.duration}s ease-in forwards`,
            animationDelay: `${piece.delay}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes confettiFall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default Confetti;
