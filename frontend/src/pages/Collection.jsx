import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MagicalParticles } from '../components/MagicalParticles';
import { getCardCollection, getAllCards } from '../services/api';
import { ArrowLeft, Lock, Check } from 'lucide-react';

const rarityOrder = ['legendary', 'epic', 'rare', 'uncommon', 'common'];

const rarityColors = {
  common: { bg: 'bg-gray-600/30', border: 'border-gray-500', text: 'text-gray-300' },
  uncommon: { bg: 'bg-green-600/30', border: 'border-green-500', text: 'text-green-300' },
  rare: { bg: 'bg-blue-600/30', border: 'border-blue-500', text: 'text-blue-300' },
  epic: { bg: 'bg-purple-600/30', border: 'border-purple-500', text: 'text-purple-300' },
  legendary: { bg: 'bg-yellow-500/30', border: 'border-yellow-400', text: 'text-yellow-300' },
};

const Collection = () => {
  const navigate = useNavigate();
  const [collection, setCollection] = useState([]);
  const [allCards, setAllCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCard, setSelectedCard] = useState(null);
  const [filter, setFilter] = useState('all');

  const userId = localStorage.getItem('hogwartsUserId');

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        const [collectionData, cardsData] = await Promise.all([
          getCardCollection(userId),
          getAllCards(),
        ]);
        setCollection(collectionData.cards);
        setAllCards(cardsData.cards);
      } catch (error) {
        console.error('Failed to fetch collection:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, navigate]);

  const getCollectedIds = () => collection.map(c => c.id);

  const groupByRarity = () => {
    const groups = {};
    rarityOrder.forEach(r => groups[r] = []);
    
    allCards.forEach(card => {
      if (groups[card.rarity]) {
        groups[card.rarity].push(card);
      }
    });
    
    return groups;
  };

  const filteredCards = () => {
    if (filter === 'all') return allCards;
    if (filter === 'collected') return collection;
    if (filter === 'missing') {
      const collectedIds = getCollectedIds();
      return allCards.filter(c => !collectedIds.includes(c.id));
    }
    return allCards.filter(c => c.rarity === filter);
  };

  const collectedIds = getCollectedIds();
  const totalCollected = collection.length;
  const totalCards = allCards.length;
  const percentage = totalCards > 0 ? Math.round((totalCollected / totalCards) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-dark">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-cinzel text-gold">Loading Collection...</p>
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
      data-testid="collection-page"
    >
      <MagicalParticles count={15} />

      {/* Header */}
      <header className="relative z-10 border-b border-gold/20 bg-purple-dark/80 backdrop-blur-md sticky top-0">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="text-gray-400 hover:text-gold transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </Link>
              <div>
                <h1 className="font-cinzel text-xl text-gold">Your Collection</h1>
                <p className="font-crimson text-sm text-gray-400">
                  {totalCollected}/{totalCards} Cards ({percentage}%)
                </p>
              </div>
            </div>
            <Link 
              to="/cards"
              className="font-crimson text-gold hover:underline"
            >
              Buy More Cards
            </Link>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="relative z-10 bg-purple-dark/50 border-b border-gold/10">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="progress-magical h-4">
            <div 
              className="progress-magical-bar h-full"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="relative z-10 bg-purple-dark/30 border-b border-gold/10">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {['all', 'collected', 'missing', ...rarityOrder].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-full font-crimson text-sm transition-colors ${
                  filter === f 
                    ? 'bg-gold text-purple-dark' 
                    : 'bg-purple-royal/30 text-gray-300 hover:bg-purple-royal/50'
                }`}
                data-testid={`filter-${f}`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 py-8">
        {/* Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredCards().map((card) => {
            const isCollected = collectedIds.includes(card.id);
            const rarity = rarityColors[card.rarity];
            
            return (
              <div
                key={card.id}
                onClick={() => isCollected && setSelectedCard(card)}
                className={`relative rounded-lg border-2 ${rarity.border} ${rarity.bg} p-4 text-center transition-transform duration-300 ${
                  isCollected ? 'cursor-pointer hover:scale-105' : 'opacity-50'
                }`}
                data-testid={`card-${card.id}`}
              >
                {/* Collected indicator */}
                {isCollected && (
                  <div className="absolute top-2 right-2">
                    <Check className="w-5 h-5 text-green-400" />
                  </div>
                )}
                
                {/* Locked indicator */}
                {!isCollected && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                    <Lock className="w-8 h-8 text-gray-500" />
                  </div>
                )}
                
                {/* Card content */}
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-purple-dark/50 flex items-center justify-center text-3xl">
                  {isCollected ? '🧙' : '❓'}
                </div>
                <h3 className={`font-cinzel text-sm ${isCollected ? 'text-white' : 'text-gray-500'} mb-1 truncate`}>
                  {isCollected ? card.name : '???'}
                </h3>
                <p className={`font-crimson text-xs uppercase ${rarity.text}`}>
                  {card.rarity}
                </p>
              </div>
            );
          })}
        </div>

        {filteredCards().length === 0 && (
          <div className="text-center py-16">
            <p className="font-crimson text-gray-400 text-lg">No cards found</p>
          </div>
        )}
      </main>

      {/* Card Detail Modal */}
      {selectedCard && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setSelectedCard(null)}
        >
          <div 
            className={`glass-card p-8 max-w-sm mx-4 text-center animate-fade-in border-2 ${rarityColors[selectedCard.rarity].border}`}
            onClick={e => e.stopPropagation()}
            data-testid="card-detail-modal"
          >
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-purple-dark/50 flex items-center justify-center text-5xl">
              🧙
            </div>
            <h2 className="font-cinzel text-2xl text-white mb-2">{selectedCard.name}</h2>
            <p className={`font-crimson uppercase tracking-wider mb-4 ${rarityColors[selectedCard.rarity].text}`}>
              {selectedCard.rarity}
            </p>
            <p className="font-crimson text-gray-400 mb-6">{selectedCard.description}</p>
            
            {collection.find(c => c.id === selectedCard.id)?.obtained && (
              <p className="font-crimson text-gray-500 text-sm">
                Obtained: {new Date(collection.find(c => c.id === selectedCard.id).obtained).toLocaleDateString()}
              </p>
            )}
            
            <button
              onClick={() => setSelectedCard(null)}
              className="mt-4 font-crimson text-gold hover:underline"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Collection;
