import React, { useMemo } from 'react';
import { Fret } from './Fret';
import { StringLine } from './StringLine';
import type { FretPosition, Note, NoteHighlightType } from '../types';
import { getFretNote, isNoteInScale, isRootNote } from '../utils/musicTheory';
import { getNoteNameWithoutOctave } from '../utils/tunings';
import { useAppStore } from '../store/useAppStore';
import { useAudioEngine } from '../hooks/useAudioEngine';

interface FretboardProps {
  onFretClick?: (position: FretPosition, note: Note) => void;
}

const MAX_FRETS = 12;

export const Fretboard: React.FC<FretboardProps> = ({ onFretClick }) => {
  const { currentTuning, currentScale, showNoteNames, challenge, highlightedPositions } = useAppStore();
  const { playNote, setVolume } = useAudioEngine();
  const volume = useAppStore(state => state.volume);

  React.useEffect(() => {
    setVolume(volume);
  }, [volume, setVolume]);

  const fretData = useMemo(() => {
    const data: {
      position: FretPosition;
      note: Note;
      highlight: NoteHighlightType;
      isHighlighted: boolean;
    }[][] = [];

    for (let string = 0; string < 6; string++) {
      const stringData: typeof data[0] = [];
      const openNote = currentTuning.stringNotes[string];
      const openNoteName = getNoteNameWithoutOctave(openNote);
      const openNoteOctave = parseInt(openNote.match(/\d+$/)?.[0] || '4', 10);

      for (let fret = 0; fret <= MAX_FRETS; fret++) {
        const position = { string, fret };
        const note = getFretNote(openNoteName, fret, openNoteOctave);
        
        let highlight: NoteHighlightType = 'none';
        let isHighlighted = highlightedPositions.some(
          p => p.string === string && p.fret === fret
        );

        if (challenge.isActive && challenge.showAnswer && challenge.correctPosition) {
          if (challenge.correctPosition.string === string && challenge.correctPosition.fret === fret) {
            highlight = 'correct';
          }
        } else if (currentScale) {
          if (isRootNote(note, currentScale.rootNote)) {
            highlight = 'root';
          } else if (isNoteInScale(note, currentScale.rootNote, currentScale.intervals)) {
            highlight = 'scale';
          }
        }

        stringData.push({ position, note, highlight, isHighlighted });
      }
      data.push(stringData);
    }

    return data;
  }, [currentTuning, currentScale, highlightedPositions, challenge]);

  const handleFretClick = (position: FretPosition, note: Note) => {
    playNote(note.frequency, position.string);
    onFretClick?.(position, note);
  };

  const fretNumbers = Array.from({ length: MAX_FRETS + 1 }, (_, i) => i);

  return (
    <div className="relative overflow-x-auto pb-4">
      <div className="min-w-[900px]">
        <div className="flex mb-2 ml-12">
          {fretNumbers.map(fret => (
            <div 
              key={fret} 
              className={`flex-shrink-0 text-center text-amber-200/70 text-xs font-mono
                ${fret === 0 ? 'w-12' : 'w-16'}
              `}
            >
              {fret > 0 && fret}
            </div>
          ))}
        </div>

        <div className="relative rounded-lg overflow-hidden shadow-2xl">
          <div 
            className="absolute inset-0 opacity-90"
            style={{
              background: `
                linear-gradient(180deg, 
                  #5D4037 0%, 
                  #6D4C41 20%, 
                  #795548 40%, 
                  #6D4C41 60%, 
                  #5D4037 80%, 
                  #4E342E 100%
                )
              `,
            }}
          />
          
          <div 
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  90deg,
                  transparent,
                  transparent 2px,
                  rgba(0,0,0,0.1) 2px,
                  rgba(0,0,0,0.1) 4px
                )
              `,
            }}
          />

          <div className="relative z-10">
            <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-amber-900 via-amber-800 to-transparent z-20" />
            
            {fretData.map((stringData, stringIndex) => (
              <div key={stringIndex} className="flex">
                <StringLine 
                  stringIndex={stringIndex} 
                  openNote={currentTuning.stringNotes[stringIndex]} 
                />
                <div className="flex-1 flex">
                  {stringData.map(({ position, note, highlight, isHighlighted }) => (
                    <Fret
                      key={`${stringIndex}-${position.fret}`}
                      position={position}
                      note={note}
                      highlight={highlight}
                      showNoteName={showNoteNames}
                      isHighlighted={isHighlighted}
                      onClick={handleFretClick}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
