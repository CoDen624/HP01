import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MagicalParticles } from '../components/MagicalParticles';
import { getHouseLeaderboard, getStudentLeaderboard } from '../services/api';
import { ArrowLeft, Trophy, Crown, Medal } from 'lucide-react';

const houseData = {
  Gryffindor: { emoji: '🦁', color: 'from-red-800 to-red-900', border: 'border-red-600' },
  Ravenclaw: { emoji: '🦅', color: 'from-blue-900 to-indigo-900', border: 'border-blue-600' },
  Hufflepuff: { emoji: '🦡', color: 'from-yellow-500 to-yellow-600', border: 'border-yellow-500' },
  Slytherin: { emoji: '🐍', color: 'from-green-800 to-green-900', border: 'border-green-600' },
};

const Leaderboard = () => {
  const navigate = useNavigate();
  const [houses, setHouses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('houses');

  const userId = localStorage.getItem('hogwartsUserId');

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        const [housesData, studentsData] = await Promise.all([
          getHouseLeaderboard(),
          getStudentLeaderboard(100),
        ]);
        setHouses(housesData.houses);
        setStudents(studentsData.students);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, navigate]);

  const getUserRank = () => {
    const index = students.findIndex(s => s.id === userId);
    return index === -1 ? 'N/A' : index + 1;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-dark">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-cinzel text-gold">Loading Leaderboards...</p>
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
      data-testid="leaderboard-page"
    >
      <MagicalParticles count={15} />

      {/* Header */}
      <header className="relative z-10 border-b border-gold/20 bg-purple-dark/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="text-gray-400 hover:text-gold transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div className="flex items-center gap-3">
              <Trophy className="w-8 h-8 text-gold" />
              <h1 className="font-cinzel text-xl text-gold">Leaderboards</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="relative z-10 border-b border-gold/20 bg-purple-dark/50">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex">
            <button
              onClick={() => setActiveTab('houses')}
              className={`px-6 py-4 font-cinzel transition-colors relative ${
                activeTab === 'houses' ? 'text-gold' : 'text-gray-400 hover:text-gray-200'
              }`}
              data-testid="tab-houses"
            >
              House Cup
              {activeTab === 'houses' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gold" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('students')}
              className={`px-6 py-4 font-cinzel transition-colors relative ${
                activeTab === 'students' ? 'text-gold' : 'text-gray-400 hover:text-gray-200'
              }`}
              data-testid="tab-students"
            >
              Top Students
              {activeTab === 'students' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gold" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        {/* House Cup */}
        {activeTab === 'houses' && (
          <div className="animate-fade-in" data-testid="house-cup-section">
            <div className="text-center mb-8">
              <h2 className="font-cinzel text-3xl text-gold text-glow-gold mb-2">
                House Cup Standings
              </h2>
              <p className="font-crimson text-gray-400">
                Current academic year rankings
              </p>
            </div>

            <div className="space-y-4">
              {houses.map((house, index) => {
                const data = houseData[house.house] || houseData.Gryffindor;
                const maxPoints = houses[0]?.points || 1;
                const percentage = (house.points / maxPoints) * 100;
                
                return (
                  <div 
                    key={house.house}
                    className={`glass-card p-6 border-l-4 ${data.border}`}
                    data-testid={`house-rank-${house.house.toLowerCase()}`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Rank */}
                      <div className="w-12 h-12 flex items-center justify-center">
                        {index === 0 && <Crown className="w-10 h-10 text-yellow-400" />}
                        {index === 1 && <Medal className="w-10 h-10 text-gray-300" />}
                        {index === 2 && <Medal className="w-10 h-10 text-amber-600" />}
                        {index === 3 && <span className="font-cinzel text-2xl text-gray-500">4th</span>}
                      </div>
                      
                      {/* House Info */}
                      <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${data.color} flex items-center justify-center text-3xl`}>
                        {data.emoji}
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="font-cinzel text-xl text-white mb-2">{house.house}</h3>
                        <div className="h-3 bg-purple-dark rounded-full overflow-hidden">
                          <div 
                            className={`h-full bg-gradient-to-r ${data.color}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                      
                      {/* Points */}
                      <div className="text-right">
                        <p className="font-cinzel text-2xl text-gold">{house.points.toLocaleString()}</p>
                        <p className="font-crimson text-gray-500 text-sm">points</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Students Leaderboard */}
        {activeTab === 'students' && (
          <div className="animate-fade-in" data-testid="students-section">
            <div className="text-center mb-8">
              <h2 className="font-cinzel text-3xl text-gold text-glow-gold mb-2">
                Top Students
              </h2>
              <p className="font-crimson text-gray-400">
                Your Rank: #{getUserRank()}
              </p>
            </div>

            <div className="glass-card overflow-hidden">
              <table className="w-full">
                <thead className="bg-purple-royal/30">
                  <tr>
                    <th className="px-4 py-3 text-left font-cinzel text-gold">#</th>
                    <th className="px-4 py-3 text-left font-cinzel text-gold">Student</th>
                    <th className="px-4 py-3 text-left font-cinzel text-gold hidden sm:table-cell">House</th>
                    <th className="px-4 py-3 text-left font-cinzel text-gold hidden sm:table-cell">Year</th>
                    <th className="px-4 py-3 text-right font-cinzel text-gold">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {students.slice(0, 50).map((student, index) => {
                    const data = houseData[student.house] || houseData.Gryffindor;
                    const isCurrentUser = student.id === userId;
                    
                    return (
                      <tr 
                        key={student.id}
                        className={`border-t border-gold/10 ${isCurrentUser ? 'bg-gold/10' : 'hover:bg-purple-royal/20'}`}
                        data-testid={`student-row-${index + 1}`}
                      >
                        <td className="px-4 py-3 font-crimson text-gray-400">
                          {index + 1}
                          {index < 3 && (
                            <span className="ml-1">
                              {index === 0 && '🥇'}
                              {index === 1 && '🥈'}
                              {index === 2 && '🥉'}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-crimson ${isCurrentUser ? 'text-gold' : 'text-gray-200'}`}>
                            {student.firstName}
                            {isCurrentUser && ' (You)'}
                          </span>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell">
                          <span className="text-xl">{data.emoji}</span>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell font-crimson text-gray-400">
                          Year {student.year}
                        </td>
                        <td className="px-4 py-3 text-right font-cinzel text-gold">
                          {student.housePoints}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              
              {students.length === 0 && (
                <div className="text-center py-8">
                  <p className="font-crimson text-gray-400">No students yet</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Leaderboard;
