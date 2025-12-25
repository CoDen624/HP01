import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { MagicalParticles } from '../components/MagicalParticles';
import { MagicalButton } from '../components/MagicalButton';
import { getClassQuestions, completeClass } from '../services/api';
import { ArrowLeft, Clock, CheckCircle, XCircle } from 'lucide-react';

const classData = {
  'Potions': { professor: 'Severus Snape', emoji: '🧪', color: 'from-emerald-800 to-emerald-900' },
  'Transfiguration': { professor: 'Minerva McGonagall', emoji: '✨', color: 'from-purple-800 to-purple-900' },
  'Defense Against the Dark Arts': { professor: 'Remus Lupin', emoji: '🛡️', color: 'from-slate-700 to-slate-800' },
  'Herbology': { professor: 'Pomona Sprout', emoji: '🌿', color: 'from-green-700 to-green-800' },
};

const professorComments = {
  perfect: [
    "Outstanding! I didn't expect that from a student your age.",
    "Excellent work! Full marks!",
    "Remarkable! You have real talent.",
  ],
  good: [
    "Well done. You show promise.",
    "Satisfactory performance.",
    "Good effort. Keep practicing.",
  ],
  pass: [
    "You passed... barely.",
    "Adequate, I suppose.",
    "There's room for improvement.",
  ],
  fail: [
    "Disappointing. Study harder.",
    "I expected better.",
    "Perhaps this subject isn't for you.",
  ],
};

