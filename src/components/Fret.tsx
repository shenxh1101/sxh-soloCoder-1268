import React, { useState } from 'react';
import type { Note, NoteHighlightType, FretPosition } from '../types';
import { getNoteNameWithoutOctave } from '../utils/tunings';

interface FretProps {
  position: FretPosition;
  note: Note;
  highlight: NoteHighlightType;
  showNoteName: boolean;
  isHighlighted: boolean;
  onClick: (position: FretPosition, note: Note) => void;
}

const highlightColors: Record<NoteHighlightType, string> = {
  root: 'bg-amber-400',
  scale: 'bg-emerald-500',
  correct: 'bg-green-400',
  wrong: 'bg-red-500',
  none: 'bg-transparent',
};

const highlightRings: Record<NoteHighlightType, string> = {
  root: 'ring-4 ring-amber-300',
  scale: 'ring-2 ring-emerald-400',
  correct: 'ring-4 ring-green-300',
  wrong: 'ring-4 ring-red-400',
  none: '',
};

export const Fret: React.FC<FretProps> = ({
  position,
  note,
  highlight,
  showNoteName,
  isHighlighted,
  onClick,
}) => {
  const [isPressed, setIsPressed] = useState(false);
  const [showRipple, setShowRipple] = useState(false);

  const handleClick = () => {
    setIsPressed(true);
    setShowRipple(true);
    onClick(position, note);
    setTimeout(() => setIsPressed(false), 150);
    setTimeout(() => setShowRipple(false), 400);
  };

  const fretWidth = position.fret === 0 ? 'w-12' : 'w-16';
  const hasDotMarker = [3, 5, 7, 9, 12].includes(position.fret);
  const isDoubleDot = position.fret === 12;

  return (
    <div
      className={`
        relative flex-shrink-0 ${fretWidth} h-14 flex items-center justify-center
        cursor-pointer transition-all duration-150
        hover:bg-amber-900/20
        ${isPressed ? 'scale-95' : ''}
        ${isHighlighted ? 'bg-amber-200/30' : ''}
      `}
      onClick={handleClick}
    >
      {position.fret > 0 && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-gray-300 via-gray-100 to-gray-300 shadow-sm" />
      )}

      {hasDotMarker && position.string === 2 && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex gap-2">
          {isDoubleDot && (
            <div className="w-3 h-3 rounded-full bg-gray-400/60" />
          )}
          <div className="w-3 h-3 rounded-full bg-gray-400/60" />
        </div>
      )}

      <div
        className={`
          relative z-10 w-10 h-10 rounded-full flex items-center justify-center
          transition-all duration-200
          ${highlight !== 'none' ? `${highlightColors[highlight]} ${highlightRings[highlight]} shadow-lg` : ''}
          ${highlight === 'none' && showNoteName ? 'bg-stone-700/50' : ''}
          ${isPressed ? 'scale-90' : 'hover:scale-110'}
        `}
      >
        {showRipple && (
          <div className="absolute inset-0 rounded-full bg-white/40 animate-ping" />
        )}
        
        {showNoteName && (
          <span className={`
            text-xs font-bold
            ${highlight === 'root' ? 'text-amber-900' : ''}
            ${highlight === 'scale' ? 'text-white' : ''}
            ${highlight === 'correct' ? 'text-green-900' : ''}
            ${highlight === 'wrong' ? 'text-white' : ''}
            ${highlight === 'none' ? 'text-amber-100' : ''}
          `}>
            {getNoteNameWithoutOctave(note.name)}
          </span>
        )}
      </div>
    </div>
  );
};
