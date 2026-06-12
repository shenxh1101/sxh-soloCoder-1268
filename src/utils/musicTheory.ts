import type { Note, FretPosition } from '../types';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const A4_MIDI = 69;
const A4_FREQ = 440;

export function midiToFrequency(midiNumber: number): number {
  return A4_FREQ * Math.pow(2, (midiNumber - A4_MIDI) / 12);
}

export function midiToNote(midiNumber: number): Note {
  const octave = Math.floor(midiNumber / 12) - 1;
  const noteIndex = midiNumber % 12;
  const name = NOTE_NAMES[noteIndex];
  const frequency = midiToFrequency(midiNumber);
  
  return {
    name,
    octave,
    frequency,
    midiNumber,
  };
}

export function noteNameToMidi(noteName: string, octave: number = 4): number {
  const noteIndex = NOTE_NAMES.indexOf(noteName);
  if (noteIndex === -1) throw new Error(`Invalid note name: ${noteName}`);
  return (octave + 1) * 12 + noteIndex;
}

export function getFretNote(openStringNote: string, fret: number, openOctave: number = 4): Note {
  const openMidi = noteNameToMidi(openStringNote, openOctave);
  const fretMidi = openMidi + fret;
  return midiToNote(fretMidi);
}

export function getNoteNameWithoutOctave(fullName: string): string {
  return fullName.replace(/\d+$/, '');
}

export function getSemitoneDifference(note1: Note, rootName: string): number {
  const rootMidi = noteNameToMidi(rootName, note1.octave);
  let diff = note1.midiNumber - rootMidi;
  while (diff < 0) diff += 12;
  return diff % 12;
}

export function isNoteInScale(note: Note, rootNote: string, intervals: number[]): boolean {
  const semitoneDiff = getSemitoneDifference(note, rootNote);
  return intervals.includes(semitoneDiff);
}

export function isRootNote(note: Note, rootName: string): boolean {
  return getSemitoneDifference(note, rootName) === 0;
}

export function getAllNotes(): string[] {
  return [...NOTE_NAMES];
}

export function getRandomNote(): Note {
  const noteIndex = Math.floor(Math.random() * 12);
  const octave = Math.floor(Math.random() * 3) + 3;
  const midiNumber = (octave + 1) * 12 + noteIndex;
  return midiToNote(midiNumber);
}

export function findNoteOnFretboard(
  targetNote: Note,
  tuning: string[],
  maxFrets: number = 12
): FretPosition[] {
  const positions: FretPosition[] = [];
  
  for (let string = 0; string < tuning.length; string++) {
    const openNote = tuning[string];
    const openNoteName = openNote.replace(/\d+$/, '');
    const openOctave = parseInt(openNote.match(/\d+$/)?.[0] || '4', 10);
    
    for (let fret = 0; fret <= maxFrets; fret++) {
      const note = getFretNote(openNoteName, fret, openOctave);
      if (note.name === targetNote.name && note.octave === targetNote.octave) {
        positions.push({ string, fret });
      }
    }
  }
  
  return positions;
}

export function getRandomFretboardNote(
  tuning: string[],
  maxFrets: number = 12
): { note: Note; position: FretPosition } {
  const string = Math.floor(Math.random() * 6);
  const fret = Math.floor(Math.random() * (maxFrets + 1));
  const openNote = tuning[string];
  const openNoteName = openNote.replace(/\d+$/, '');
  const openOctave = parseInt(openNote.match(/\d+$/)?.[0] || '4', 10);
  const note = getFretNote(openNoteName, fret, openOctave);
  return { note, position: { string, fret } };
}
