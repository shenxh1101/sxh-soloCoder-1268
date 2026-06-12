import type { Scale } from '../types';

export const PRESET_SCALES: Scale[] = [
  {
    id: 'c-major',
    name: 'C 大调',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    rootNote: 'C',
  },
  {
    id: 'g-major',
    name: 'G 大调',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    rootNote: 'G',
  },
  {
    id: 'd-major',
    name: 'D 大调',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    rootNote: 'D',
  },
  {
    id: 'a-minor',
    name: 'A 小调',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    rootNote: 'A',
  },
  {
    id: 'e-minor',
    name: 'E 小调',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    rootNote: 'E',
  },
  {
    id: 'pentatonic-major',
    name: 'C 大调五声音阶',
    intervals: [0, 2, 4, 7, 9],
    rootNote: 'C',
  },
  {
    id: 'pentatonic-minor',
    name: 'A 小调五声音阶',
    intervals: [0, 3, 5, 7, 10],
    rootNote: 'A',
  },
  {
    id: 'blues',
    name: 'A 布鲁斯音阶',
    intervals: [0, 3, 5, 6, 7, 10],
    rootNote: 'A',
  },
];

export const SCALE_PATTERNS: { name: string; intervals: number[] }[] = [
  { name: '大调 (Ionian)', intervals: [0, 2, 4, 5, 7, 9, 11] },
  { name: '小调 (Aeolian)', intervals: [0, 2, 3, 5, 7, 8, 10] },
  { name: '大调五声音阶', intervals: [0, 2, 4, 7, 9] },
  { name: '小调五声音阶', intervals: [0, 3, 5, 7, 10] },
  { name: '布鲁斯', intervals: [0, 3, 5, 6, 7, 10] },
  { name: '多利亚 (Dorian)', intervals: [0, 2, 3, 5, 7, 9, 10] },
  { name: '弗利几亚 (Phrygian)', intervals: [0, 1, 3, 5, 7, 8, 10] },
  { name: '利底亚 (Lydian)', intervals: [0, 2, 4, 6, 7, 9, 11] },
  { name: '混合利底亚 (Mixolydian)', intervals: [0, 2, 4, 5, 7, 9, 10] },
  { name: '洛克里亚 (Locrian)', intervals: [0, 1, 3, 5, 6, 8, 10] },
];

export function generateScaleId(): string {
  return `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function validateIntervals(input: string): number[] | null {
  const parts = input.split(/[,，\s]+/).filter(s => s.trim() !== '');
  const intervals: number[] = [];
  
  for (const part of parts) {
    const num = parseInt(part.trim(), 10);
    if (isNaN(num) || num < 0 || num > 11) {
      return null;
    }
    intervals.push(num);
  }
  
  if (intervals.length === 0 || !intervals.includes(0)) {
    return null;
  }
  
  return [...new Set(intervals)].sort((a, b) => a - b);
}

export function formatIntervals(intervals: number[]): string {
  return intervals.join(', ');
}
