import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MagicalParticles } from '../components/MagicalParticles';
import { MagicalButton } from '../components/MagicalButton';
import { getUser } from '../services/api';
import { BookOpen, ShoppingBag, Trophy, User, Wand2, GraduationCap, Coins, Star } from 'lucide-react';

const houseStyles = {
  Gryffindor: { bg: 'from-red-900/50 to-red-950/50', border: 'border-red-700', emoji: '🦁' },
  Ravenclaw: { bg: 'from-blue-900/50 to-indigo-950/50', border: 'border-blue-700', emoji: '🦅' },
  Hufflepuff: { bg: 'from-yellow-600/30 to-yellow-700/30', border: 'border-yellow-500', emoji: '🦡' },
  Slytherin: { bg: 'from-green-900/50 to-green-950/50', border: 'border-green-700', emoji: '🐍' },
};

const classes = [
  { name: 'Potions', professor: 'Prof. Snape', icon: '🧪', color: 'from-emerald-800 to-emerald-900' },
  { name: 'Transfiguration', professor: 'Prof. McGonagall', icon: '✨', color: 'from-purple-800 to-purple-900' },
  { name: 'Defense Against the Dark Arts', professor: 'Prof. Lupin', icon: '🛡️', color: 'from-slate-700 to-slate-800' },
  { name: 'Herbology', professor: 'Prof. Sprout', icon: '🌿', color: 'from-green-700 to-green-800' },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const userId = localStorage.getItem('hogwartsUserId');

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }

    const fetchUser = async () => {
      try {
        const userData = await getUser(userId);
        if (!userData.house || !userData.wand) {
          // User hasn't completed setup
          if (!userData.house) {
            navigate('/sorting');
          } else if (!userData.wand) {
            navigate('/wand');
          }
          return;
        }
        setUser(userData);
      } catch (error) {
        console.error('Failed to fetch user:', error);
        localStorage.removeItem('hogwartsUserId');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId, navigate]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-dark">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-cinzel text-gold">Loading Hogwarts...</p>
        </div>
      </div>
    );
  }

  const houseStyle = houseStyles[user.house] || houseStyles.Gryffindor;

  return (
    <div 
      className="min-h-screen relative"
      style={{
        background: 'linear-gradient(180deg, #0f0a1e 0%, #1a0f2e 50%, #2d1b4e 100%)',
      }}
      data-testid="dashboard-page"
    >
      <MagicalParticles count={20} />

      {/* Header */}
      <header className="relative z-10 border-b border-gold/20 bg-purple-dark/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${houseStyle.bg} ${houseStyle.border} border-2 flex items-center justify-center text-2xl`}>
                {houseStyle.emoji}
              </div>
              <div>
                <h1 className="font-cinzel text-xl text-gold">Welcome, {user.firstName}!</h1>
                <p className="font-crimson text-sm text-gray-400">{user.house} • Year {user.year}</p>
              </div>
            </div>
            
            {/* Stats */}
            <div className="hidden md:flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-gold" />
                <span className="font-crimson text-gold">{user.housePoints} pts</span>
              </div>
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-yellow-400" />
                <span className="font-crimson text-yellow-400">{user.galleons}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Stats */}
      <div className="md:hidden relative z-10 border-b border-gold/20 bg-purple-dark/50 px-4 py-3">
        <div className="flex justify-center gap-8">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-gold" />
            <span className="font-crimson text-gold">{user.housePoints} House Points</span>
          </div>
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-yellow-400" />
            <span className="font-crimson text-yellow-400">{user.galleons} Galleons</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 py-8">
        {/* Classes Section */}
        <section className="mb-12">
          <h2 className="font-cinzel text-2xl text-gold mb-6 flex items-center gap-3">
            <GraduationCap className="w-7 h-7" />
            Today's Classes
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {classes.map((cls) => (
              <Link 
                key={cls.name}
                to={`/class/${encodeURIComponent(cls.name)}`}
                className="glass-card p-6 hover:scale-105 transition-transform duration-300 group"
                data-testid={`class-${cls.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${cls.color} flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform`}>
                  {cls.icon}
                </div>
                <h3 className="font-cinzel text-lg text-gold mb-1">{cls.name}</h3>
                <p className="font-crimson text-gray-400 text-sm mb-3">{cls.professor}</p>
                <p className="font-crimson text-sm text-gray-500">
                  💰 10-30 Galleons | ⭐ 2-10 Points
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mb-12">
          <h2 className="font-cinzel text-2xl text-gold mb-6">Quick Actions</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link 
              to="/cards"
              className="glass-card p-6 flex items-center gap-4 hover:border-gold/50 transition-colors group"
              data-testid="visit-diagon-alley"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center">
                <ShoppingBag className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="font-cinzel text-lg text-gold group-hover:text-glow-gold">Diagon Alley</h3>
                <p className="font-crimson text-gray-400 text-sm">Buy Wizard Cards</p>
              </div>
            </Link>

            <Link 
              to="/collection"
              className="glass-card p-6 flex items-center gap-4 hover:border-gold/50 transition-colors group"
              data-testid="view-collection"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="font-cinzel text-lg text-gold">Collection</h3>
                <p className="font-crimson text-gray-400 text-sm">View Your Cards</p>
              </div>
            </Link>

            <Link 
              to="/leaderboard"
              className="glass-card p-6 flex items-center gap-4 hover:border-gold/50 transition-colors group"
              data-testid="view-leaderboard"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center">
                <Trophy className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="font-cinzel text-lg text-gold">Leaderboard</h3>
                <p className="font-crimson text-gray-400 text-sm">House Cup & Rankings</p>
              </div>
            </Link>
          </div>
        </section>

        {/* Profile Card */}
        <section>
          <h2 className="font-cinzel text-2xl text-gold mb-6 flex items-center gap-3">
            <User className="w-7 h-7" />
            Your Profile
          </h2>
          
          <div className="glass-card p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Basic Info */}
              <div>
                <h3 className="font-cinzel text-lg text-gold mb-4">Student Information</h3>
                <div className="space-y-3 font-crimson">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Name:</span>
                    <span className="text-gray-200">{user.firstName} {user.lastName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">House:</span>
                    <span className="text-gray-200">{houseStyle.emoji} {user.house}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Year:</span>
                    <span className="text-gray-200">{user.year}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Blood Status:</span>
                    <span className="text-gray-200">{user.bloodStatus}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Classes Completed:</span>
                    <span className="text-gray-200">{user.classesCompleted}</span>
                  </div>
                </div>
              </div>

              {/* Wand Info */}
              {user.wand && (
                <div>
                  <h3 className="font-cinzel text-lg text-gold mb-4 flex items-center gap-2">
                    <Wand2 className="w-5 h-5" />
                    Your Wand
                  </h3>
                  <div className="space-y-3 font-crimson">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Wood:</span>
                      <span className="text-gray-200">{user.wand.wood}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Core:</span>
                      <span className="text-gray-200">{user.wand.core}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Length:</span>
                      <span className="text-gray-200">{user.wand.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Flexibility:</span>
                      <span className="text-gray-200">{user.wand.flexibility}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gold/20 bg-purple-dark/80 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center">
          <p className="font-crimson text-gray-500 text-sm">
            "Hogwarts will always be there to welcome you home."
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
