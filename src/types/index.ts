export interface Note {
  name: string;
  octave: number;
  frequency: number;
  midiNumber: number;
}

export interface Scale {
  id: string;
  name: string;
  intervals: number[];
  rootNote: string;
  isCustom?: boolean;
}

export interface Tuning {
  id: string;
  name: string;
  stringNotes: string[];
}

export interface FretPosition {
  string: number;
  fret: number;
}

export interface ChallengeState {
  isActive: boolean;
  targetNote: Note | null;
  timeLeft: number;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  showAnswer: boolean;
  correctPosition: FretPosition | null;
  lastResult: 'correct' | 'wrong' | null;
}

export type NoteHighlightType = 'root' | 'scale' | 'correct' | 'wrong' | 'none';

export interface FretNoteInfo {
  position: FretPosition;
  note: Note;
  highlight: NoteHighlightType;
}