const Class = () => {
  const navigate = useNavigate();
  const { className } = useParams();
  const decodedClassName = decodeURIComponent(className);
  
  const [phase, setPhase] = useState('intro'); // intro, quiz, result
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [rewards, setRewards] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(30);

  const userId = localStorage.getItem('hogwartsUserId');
  const classInfo = classData[decodedClassName] || classData['Potions'];

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }

    const fetchQuestions = async () => {
      try {
        const data = await getClassQuestions(decodedClassName);
        setQuestions(data.questions);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch questions:', error);
        navigate('/dashboard');
      }
    };

    fetchQuestions();
  }, [userId, decodedClassName, navigate]);

  // Timer effect
  useEffect(() => {
    if (phase !== 'quiz' || showFeedback) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleAnswer(-1); // Time's up, wrong answer
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, currentQuestion, showFeedback]);

  const handleStartClass = () => {
    setPhase('quiz');
    setTimeLeft(30);
  };

  const handleAnswer = async (answerIndex) => {
    if (showFeedback) return;
    
    setSelectedAnswer(answerIndex);
    setShowFeedback(true);
    
    const isCorrect = answerIndex === questions[currentQuestion].answer;
    if (isCorrect) {
      setScore(score + 1);
    }

    // Wait for feedback then move to next question
    setTimeout(async () => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
        setTimeLeft(30);
      } else {
        // Quiz complete
        const finalScore = isCorrect ? score + 1 : score;
        try {
          const result = await completeClass(userId, decodedClassName, finalScore);
          setRewards(result);
        } catch (error) {
          console.error('Failed to complete class:', error);
          setRewards({ galleons: 0, housePoints: 0 });
        }
        setPhase('result');
      }
    }, 1500);
  };

  const getComment = () => {
    const finalScore = score;
    const maxScore = questions.length;
    
    let category;
    if (finalScore === maxScore) category = 'perfect';
    else if (finalScore >= maxScore * 0.7) category = 'good';
    else if (finalScore >= maxScore * 0.5) category = 'pass';
    else category = 'fail';
    
    const comments = professorComments[category];
    return comments[Math.floor(Math.random() * comments.length)];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-dark">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-cinzel text-gold">Preparing {decodedClassName}...</p>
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
      data-testid="class-page"
    >
      <MagicalParticles count={15} />

      {/* Header */}
      <header className="relative z-10 border-b border-gold/20 bg-purple-dark/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="text-gray-400 hover:text-gold transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${classInfo.color} flex items-center justify-center text-2xl`}>
              {classInfo.emoji}
            </div>
            <div>
              <h1 className="font-cinzel text-xl text-gold">{decodedClassName}</h1>
              <p className="font-crimson text-sm text-gray-400">Professor {classInfo.professor}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        {/* Intro Phase */}
        {phase === 'intro' && (
          <div className="text-center animate-fade-in" data-testid="class-intro">
            <div className={`w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br ${classInfo.color} flex items-center justify-center text-5xl`}>
              {classInfo.emoji}
            </div>
            
            <h2 className="font-cinzel text-3xl text-gold mb-4">{decodedClassName} Class</h2>
            
            <div className="glass-card p-8 max-w-lg mx-auto mb-8">
              <p className="font-crimson text-gray-300 text-lg mb-4">
                Professor {classInfo.professor}: "Welcome to today's lesson..."
              </p>
              <p className="font-crimson text-gray-400 mb-6">
                Answer {questions.length} questions to earn Galleons and House Points.
                You have 30 seconds per question.
              </p>
              
              <div className="flex justify-center gap-8 text-center mb-6">
                <div>
                  <p className="text-2xl mb-1">💰</p>
                  <p className="font-crimson text-gray-400 text-sm">10-30 Galleons</p>
                </div>
                <div>
                  <p className="text-2xl mb-1">⭐</p>
                  <p className="font-crimson text-gray-400 text-sm">2-10 House Points</p>
                </div>
              </div>
            </div>
            
            <MagicalButton onClick={handleStartClass} data-testid="begin-class-btn">
              Begin Class
            </MagicalButton>
          </div>
        )}

        {/* Quiz Phase */}
        {phase === 'quiz' && questions[currentQuestion] && (
          <div className="animate-fade-in" data-testid="class-quiz">
            {/* Progress & Timer */}
            <div className="flex justify-between items-center mb-6">
              <span className="font-crimson text-gray-400">
                Question {currentQuestion + 1} of {questions.length}
              </span>
              <div className={`flex items-center gap-2 ${timeLeft <= 10 ? 'text-red-400' : 'text-gold'}`}>
                <Clock className="w-5 h-5" />
                <span className="font-cinzel">{timeLeft}s</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="progress-magical h-3 mb-8">
              <div 
                className="progress-magical-bar h-full"
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
              />
            </div>

            {/* Question */}
            <div className="glass-card p-8 mb-6">
              <h2 className="font-cinzel text-xl text-gold mb-6 text-center">
                {questions[currentQuestion].question}
              </h2>

              {/* Options */}
              <div className="space-y-4">
                {questions[currentQuestion].options.map((option, index) => {
                  const isCorrect = index === questions[currentQuestion].answer;
                  const isSelected = index === selectedAnswer;
                  
                  let buttonClass = 'w-full text-left p-4 rounded-lg border transition-all duration-300 font-crimson';
                  
                  if (showFeedback) {
                    if (isCorrect) {
                      buttonClass += ' bg-green-800/50 border-green-500 text-green-200';
                    } else if (isSelected && !isCorrect) {
                      buttonClass += ' bg-red-800/50 border-red-500 text-red-200';
                    } else {
                      buttonClass += ' bg-purple-royal/20 border-gold/10 text-gray-500';
                    }
                  } else {
                    buttonClass += ' bg-purple-royal/30 border-gold/20 text-gray-200 hover:border-gold/50 hover:bg-purple-royal/50 cursor-pointer';
                  }

                  return (
                    <button
                      key={index}
                      onClick={() => !showFeedback && handleAnswer(index)}
                      disabled={showFeedback}
                      className={buttonClass}
                      data-testid={`class-option-${index}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="inline-block w-8 h-8 rounded-full bg-gold/20 text-gold text-center leading-8">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="flex-1">{option}</span>
                        {showFeedback && isCorrect && (
                          <CheckCircle className="w-6 h-6 text-green-400" />
                        )}
                        {showFeedback && isSelected && !isCorrect && (
                          <XCircle className="w-6 h-6 text-red-400" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Score */}
            <div className="text-center">
              <span className="font-crimson text-gray-400">
                Current Score: {score}/{currentQuestion + (showFeedback ? 1 : 0)}
              </span>
            </div>
          </div>
        )}

        {/* Result Phase */}
        {phase === 'result' && (
          <div className="text-center animate-fade-in" data-testid="class-result">
            <div className={`w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br ${classInfo.color} flex items-center justify-center text-5xl`}>
              {score >= questions.length * 0.7 ? '🎉' : score >= questions.length * 0.5 ? '👍' : '📚'}
            </div>
            
            <h2 className="font-cinzel text-3xl text-gold mb-4">Class Complete!</h2>
            
            <div className="glass-card p-8 max-w-lg mx-auto mb-8">
              <p className="text-5xl font-cinzel text-gold mb-4">
                {score}/{questions.length}
              </p>
              <p className="font-crimson text-gray-400 mb-6">
                {score === questions.length ? 'Perfect Score!' : 
                 score >= questions.length * 0.7 ? 'Great Job!' :
                 score >= questions.length * 0.5 ? 'You Passed!' : 'Keep Studying!'}
              </p>
              
              {rewards && (
                <div className="flex justify-center gap-8 mb-6">
                  <div className="text-center">
                    <p className="text-3xl mb-1">💰</p>
                    <p className="font-cinzel text-gold text-xl">+{rewards.galleons}</p>
                    <p className="font-crimson text-gray-500 text-sm">Galleons</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl mb-1">⭐</p>
                    <p className="font-cinzel text-gold text-xl">+{rewards.housePoints}</p>
                    <p className="font-crimson text-gray-500 text-sm">House Points</p>
                  </div>
                </div>
              )}
              
              <p className="font-crimson text-gray-300 italic">
                Professor {classInfo.professor}: "{getComment()}"
              </p>
            </div>

            <div className="flex justify-center gap-4">
              <MagicalButton onClick={() => navigate('/dashboard')} data-testid="return-dashboard-btn">
                Return to Hogwarts
              </MagicalButton>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Class;
