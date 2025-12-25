import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagicalParticles } from '../components/MagicalParticles';
import { MagicalButton } from '../components/MagicalButton';
import { generateWand, completeWand } from '../services/api';
import { Wand2, Sparkles } from 'lucide-react';

const wandFailures = [
  { message: "Sparks fly everywhere!", animation: "shake" },
  { message: "The wand vibrates violently!", animation: "shake" },
  { message: "Nothing happens... awkward silence.", animation: "fade" },
  { message: "A small puff of smoke appears.", animation: "fade" },
  { message: "The wand shoots across the room!", animation: "shake" },
];

const Wand = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('greeting'); // greeting, trying, success, details
  const [wandData, setWandData] = useState(null);
  const [wrongWands, setWrongWands] = useState([]);
  const [currentTry, setCurrentTry] = useState(0);
  const [currentFailure, setCurrentFailure] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSparkles, setShowSparkles] = useState(false);

  const userId = localStorage.getItem('hogwartsUserId');
  const userName = localStorage.getItem('hogwartsUserName') || 'Student';

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }

    const fetchWand = async () => {
      try {
        const data = await generateWand(userId);
        setWandData(data.correctWand);
        setWrongWands(data.wrongWands);
        setLoading(false);
      } catch (error) {
        console.error('Failed to generate wand:', error);
      }
    };

    fetchWand();
  }, [userId, navigate]);

  const handleStartTrying = () => {
    setPhase('trying');
  };

  const handleTryWand = async () => {
    if (currentTry < wrongWands.length) {
      // Wrong wand
      const failure = wandFailures[Math.floor(Math.random() * wandFailures.length)];
      setCurrentFailure(failure);
      
      setTimeout(() => {
        setCurrentFailure(null);
        setCurrentTry(currentTry + 1);
      }, 2000);
    } else {
      // Correct wand!
      setShowSparkles(true);
      setPhase('success');
      
      // Save to backend
      try {
        await completeWand(userId, wandData);
      } catch (error) {
        console.error('Failed to save wand:', error);
      }
    }
  };

  const handleShowDetails = () => {
    setPhase('details');
  };

  const handleContinue = () => {
    navigate('/dashboard');
  };

  const getCurrentWand = () => {
    if (currentTry < wrongWands.length) {
      return wrongWands[currentTry];
    }
    return wandData;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-dark">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-cinzel text-gold">Preparing Ollivanders...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #1a0f2e 0%, #0f0a1e 100%)',
      }}
      data-testid="wand-page"
    >
      <MagicalParticles count={20} />

      {/* Dust particles for shop ambiance */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-amber-200/20 rounded-full"
            style={{
              width: Math.random() * 4 + 2 + 'px',
              height: Math.random() * 4 + 2 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              animation: `float ${5 + Math.random() * 5}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-8">
        {/* Shop Header */}
        <div className="text-center mb-8">
          <h1 className="font-cinzel text-3xl md:text-4xl text-gold text-glow-gold mb-2">
            Ollivanders
          </h1>
          <p className="font-crimson text-gray-400 italic">
            Makers of Fine Wands since 382 B.C.
          </p>
        </div>

        {/* Greeting Phase */}
        {phase === 'greeting' && (
          <div className="text-center max-w-lg animate-fade-in glass-card p-8" data-testid="wand-greeting">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-purple-royal/50 flex items-center justify-center">
              <span className="text-5xl">👴</span>
            </div>
            <p className="font-crimson text-gray-300 text-lg mb-4">
              Mr. Ollivander: "Ah yes, {userName}... I wondered when I'd be seeing you."
            </p>
            <p className="font-crimson text-gray-400 mb-8 italic">
              "The wand chooses the wizard, you know..."
            </p>
            <MagicalButton onClick={handleStartTrying} data-testid="begin-wand-btn">
              Begin Wand Selection
            </MagicalButton>
          </div>
        )}

        {/* Trying Phase */}
        {phase === 'trying' && (
          <div className="text-center max-w-lg animate-fade-in" data-testid="wand-trying">
            <div className="glass-card p-8 mb-6">
              <p className="font-crimson text-gray-300 mb-6">
                {currentTry < wrongWands.length 
                  ? `Mr. Ollivander: "Try this one... ${getCurrentWand().wood} and ${getCurrentWand().core}, ${getCurrentWand().length}."`
                  : `Mr. Ollivander: "Hmm... tricky customer... Perhaps... yes, I wonder..."`
                }
              </p>

              {/* Wand Display */}
              <div 
                className={`relative w-64 h-16 mx-auto mb-6 ${currentFailure?.animation === 'shake' ? 'animate-shake' : ''}`}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <Wand2 className="w-48 h-12 text-amber-600 transform rotate-45" />
                </div>
                {currentFailure && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    {currentFailure.animation === 'shake' && (
                      <div className="absolute inset-0">
                        {[...Array(10)].map((_, i) => (
                          <div
                            key={i}
                            className="absolute w-2 h-2 bg-gold rounded-full animate-sparkle"
                            style={{
                              left: `${30 + Math.random() * 40}%`,
                              top: `${30 + Math.random() * 40}%`,
                              animationDelay: `${Math.random() * 0.5}s`,
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {currentFailure && (
                <p className="font-crimson text-amber-400 mb-4 animate-fade-in">
                  {currentFailure.message}
                </p>
              )}

              {!currentFailure && (
                <MagicalButton onClick={handleTryWand} data-testid="try-wand-btn">
                  {currentTry < wrongWands.length ? 'Hold the Wand' : 'Try This One'}
                </MagicalButton>
              )}

              {currentFailure && (
                <p className="font-crimson text-gray-400 mt-4 italic">
                  Mr. Ollivander: "No, no, no! Definitely not!"
                </p>
              )}
            </div>

            <p className="font-crimson text-gray-500 text-sm">
              Wands tried: {currentTry + 1}/{wrongWands.length + 1}
            </p>
          </div>
        )}

        {/* Success Phase */}
        {phase === 'success' && (
          <div className="text-center max-w-lg animate-fade-in relative" data-testid="wand-success">
            {/* Sparkles effect */}
            {showSparkles && (
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(20)].map((_, i) => (
                  <Sparkles
                    key={i}
                    className="absolute text-gold animate-sparkle"
                    style={{
                      width: '24px',
                      height: '24px',
                      left: `${20 + Math.random() * 60}%`,
                      top: `${20 + Math.random() * 60}%`,
                      animationDelay: `${Math.random() * 2}s`,
                    }}
                  />
                ))}
              </div>
            )}

            <div className="glass-card p-8 animate-glow-pulse">
              <p className="font-crimson text-gold text-xl mb-4">
                ✨ The wand has chosen you! ✨
              </p>
              
              <div className="w-64 h-16 mx-auto mb-6 relative">
                <Wand2 className="w-48 h-12 text-amber-500 mx-auto transform rotate-45" />
                <div className="absolute inset-0 bg-gradient-radial from-gold/30 to-transparent rounded-full" />
              </div>

              <p className="font-crimson text-gray-300 mb-6">
                Mr. Ollivander: "Oh, bravo! Yes, VERY good! Curious... very curious..."
              </p>

              <div className="text-left bg-purple-dark/50 rounded-lg p-4 mb-6">
                <p className="font-cinzel text-gold text-lg mb-2">{wandData?.wood}</p>
                <p className="font-crimson text-gray-300">{wandData?.core} Core</p>
                <p className="font-crimson text-gray-400">{wandData?.length}, {wandData?.flexibility}</p>
              </div>

              <MagicalButton onClick={handleShowDetails} variant="gold" data-testid="view-details-btn">
                View Wand Details
              </MagicalButton>
            </div>
          </div>
        )}

        {/* Details Phase */}
        {phase === 'details' && wandData && (
          <div className="w-full max-w-lg animate-fade-in" data-testid="wand-details">
            <div className="glass-card p-8">
              <h2 className="font-cinzel text-2xl text-gold text-center mb-6">
                Your Wand
              </h2>

              <div className="border-t border-b border-gold/30 py-6 mb-6">
                <div className="flex items-center justify-center mb-4">
                  <Wand2 className="w-32 h-8 text-amber-500 transform rotate-12" />
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="font-crimson text-gray-400 text-sm">Wood</p>
                    <p className="font-cinzel text-gold">{wandData.wood}</p>
                  </div>
                  <div>
                    <p className="font-crimson text-gray-400 text-sm">Core</p>
                    <p className="font-cinzel text-gold">{wandData.core}</p>
                  </div>
                  <div>
                    <p className="font-crimson text-gray-400 text-sm">Length</p>
                    <p className="font-cinzel text-gold">{wandData.length}</p>
                  </div>
                  <div>
                    <p className="font-crimson text-gray-400 text-sm">Flexibility</p>
                    <p className="font-cinzel text-gold">{wandData.flexibility}</p>
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <h3 className="font-cinzel text-lg text-gold mb-2">About Your Wand</h3>
                <p className="font-crimson text-gray-300 leading-relaxed">
                  {wandData.description}
                </p>
              </div>

              <MagicalButton onClick={handleContinue} variant="gold" className="w-full" data-testid="continue-hogwarts-btn">
                Continue to Hogwarts
              </MagicalButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Wand;
