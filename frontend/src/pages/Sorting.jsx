import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagicalParticles } from '../components/MagicalParticles';
import { MagicalButton } from '../components/MagicalButton';
import { getSortingQuestions, completeSorting } from '../services/api';
import { Progress } from '../components/ui/progress';
import Confetti from '../components/Confetti';

const houseData = {
  Gryffindor: {
    color: 'from-red-800 to-red-900',
    accent: '#d3a625',
    emoji: '🦁',
    description: 'Where dwell the brave at heart. Their daring, nerve, and chivalry set Gryffindors apart.',
  },
  Ravenclaw: {
    color: 'from-blue-900 to-indigo-900',
    accent: '#946b2d',
    emoji: '🦅',
    description: 'Or yet in wise old Ravenclaw, if you have a ready mind. Where those of wit and learning will always find their kind.',
  },
  Hufflepuff: {
    color: 'from-yellow-500 to-yellow-600',
    accent: '#000000',
    emoji: '🦡',
    description: 'You might belong in Hufflepuff, where they are just and loyal. Those patient Hufflepuffs are true and unafraid of toil.',
  },
  Slytherin: {
    color: 'from-green-800 to-green-900',
    accent: '#5d5d5d',
    emoji: '🐍',
    description: 'Or perhaps in Slytherin you will make your real friends. Those cunning folk use any means to achieve their ends.',
  },
};

const hatComments = [
  "Hmm... interesting... very interesting indeed...",
  "I sense great potential within you...",
  "Difficult, very difficult...",
  "There is courage here, yes...",
  "A thirst for knowledge, I see...",
  "Loyalty runs deep in your heart...",
  "Ambition... oh yes, plenty of that...",
  "What a mind you have...",
  "I wonder where to put you...",
];

