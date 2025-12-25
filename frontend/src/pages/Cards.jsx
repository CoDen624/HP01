import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MagicalParticles } from '../components/MagicalParticles';
import { MagicalButton } from '../components/MagicalButton';
import { getUser, buyCardPack } from '../services/api';
import { ArrowLeft, Coins, Package, Sparkles } from 'lucide-react';

const packs = [
  {
    type: 'common',
    name: 'Common Pack',
    price: 20,
    cards: 3,
    description: 'Mostly Common (85%), Some Uncommon (15%)',
    color: 'from-gray-600 to-gray-800',
  },
  {
    type: 'rare',
    name: 'Rare Pack',
    price: 50,
    cards: 5,
    description: 'Common (50%), Uncommon (35%), Rare (15%)',
    color: 'from-blue-600 to-blue-800',
  },
  {
    type: 'legendary',
    name: 'Legendary Pack',
    price: 100,
    cards: 7,
    description: 'Uncommon (40%), Rare (40%), Epic (15%), Legendary (5%)',
    color: 'from-yellow-500 to-amber-700',
  },
];

const rarityColors = {
  common: { bg: 'bg-gray-600', border: 'border-gray-400', glow: '' },
  uncommon: { bg: 'bg-green-600', border: 'border-green-400', glow: '' },
  rare: { bg: 'bg-blue-600', border: 'border-blue-400', glow: 'shadow-blue-500/50' },
  epic: { bg: 'bg-purple-600', border: 'border-purple-400', glow: 'shadow-purple-500/50' },
  legendary: { bg: 'bg-yellow-500', border: 'border-yellow-300', glow: 'shadow-yellow-500/50 animate-glow-pulse' },
};

