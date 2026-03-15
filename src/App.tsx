import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  EyeOff, 
  Headphones, 
  ChevronRight,
  Loader2,
  Volume2
} from 'lucide-react';
import { generateScenario, generateAudio } from './services/aiService';
import { Scenario, SessionState } from './types';

export default function App() {
  const [state, setState] = useState<SessionState>({
    status: 'idle',
    scenario: null,
    audioUrl: null,
    userAnswer: null,
    showTranscript: false,
  });

  const [loadingMessage, setLoadingMessage] = useState('Preparing your British scenario...');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const loadingMessages = [
    'Brewing a cup of tea...',
    'Finding a quiet spot in London...',
    'Polishing the British accent...',
    'Drafting a workplace conversation...',
    'Setting the scene in a local café...',
    'Getting the transcript ready...'
  ];

  useEffect(() => {
    let messageInterval: NodeJS.Timeout;
    let progressInterval: NodeJS.Timeout;

    if (state.status === 'loading') {
      setLoadingProgress(0);
      let i = 0;
      messageInterval = setInterval(() => {
        setLoadingMessage(loadingMessages[i % loadingMessages.length]);
        i++;
      }, 3000);

      // Simulated progress: move to 90% over 15 seconds
      progressInterval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev < 90) return prev + (90 - prev) * 0.1;
          return prev;
        });
      }, 500);
    } else if (state.status === 'listening') {
      setLoadingProgress(100);
    }

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
    };
  }, [state.status]);

  const startSession = async () => {
    setState(prev => ({ ...prev, status: 'loading', scenario: null, audioUrl: null, userAnswer: null, showTranscript: false }));
    try {
      const scenario = await generateScenario();
      setLoadingProgress(40); // Jump to 40% after text is generated
      const audioUrl = await generateAudio(scenario.transcript);
      setLoadingProgress(100); // Jump to 100% after audio is generated
      
      // Small delay to show 100% before transitioning
      setTimeout(() => {
        setState(prev => ({ ...prev, status: 'listening', scenario, audioUrl }));
      }, 500);
    } catch (error) {
      console.error('Failed to start session:', error);
      setState(prev => ({ ...prev, status: 'idle' }));
      alert('Something went wrong. Please try again.');
    }
  };

  const handleAudioEnd = () => {
    setIsPlaying(false);
    if (state.status === 'listening') {
      setState(prev => ({ ...prev, status: 'questioning' }));
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const replay = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play();
    setIsPlaying(true);
  };

  const handleAnswer = (index: number) => {
    setState(prev => ({ ...prev, userAnswer: index, status: 'finished' }));
  };

  const updateProgress = () => {
    if (!audioRef.current) return;
    const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
    setProgress(p);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#1a1a1a] font-sans selection:bg-emerald-100 selection:text-emerald-900">
      <header className="max-w-4xl mx-auto px-6 py-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
            <Headphones size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">BritListen</h1>
        </div>
        {state.status !== 'idle' && (
          <button 
            onClick={() => setState(prev => ({ ...prev, status: 'idle' }))}
            className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
          >
            Quit Session
          </button>
        )}
      </header>

      <main className="max-w-4xl mx-auto px-6 pb-24">
        <AnimatePresence mode="wait">
          {state.status === 'idle' && (
            <motion.div 
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-20"
            >
              <h2 className="text-5xl font-bold mb-6 tracking-tight leading-tight">
                Master the British Accent <br />
                One Scenario at a Time.
              </h2>
              <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
                Practice your listening skills with AI-generated daily-life and workplace scenarios. 
                Short, effective, and completely distraction-free.
              </p>
              <button 
                onClick={startSession}
                className="group relative inline-flex items-center gap-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                Start Listening
                <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {state.status === 'loading' && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32 max-w-md mx-auto"
            >
              <div className="relative mb-8">
                <Loader2 size={48} className="text-emerald-600 animate-spin" />
                <div className="absolute inset-0 blur-xl bg-emerald-400/20 animate-pulse rounded-full" />
              </div>
              
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-4">
                <motion.div 
                  className="h-full bg-emerald-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${loadingProgress}%` }}
                  transition={{ type: 'spring', stiffness: 50, damping: 20 }}
                />
              </div>
              
              <div className="flex justify-between w-full mb-6">
                <p className="text-sm font-medium text-gray-500 animate-pulse">{loadingMessage}</p>
                <p className="text-sm font-bold text-emerald-600">{Math.round(loadingProgress)}%</p>
              </div>
              
              <p className="text-xs text-gray-400 text-center leading-relaxed">
                Generating high-quality audio can take a few moments. <br />
                Thank you for your patience.
              </p>
            </motion.div>
          )}

          {(state.status === 'listening' || state.status === 'questioning' || state.status === 'finished') && state.scenario && (
            <motion.div 
              key="active"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              {/* Audio Player Card */}
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1 block">Current Scenario</span>
                    <h3 className="text-2xl font-bold">{state.scenario.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <Volume2 size={20} className="text-gray-400" />
                    <span className="text-sm font-medium text-gray-500">British Accent</span>
                  </div>
                </div>

                <div className="flex flex-col gap-6">
                  {/* Progress Bar */}
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-emerald-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ type: 'spring', bounce: 0, duration: 0.1 }}
                    />
                  </div>

                  <div className="flex items-center justify-center gap-6">
                    <button 
                      onClick={replay}
                      className="p-4 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all"
                      title="Replay"
                    >
                      <RotateCcw size={24} />
                    </button>
                    <button 
                      onClick={togglePlay}
                      className="w-20 h-20 bg-emerald-600 text-white rounded-3xl flex items-center justify-center shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all hover:scale-105 active:scale-95"
                    >
                      {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
                    </button>
                    <div className="w-14" /> {/* Spacer for balance */}
                  </div>
                </div>

                {state.audioUrl && (
                  <audio 
                    ref={audioRef}
                    src={state.audioUrl}
                    onTimeUpdate={updateProgress}
                    onEnded={handleAudioEnd}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    autoPlay
                  />
                )}
              </div>

              {/* Question Section */}
              {(state.status === 'questioning' || state.status === 'finished') && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100"
                >
                  <h4 className="text-xl font-bold mb-6">{state.scenario.question.text}</h4>
                  <div className="grid gap-3">
                    {state.scenario.question.options.map((option, idx) => {
                      const isCorrect = idx === state.scenario?.question.correctIndex;
                      const isSelected = state.userAnswer === idx;
                      const showResult = state.status === 'finished';

                      let buttonClass = "w-full text-left p-5 rounded-2xl border-2 transition-all font-medium flex items-center justify-between ";
                      if (showResult) {
                        if (isCorrect) buttonClass += "bg-emerald-50 border-emerald-500 text-emerald-900";
                        else if (isSelected) buttonClass += "bg-red-50 border-red-500 text-red-900";
                        else buttonClass += "bg-gray-50 border-gray-100 text-gray-400";
                      } else {
                        buttonClass += "bg-white border-gray-100 hover:border-emerald-200 hover:bg-emerald-50/30 text-gray-700";
                      }

                      return (
                        <button 
                          key={idx}
                          disabled={showResult}
                          onClick={() => handleAnswer(idx)}
                          className={buttonClass}
                        >
                          {option}
                          {showResult && isCorrect && <CheckCircle2 size={20} className="text-emerald-600" />}
                          {showResult && isSelected && !isCorrect && <XCircle size={20} className="text-red-600" />}
                        </button>
                      );
                    })}
                  </div>

                  {state.status === 'finished' && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-8 pt-8 border-t border-gray-100"
                    >
                      <div className="flex items-start gap-4 mb-8">
                        <div className={`p-2 rounded-lg ${state.userAnswer === state.scenario.question.correctIndex ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {state.userAnswer === state.scenario.question.correctIndex ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                        </div>
                        <div>
                          <p className="font-bold mb-1">
                            {state.userAnswer === state.scenario.question.correctIndex ? 'Brilliant! Correct answer.' : 'Not quite right.'}
                          </p>
                          <p className="text-gray-600 leading-relaxed">{state.scenario.question.explanation}</p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-4">
                        <button 
                          onClick={() => setState(prev => ({ ...prev, showTranscript: !prev.showTranscript }))}
                          className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-gray-100 font-semibold hover:bg-gray-50 transition-all"
                        >
                          {state.showTranscript ? <EyeOff size={20} /> : <Eye size={20} />}
                          {state.showTranscript ? 'Hide Transcript' : 'Show Transcript'}
                        </button>
                        <button 
                          onClick={startSession}
                          className="flex-1 bg-[#1a1a1a] text-white py-4 rounded-2xl font-semibold hover:bg-black transition-all shadow-lg shadow-gray-200"
                        >
                          Next Scenario
                        </button>
                      </div>

                      <AnimatePresence>
                        {state.showTranscript && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="mt-6 p-6 bg-gray-50 rounded-2xl border border-gray-100"
                          >
                            <h5 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Transcript</h5>
                            <p className="text-lg leading-relaxed text-gray-700 italic">
                              "{state.scenario.transcript}"
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-4xl mx-auto px-6 py-12 border-t border-gray-100 text-center">
        <p className="text-sm text-gray-400">
          Powered by Gemini AI • British English Listening Practice
        </p>
      </footer>
    </div>
  );
}
