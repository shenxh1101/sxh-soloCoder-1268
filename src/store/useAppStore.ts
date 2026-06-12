import { create } from 'zustand';
import type { Scale, Tuning, ChallengeState, FretPosition, Note } from '../types';
import { PRESET_SCALES } from '../utils/scales';
import { PRESET_TUNINGS } from '../utils/tunings';

interface AppState {
  currentTuning: Tuning;
  currentScale: Scale | null;
  customScales: Scale[];
  volume: number;
  showNoteNames: boolean;
  challenge: ChallengeState;
  highlightedPositions: FretPosition[];
  
  setCurrentTuning: (tuning: Tuning) => void;
  setCurrentScale: (scale: Scale | null) => void;
  addCustomScale: (scale: Scale) => void;
  removeCustomScale: (scaleId: string) => void;
  setVolume: (volume: number) => void;
  setShowNoteNames: (show: boolean) => void;
  
  startChallenge: () => void;
  stopChallenge: () => void;
  setTargetNote: (note: Note) => void;
  setTimeLeft: (time: number) => void;
  handleAnswer: (position: FretPosition, isCorrect: boolean) => void;
  setShowAnswer: (show: boolean, correctPosition?: FretPosition) => void;
  nextQuestion: () => void;
  
  setHighlightedPositions: (positions: FretPosition[]) => void;
  clearHighlights: () => void;
}

const initialChallengeState: ChallengeState = {
  isActive: false,
  targetNote: null,
  timeLeft: 10,
  score: 0,
  totalQuestions: 0,
  correctAnswers: 0,
  showAnswer: false,
  correctPosition: null,
  lastResult: null,
};

export const useAppStore = create<AppState>((set, get) => ({
  currentTuning: PRESET_TUNINGS[0],
  currentScale: PRESET_SCALES[0],
  customScales: [],
  volume: 0.5,
  showNoteNames: true,
  challenge: initialChallengeState,
  highlightedPositions: [],

  setCurrentTuning: (tuning) => set({ currentTuning: tuning }),
  setCurrentScale: (scale) => set({ currentScale: scale }),
  
  addCustomScale: (scale) => set((state) => ({
    customScales: [...state.customScales, scale],
  })),
  
  removeCustomScale: (scaleId) => set((state) => {
    const newScales = state.customScales.filter(s => s.id !== scaleId);
    const currentScale = get().currentScale;
    return {
      customScales: newScales,
      currentScale: currentScale?.id === scaleId ? null : currentScale,
    };
  }),
  
  setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }),
  setShowNoteNames: (show) => set({ showNoteNames: show }),

  startChallenge: () => set({
    challenge: {
      ...initialChallengeState,
      isActive: true,
    },
  }),
  
  stopChallenge: () => set({
    challenge: {
      ...get().challenge,
      isActive: false,
    },
    highlightedPositions: [],
  }),
  
  setTargetNote: (note) => set((state) => ({
    challenge: {
      ...state.challenge,
      targetNote: note,
      timeLeft: 10,
      showAnswer: false,
      correctPosition: null,
      lastResult: null,
    },
  })),
  
  setTimeLeft: (time) => set((state) => ({
    challenge: {
      ...state.challenge,
      timeLeft: Math.max(0, time),
    },
  })),
  
  handleAnswer: (position, isCorrect) => set((state) => ({
    challenge: {
      ...state.challenge,
      score: state.challenge.score + (isCorrect ? 10 : -5),
      totalQuestions: state.challenge.totalQuestions + 1,
      correctAnswers: state.challenge.correctAnswers + (isCorrect ? 1 : 0),
      lastResult: isCorrect ? 'correct' : 'wrong',
    },
    highlightedPositions: isCorrect ? [position] : get().highlightedPositions,
  })),
  
  setShowAnswer: (show, correctPosition) => set((state) => ({
    challenge: {
      ...state.challenge,
      showAnswer: show,
      correctPosition: correctPosition || state.challenge.correctPosition,
    },
    highlightedPositions: show && correctPosition ? [correctPosition] : [],
  })),
  
  nextQuestion: () => set((state) => ({
    challenge: {
      ...state.challenge,
      targetNote: null,
      timeLeft: 10,
      showAnswer: false,
      correctPosition: null,
      lastResult: null,
    },
    highlightedPositions: [],
  })),

  setHighlightedPositions: (positions) => set({ highlightedPositions: positions }),
  clearHighlights: () => set({ highlightedPositions: [] }),
}));
