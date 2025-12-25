import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagicalParticles } from '../components/MagicalParticles';
import { MagicalButton } from '../components/MagicalButton';
import { Bird } from 'lucide-react';

const AcceptanceLetter = () => {
  const navigate = useNavigate();
  const [showOwl, setShowOwl] = useState(false);
  const [showLetter, setShowLetter] = useState(false);
  const [letterOpened, setLetterOpened] = useState(false);

  useEffect(() => {
    // Check if user already exists
    const userId = localStorage.getItem('hogwartsUserId');
    if (userId) {
      navigate('/dashboard');
      return;
    }

    // Start animation sequence
    const owlTimer = setTimeout(() => setShowOwl(true), 500);
    const letterTimer = setTimeout(() => setShowLetter(true), 2500);
    
    return () => {
      clearTimeout(owlTimer);
      clearTimeout(letterTimer);
    };
  }, [navigate]);

  const handleOpenLetter = () => {
    setLetterOpened(true);
  };

  const handleBeginJourney = () => {
    navigate('/register');
  };

  return (
    <div 
      className="min-h-screen relative overflow-hidden flex items-center justify-center"
      style={{
        backgroundImage: `linear-gradient(rgba(15, 10, 30, 0.7), rgba(26, 15, 46, 0.8)), url('https://images.unsplash.com/photo-1618944913480-b67ee16d7b77?crop=entropy&cs=srgb&fm=jpg&q=85')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      data-testid="acceptance-letter-page"
    >
      <MagicalParticles count={40} />

      {/* Stars background */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: Math.random() * 3 + 1 + 'px',
              height: Math.random() * 3 + 1 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              animation: `sparkle ${2 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Hogwarts Crest */}
      <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-10">
        <div className="text-center">
          <h1 className="font-cinzel text-4xl md:text-5xl text-gold text-glow-gold mb-2">
            HOGWARTS
          </h1>
          <p className="font-crimson text-lg text-gray-300 italic">
            School of Witchcraft and Wizardry
          </p>
        </div>
      </div>

      {/* Owl Animation */}
      {showOwl && (
        <div 
          className={`absolute top-20 right-0 animate-fly-in z-20`}
          data-testid="owl-animation"
        >
          <div className="relative">
            <Bird className="w-24 h-24 text-amber-200 transform -rotate-12" />
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-8 h-6 bg-amber-100 rounded-sm border-2 border-red-800" />
          </div>
        </div>
      )}

      {/* Letter Container */}
      <div className="relative z-10 w-full max-w-lg mx-4">
        {showLetter && !letterOpened && (
          <div 
            className="animate-fade-in cursor-pointer group"
            onClick={handleOpenLetter}
            data-testid="sealed-letter"
          >
            <div className="parchment p-8 relative transform group-hover:scale-105 transition-transform duration-300">
              {/* Wax Seal */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <div className="w-20 h-20 rounded-full bg-red-800 flex items-center justify-center shadow-lg glow-gold">
                  <span className="font-cinzel text-3xl text-gold font-bold">H</span>
                </div>
              </div>
              
              {/* Sealed message */}
              <div className="text-center py-16">
                <p className="font-crimson text-lg text-purple-deep opacity-60">
                  Click to open your letter...
                </p>
              </div>
            </div>
          </div>
        )}

        {letterOpened && (
          <div 
            className="animate-unfold"
            data-testid="opened-letter"
          >
            <div className="parchment p-8 md:p-12">
              {/* Header */}
              <div className="text-center border-b-2 border-purple-deep/30 pb-6 mb-6">
                <h2 className="font-cinzel text-2xl md:text-3xl text-purple-deep font-bold">
                  HOGWARTS SCHOOL
                </h2>
                <p className="font-crimson text-sm text-purple-royal italic mt-1">
                  of Witchcraft and Wizardry
                </p>
                <p className="font-crimson text-xs text-purple-mystic mt-4">
                  Headmaster: Albus Dumbledore
                </p>
                <p className="font-crimson text-xs text-purple-mystic/80">
                  (Order of Merlin, First Class, Grand Sorc., Chf. Warlock,<br />
                  Supreme Mugwump, International Confed. of Wizards)
                </p>
              </div>

              {/* Body */}
              <div className="font-crimson text-purple-deep space-y-4">
                <p className="text-lg">
                  Dear <span className="italic">Future Witch/Wizard</span>,
                </p>
                
                <p className="leading-relaxed">
                  We are pleased to inform you that you have been accepted 
                  at <strong>Hogwarts School of Witchcraft and Wizardry</strong>.
                </p>
                
                <p className="leading-relaxed">
                  Please find enclosed a list of all necessary books and equipment. 
                  Term begins on <strong>1 September</strong>.
                </p>
                
                <p className="leading-relaxed">
                  We await your owl by no later than <strong>31 July</strong>.
                </p>

                <p className="text-right italic mt-6">
                  Yours sincerely,
                  <br />
                  <strong>Minerva McGonagall</strong>
                  <br />
                  Deputy Headmistress
                </p>
              </div>

              {/* CTA Button */}
              <div className="mt-8 text-center">
                <MagicalButton 
                  onClick={handleBeginJourney}
                  variant="gold"
                  data-testid="begin-journey-btn"
                >
                  Begin Your Magical Journey
                </MagicalButton>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer hint */}
      {!letterOpened && showLetter && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
          <p className="font-crimson text-gray-400 animate-pulse">
            ✨ Click the letter to open ✨
          </p>
        </div>
      )}
    </div>
  );
};

export default AcceptanceLetter;