const Sorting = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('intro'); // intro, questioning, deciding, result
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState({
    gryffindor: 0,
    ravenclaw: 0,
    hufflepuff: 0,
    slytherin: 0,
  });
  const [selectedHouse, setSelectedHouse] = useState(null);
  const [hatComment, setHatComment] = useState('');
  const [loading, setLoading] = useState(true);

  const userId = localStorage.getItem('hogwartsUserId');
  const userName = localStorage.getItem('hogwartsUserName') || 'Student';

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }

    const fetchQuestions = async () => {
      try {
        const data = await getSortingQuestions();
        setQuestions(data.questions);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch questions:', error);
      }
    };

    fetchQuestions();
  }, [userId, navigate]);

  useEffect(() => {
    // Random hat comment between questions
    if (phase === 'questioning' && currentQuestion > 0 && currentQuestion % 5 === 0) {
      setHatComment(hatComments[Math.floor(Math.random() * hatComments.length)]);
      setTimeout(() => setHatComment(''), 3000);
    }
  }, [currentQuestion, phase]);

  const handleStartSorting = () => {
    setPhase('questioning');
    setHatComment(hatComments[0]);
    setTimeout(() => setHatComment(''), 3000);
  };

  const handleAnswer = (option) => {
    const newScores = { ...scores };
    Object.entries(option.scores).forEach(([house, points]) => {
      newScores[house.toLowerCase()] += points;
    });
    setScores(newScores);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Calculate final house
      determineHouse(newScores);
    }
  };

  const determineHouse = async (finalScores) => {
    setPhase('deciding');
    
    // Dramatic pause
    await new Promise(r => setTimeout(r, 2000));
    setHatComment("I've made my decision...");
    await new Promise(r => setTimeout(r, 2000));
    setHatComment("Difficult, VERY difficult...");
    await new Promise(r => setTimeout(r, 2000));
    setHatComment("But I know just where you belong...");
    await new Promise(r => setTimeout(r, 1500));

    // Find highest score
    const sorted = Object.entries(finalScores).sort((a, b) => b[1] - a[1]);
    const house = sorted[0][0].charAt(0).toUpperCase() + sorted[0][0].slice(1);
    
    setSelectedHouse(house);
    setPhase('result');

    // Save to backend
    try {
      await completeSorting(userId, house, finalScores);
      localStorage.setItem('hogwartsHouse', house);
    } catch (error) {
      console.error('Failed to save sorting result:', error);
    }
  };

  const calculatePercentages = () => {
    const total = Object.values(scores).reduce((a, b) => a + b, 0) || 1;
    return {
      Gryffindor: Math.round((scores.gryffindor / total) * 100),
      Ravenclaw: Math.round((scores.ravenclaw / total) * 100),
      Hufflepuff: Math.round((scores.hufflepuff / total) * 100),
      Slytherin: Math.round((scores.slytherin / total) * 100),
    };
  };

  const handleContinue = () => {
    navigate('/wand');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-dark">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-cinzel text-gold">Preparing the Sorting Hat...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #0f0a1e 0%, #1a0f2e 50%, #2d1b4e 100%)',
      }}
      data-testid="sorting-page"
    >
      <MagicalParticles count={30} />
      
      {phase === 'result' && <Confetti house={selectedHouse} />}

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-8">
        {/* Sorting Hat Image */}
        <div className="mb-8 relative">
          <div 
            className={`w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-amber-800 to-amber-950 flex items-center justify-center shadow-2xl ${phase === 'deciding' ? 'animate-pulse' : ''}`}
            style={{
              boxShadow: '0 0 40px rgba(255, 215, 0, 0.3)',
            }}
          >
            <span className="text-6xl md:text-7xl">🎩</span>
          </div>
          {hatComment && (
            <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 w-64 text-center">
              <p className="font-crimson text-gold italic text-sm animate-fade-in">
                "{hatComment}"
              </p>
            </div>
          )}
        </div>

        {/* Intro Phase */}
        {phase === 'intro' && (
          <div className="text-center max-w-lg animate-fade-in" data-testid="sorting-intro">
            <h1 className="font-cinzel text-3xl md:text-4xl text-gold text-glow-gold mb-6">
              The Sorting Ceremony
            </h1>
            <p className="font-crimson text-gray-300 text-lg mb-4">
              Professor McGonagall: "{userName}, please step forward."
            </p>
            <p className="font-crimson text-gray-400 mb-8 italic">
              *You sit on the stool as the Sorting Hat is placed upon your head*
            </p>
            <MagicalButton onClick={handleStartSorting} data-testid="start-sorting-btn">
              Begin Sorting
            </MagicalButton>
          </div>
        )}

        {/* Questioning Phase */}
        {phase === 'questioning' && questions[currentQuestion] && (
          <div className="w-full max-w-2xl animate-fade-in" data-testid="sorting-questions">
            {/* Progress */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="font-crimson text-gray-400">
                  Question {currentQuestion + 1} of {questions.length}
                </span>
                <span className="font-crimson text-gold">
                  {Math.round(((currentQuestion + 1) / questions.length) * 100)}%
                </span>
              </div>
              <div className="progress-magical h-3">
                <div 
                  className="progress-magical-bar h-full"
                  style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question */}
            <div className="glass-card p-8 mb-6">
              <h2 className="font-cinzel text-xl md:text-2xl text-gold mb-6 text-center">
                {questions[currentQuestion].question}
              </h2>

              {/* Options */}
              <div className="space-y-4">
                {questions[currentQuestion].options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswer(option)}
                    className="w-full text-left p-4 rounded-lg bg-purple-royal/30 border border-gold/20 hover:border-gold/50 hover:bg-purple-royal/50 transition-all duration-300 font-crimson text-gray-200 group"
                    data-testid={`sorting-option-${index}`}
                  >
                    <span className="inline-block w-8 h-8 rounded-full bg-gold/20 text-gold text-center leading-8 mr-3 group-hover:bg-gold/40 transition-colors">
                      {String.fromCharCode(65 + index)}
                    </span>
                    {option.text}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Deciding Phase */}
        {phase === 'deciding' && (
          <div className="text-center animate-fade-in" data-testid="sorting-deciding">
            <h2 className="font-cinzel text-2xl text-gold mb-4">The Hat is Deciding...</h2>
            <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        )}

        {/* Result Phase */}
        {phase === 'result' && selectedHouse && (
          <div className="text-center max-w-lg animate-fade-in" data-testid="sorting-result">
            <h1 className="font-cinzel text-4xl md:text-5xl text-gold text-glow-gold mb-2 animate-glow-pulse">
              {selectedHouse.toUpperCase()}!
            </h1>
            <p className="text-6xl mb-6">{houseData[selectedHouse].emoji}</p>
            
            <div className={`rounded-xl p-6 mb-8 bg-gradient-to-br ${houseData[selectedHouse].color}`}>
              <h2 className="font-cinzel text-xl text-white mb-4">
                Welcome to {selectedHouse}!
              </h2>
              <p className="font-crimson text-gray-200 italic">
                {houseData[selectedHouse].description}
              </p>
            </div>

            {/* House DNA */}
            <div className="glass-card p-6 mb-8">
              <h3 className="font-cinzel text-lg text-gold mb-4">Your Hogwarts House DNA</h3>
              <div className="space-y-3">
                {Object.entries(calculatePercentages()).map(([house, percent]) => (
                  <div key={house} className="flex items-center gap-3">
                    <span className="text-xl">{houseData[house].emoji}</span>
                    <span className="font-crimson text-gray-300 w-24">{house}</span>
                    <div className="flex-1 h-3 bg-purple-dark rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${houseData[house].color}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="font-crimson text-gold w-12 text-right">{percent}%</span>
                  </div>
                ))}
              </div>
            </div>

            <MagicalButton onClick={handleContinue} variant="gold" data-testid="continue-wand-btn">
              Continue to Ollivanders
            </MagicalButton>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sorting;
