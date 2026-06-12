import React, { useEffect, useCallback } from 'react';
import { Play, Square, Target, Trophy, Clock, CheckCircle, XCircle } from 'lucide-react';
import type { FretPosition, Note } from '../types';
import { useAppStore } from '../store/useAppStore';
import { getRandomFretboardNote, findNoteOnFretboard } from '../utils/musicTheory';
import { getNoteNameWithoutOctave } from '../utils/tunings';
import { useAudioEngine } from '../hooks/useAudioEngine';

const CHALLENGE_TIME = 10;

export const ChallengeMode: React.FC<{
  onFretClick: (handler: ((position: FretPosition, note: Note) => void) | null) => void;
}> = ({ onFretClick }) => {
  const { 
    challenge, 
    currentTuning,
    startChallenge, 
    stopChallenge, 
    setTargetNote, 
    setTimeLeft, 
    handleAnswer,
    setShowAnswer,
    nextQuestion,
  } = useAppStore();
  
  const { playNote } = useAudioEngine();

  const generateNewQuestion = useCallback(() => {
    const { note, position } = getRandomFretboardNote(currentTuning.stringNotes, 12);
    setTargetNote(note);
    setShowAnswer(false, position);
  }, [currentTuning, setTargetNote, setShowAnswer]);

  useEffect(() => {
    if (challenge.isActive && !challenge.targetNote) {
      generateNewQuestion();
    }
  }, [challenge.isActive, challenge.targetNote, generateNewQuestion]);

  useEffect(() => {
    if (!challenge.isActive || !challenge.targetNote || challenge.showAnswer) return;

    const timer = setInterval(() => {
      setTimeLeft(challenge.timeLeft - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [challenge.isActive, challenge.targetNote, challenge.timeLeft, challenge.showAnswer, setTimeLeft]);

  useEffect(() => {
    if (challenge.isActive && challenge.timeLeft <= 0 && !challenge.showAnswer) {
      const correctPositions = challenge.targetNote 
        ? findNoteOnFretboard(challenge.targetNote, currentTuning.stringNotes, 12)
        : [];
      
      if (correctPositions.length > 0) {
        handleAnswer(correctPositions[0], false);
        setShowAnswer(true, correctPositions[0]);
        
        setTimeout(() => {
          nextQuestion();
          generateNewQuestion();
        }, 2000);
      }
    }
  }, [challenge.timeLeft, challenge.isActive, challenge.showAnswer, challenge.targetNote, currentTuning, handleAnswer, setShowAnswer, nextQuestion, generateNewQuestion]);

  const handleFretClick = useCallback((position: FretPosition, note: Note) => {
    if (!challenge.isActive || !challenge.targetNote || challenge.showAnswer) return;

    const isCorrect = note.name === challenge.targetNote.name && note.octave === challenge.targetNote.octave;
    
    playNote(note.frequency, position.string);
    handleAnswer(position, isCorrect);

    if (isCorrect) {
      setTimeout(() => {
        nextQuestion();
        generateNewQuestion();
      }, 1000);
    } else {
      const correctPositions = findNoteOnFretboard(challenge.targetNote, currentTuning.stringNotes, 12);
      if (correctPositions.length > 0) {
        setShowAnswer(true, correctPositions[0]);
        
        setTimeout(() => {
          nextQuestion();
          generateNewQuestion();
        }, 2000);
      }
    }
  }, [challenge.isActive, challenge.targetNote, challenge.showAnswer, currentTuning, playNote, handleAnswer, setShowAnswer, nextQuestion, generateNewQuestion]);

  useEffect(() => {
    if (challenge.isActive) {
      onFretClick(handleFretClick);
    } else {
      onFretClick(null);
    }
    return () => {
      onFretClick(null);
    };
  }, [challenge.isActive, handleFretClick, onFretClick]);

  const accuracy = challenge.totalQuestions > 0 
    ? Math.round((challenge.correctAnswers / challenge.totalQuestions) * 100) 
    : 0;

  const progressPercent = (challenge.timeLeft / CHALLENGE_TIME) * 100;
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="bg-gradient-to-br from-amber-900/80 to-amber-950/80 backdrop-blur-sm rounded-xl p-6 shadow-xl border border-amber-700/30">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-amber-100 font-serif text-xl font-bold flex items-center gap-2">
          <Target className="w-5 h-5" />
          随机音符挑战
        </h3>
        {!challenge.isActive ? (
          <button
            onClick={startChallenge}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white rounded-lg font-semibold transition-all hover:scale-105"
          >
            <Play className="w-4 h-4" />
            开始挑战
          </button>
        ) : (
          <button
            onClick={stopChallenge}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 text-white rounded-lg font-semibold transition-all hover:scale-105"
          >
            <Square className="w-4 h-4" />
            结束挑战
          </button>
        )}
      </div>

      {challenge.isActive && challenge.targetNote && (
        <div className="space-y-6">
          <div className="flex items-center justify-center gap-8">
            <div className="relative">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  stroke="#78350f"
                  strokeWidth="6"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  stroke={challenge.timeLeft <= 3 ? '#ef4444' : '#f59e0b'}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Clock className={`w-5 h-5 mb-1 ${challenge.timeLeft <= 3 ? 'text-red-400 animate-pulse' : 'text-amber-300'}`} />
                <span className={`text-2xl font-bold ${challenge.timeLeft <= 3 ? 'text-red-400' : 'text-amber-100'}`}>
                  {challenge.timeLeft}
                </span>
              </div>
            </div>

            <div className="text-center">
              <p className="text-amber-300/70 text-sm mb-2">找到这个音符</p>
              <div className={`
                text-5xl font-bold font-mono
                ${challenge.lastResult === 'correct' ? 'text-green-400 animate-bounce' : ''}
                ${challenge.lastResult === 'wrong' ? 'text-red-400 animate-shake' : ''}
                ${!challenge.lastResult ? 'text-amber-100' : ''}
              `}>
                {getNoteNameWithoutOctave(challenge.targetNote.name)}
                <span className="text-2xl text-amber-400/70">
                  {challenge.targetNote.octave}
                </span>
              </div>
              
              {challenge.lastResult && (
                <div className={`mt-2 flex items-center justify-center gap-1
                  ${challenge.lastResult === 'correct' ? 'text-green-400' : 'text-red-400'}
                `}>
                  {challenge.lastResult === 'correct' ? (
                    <><CheckCircle className="w-4 h-4" /> 正确！+10分</>
                  ) : (
                    <><XCircle className="w-4 h-4" /> 错误！-5分</>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-amber-950/40 rounded-lg p-3 text-center border border-amber-700/30">
              <Trophy className="w-5 h-5 text-amber-400 mx-auto mb-1" />
              <p className="text-2xl font-bold text-amber-100">{challenge.score}</p>
              <p className="text-amber-300/60 text-xs">得分</p>
            </div>
            <div className="bg-amber-950/40 rounded-lg p-3 text-center border border-amber-700/30">
              <Target className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
              <p className="text-2xl font-bold text-amber-100">{challenge.totalQuestions}</p>
              <p className="text-amber-300/60 text-xs">答题数</p>
            </div>
            <div className="bg-amber-950/40 rounded-lg p-3 text-center border border-amber-700/30">
              <CheckCircle className="w-5 h-5 text-blue-400 mx-auto mb-1" />
              <p className="text-2xl font-bold text-amber-100">{accuracy}%</p>
              <p className="text-amber-300/60 text-xs">正确率</p>
            </div>
          </div>

          {challenge.showAnswer && (
            <div className="bg-emerald-900/40 rounded-lg p-3 text-center border border-emerald-600/40 animate-fadeIn">
              <p className="text-emerald-300 text-sm">
                正确位置：{challenge.correctPosition?.string !== undefined 
                  ? `${6 - challenge.correctPosition.string}弦 ${challenge.correctPosition.fret}品`
                  : ''}
              </p>
            </div>
          )}
        </div>
      )}

      {!challenge.isActive && (
        <div className="text-center py-8">
          <Target className="w-12 h-12 text-amber-600/50 mx-auto mb-3" />
          <p className="text-amber-300/60">点击开始按钮，在10秒内点击指板上正确的音符位置</p>
          <p className="text-amber-400/50 text-sm mt-2">答对 +10分，答错 -5分</p>
        </div>
      )}
    </div>
  );
};