const Cards = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [openedCards, setOpenedCards] = useState([]);
  const [showCards, setShowCards] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);

  const userId = localStorage.getItem('hogwartsUserId');

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }

    const fetchUser = async () => {
      try {
        const userData = await getUser(userId);
        setUser(userData);
      } catch (error) {
        console.error('Failed to fetch user:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId, navigate]);

  const handleBuyPack = async (packType, price) => {
    if (user.galleons < price) {
      alert('Not enough Galleons!');
      return;
    }

    setPurchasing(true);
    try {
      const result = await buyCardPack(userId, packType);
      setOpenedCards(result.cards);
      setUser({ ...user, galleons: result.newGalleons });
      setShowCards(true);
      setCurrentCardIndex(0);
    } catch (error) {
      console.error('Failed to buy pack:', error);
      alert('Failed to buy pack. Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  const handleNextCard = () => {
    if (currentCardIndex < openedCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
    } else {
      setShowCards(false);
      setOpenedCards([]);
      setCurrentCardIndex(0);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-dark">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-cinzel text-gold">Opening Diagon Alley...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen relative"
      style={{
        background: 'linear-gradient(180deg, #0f0a1e 0%, #1a0f2e 50%, #2d1b4e 100%)',
      }}
      data-testid="cards-page"
    >
      <MagicalParticles count={15} />

      {/* Header */}
      <header className="relative z-10 border-b border-gold/20 bg-purple-dark/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="text-gray-400 hover:text-gold transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <div>
                <h1 className="font-cinzel text-xl text-gold">Flourish & Blotts</h1>
                <p className="font-crimson text-sm text-gray-400">Famous Witches & Wizards Cards</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-purple-royal/50 px-4 py-2 rounded-full">
              <Coins className="w-5 h-5 text-yellow-400" />
              <span className="font-cinzel text-yellow-400">{user?.galleons || 0}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        {/* Card Opening Modal */}
        {showCards && openedCards.length > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="text-center animate-fade-in" data-testid="card-reveal">
              <p className="font-cinzel text-gold text-xl mb-4">
                Card {currentCardIndex + 1} of {openedCards.length}
              </p>
              
              {/* Card Display */}
              <div 
                className={`relative w-64 h-80 mx-auto mb-6 rounded-xl border-4 ${rarityColors[openedCards[currentCardIndex].rarity].border} ${rarityColors[openedCards[currentCardIndex].rarity].glow} shadow-lg overflow-hidden`}
                style={{
                  animation: 'flipIn 0.6s ease-out',
                }}
              >
                <div className={`absolute inset-0 ${rarityColors[openedCards[currentCardIndex].rarity].bg} opacity-30`} />
                <div className="relative h-full flex flex-col items-center justify-center p-4">
                  <div className="w-24 h-24 rounded-full bg-purple-dark/50 flex items-center justify-center text-5xl mb-4">
                    🧙
                  </div>
                  <h3 className="font-cinzel text-xl text-white mb-2">
                    {openedCards[currentCardIndex].name}
                  </h3>
                  <p className={`font-crimson text-sm uppercase tracking-wider ${
                    openedCards[currentCardIndex].rarity === 'legendary' ? 'text-yellow-300' :
                    openedCards[currentCardIndex].rarity === 'epic' ? 'text-purple-300' :
                    openedCards[currentCardIndex].rarity === 'rare' ? 'text-blue-300' :
                    openedCards[currentCardIndex].rarity === 'uncommon' ? 'text-green-300' :
                    'text-gray-300'
                  }`}>
                    {openedCards[currentCardIndex].rarity}
                  </p>
                  <p className="font-crimson text-gray-400 text-sm mt-2">
                    {openedCards[currentCardIndex].description}
                  </p>
                </div>
                
                {openedCards[currentCardIndex].rarity === 'legendary' && (
                  <div className="absolute inset-0 pointer-events-none">
                    {[...Array(10)].map((_, i) => (
                      <Sparkles
                        key={i}
                        className="absolute text-yellow-300 animate-sparkle"
                        style={{
                          width: '20px',
                          height: '20px',
                          left: `${Math.random() * 80 + 10}%`,
                          top: `${Math.random() * 80 + 10}%`,
                          animationDelay: `${Math.random() * 2}s`,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
              
              <MagicalButton onClick={handleNextCard} variant="gold" data-testid="next-card-btn">
                {currentCardIndex < openedCards.length - 1 ? 'Next Card' : 'Done'}
              </MagicalButton>
            </div>
            
            <style>{`
              @keyframes flipIn {
                0% { transform: rotateY(90deg) scale(0.8); opacity: 0; }
                100% { transform: rotateY(0) scale(1); opacity: 1; }
              }
            `}</style>
          </div>
        )}

        {/* Shop Title */}
        <div className="text-center mb-12">
          <h2 className="font-cinzel text-3xl text-gold text-glow-gold mb-2">
            Card Packs Available
          </h2>
          <p className="font-crimson text-gray-400">
            Collect all 100 Famous Witches & Wizards cards!
          </p>
        </div>

        {/* Packs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {packs.map((pack) => (
            <div 
              key={pack.type}
              className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300"
              data-testid={`pack-${pack.type}`}
            >
              <div className={`w-24 h-32 mx-auto mb-4 rounded-lg bg-gradient-to-br ${pack.color} flex items-center justify-center shadow-lg`}>
                <Package className="w-12 h-12 text-white" />
              </div>
              
              <h3 className="font-cinzel text-xl text-gold mb-2">{pack.name}</h3>
              
              <div className="flex items-center justify-center gap-2 mb-3">
                <Coins className="w-5 h-5 text-yellow-400" />
                <span className="font-cinzel text-yellow-400 text-xl">{pack.price}</span>
              </div>
              
              <p className="font-crimson text-gray-400 text-sm mb-2">
                {pack.cards} Random Cards
              </p>
              <p className="font-crimson text-gray-500 text-xs mb-4">
                {pack.description}
              </p>
              
              <MagicalButton
                onClick={() => handleBuyPack(pack.type, pack.price)}
                disabled={purchasing || (user?.galleons || 0) < pack.price}
                variant={pack.type === 'legendary' ? 'gold' : 'primary'}
                className="w-full"
                data-testid={`buy-${pack.type}-btn`}
              >
                {purchasing ? 'Opening...' : 'Buy Pack'}
              </MagicalButton>
              
              {(user?.galleons || 0) < pack.price && (
                <p className="font-crimson text-red-400 text-xs mt-2">
                  Not enough Galleons
                </p>
              )}
            </div>
          ))}
        </div>

        {/* View Collection Link */}
        <div className="text-center">
          <Link to="/collection">
            <MagicalButton variant="outline" data-testid="view-collection-btn">
              View Your Collection
            </MagicalButton>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Cards;
