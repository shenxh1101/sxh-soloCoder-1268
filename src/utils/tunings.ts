import type { Tuning } from '../types';

export const PRESET_TUNINGS: Tuning[] = [
  {
    id: 'standard',
    name: '标准调弦',
    stringNotes: ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'],
  },
  {
    id: 'drop-d',
    name: 'Drop D',
    stringNotes: ['D2', 'A2', 'D3', 'G3', 'B3', 'E4'],
  },
  {
    id: 'drop-c',
    name: 'Drop C',
    stringNotes: ['C2', 'G2', 'C3', 'F3', 'A3', 'D4'],
  },
  {
    id: 'half-step-down',
    name: '降半音',
    stringNotes: ['D#2', 'G#2', 'C#3', 'F#3', 'A#3', 'D#4'],
  },
  {
    id: 'full-step-down',
    name: '降全音',
    stringNotes: ['D2', 'G2', 'C3', 'F3', 'A3', 'D4'],
  },
  {
    id: 'open-g',
    name: 'Open G',
    stringNotes: ['D2', 'G2', 'D3', 'G3', 'B3', 'D4'],
  },
  {
    id: 'open-d',
    name: 'Open D',
    stringNotes: ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'],
  },
  {
    id: 'dadgad',
    name: 'DADGAD',
    stringNotes: ['D2', 'A2', 'D3', 'G3', 'A3', 'D4'],
  },
];

export function getNoteNameWithoutOctave(fullName: string): string {
  return fullName.replace(/\d+$/, '');
}

export function getOctave(fullName: string): number {
  const match = fullName.match(/\d+$/);
  return match ? parseInt(match[0], 10) : 4;
}

export function transposeTuning(tuning: string[], semitones: number): string[] {
  return tuning.map(note => {
    const name = getNoteNameWithoutOctave(note);
    const octave = getOctave(note);
    const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    let index = noteNames.indexOf(name);
    index += semitones;
    let newOctave = octave;
    while (index < 0) {
      index += 12;
      newOctave--;
    }
    while (index >= 12) {
      index -= 12;
      newOctave++;
    }
    return noteNames[index] + newOctave;
  });
}
