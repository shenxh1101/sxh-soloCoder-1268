import React, { useEffect, useCallback, useRef } from 'react';
import { Music, Guitar, Sparkles } from 'lucide-react';
import { Fretboard } from './components/Fretboard';
import { ScalePanel } from './components/ScalePanel';
import { TuningPanel } from './components/TuningPanel';
import { ChallengeMode } from './components/ChallengeMode';
import { VolumeControl } from './components/VolumeControl';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useAppStore } from './store/useAppStore';
import { PRESET_TUNINGS } from './utils/tunings';
import { PRESET_SCALES } from './utils/scales';
import type { Scale, FretPosition, Note } from './types';

function App() {
  const { 
    customScales, 
    addCustomScale, 
    setCurrentScale, 
    currentScale,
    volume,
    showNoteNames,
    currentTuning,
    setVolume,
    setShowNoteNames,
    setCurrentTuning,
  } = useAppStore();
  
  const [savedCustomScales, setSavedCustomScales] = useLocalStorage<Scale[]>('guitar-custom-scales', []);
  const [savedVolume, setSavedVolume] = useLocalStorage<number>('guitar-volume', 0.5);
  const [savedShowNoteNames, setSavedShowNoteNames] = useLocalStorage<boolean>('guitar-show-notes', true);
  const [savedTuningId, setSavedTuningId] = useLocalStorage<string>('guitar-tuning', 'standard');
  const [savedScaleId, setSavedScaleId] = useLocalStorage<string>('guitar-scale', 'c-major');

  const challengeFretClickRef = useRef<((position: FretPosition, note: Note) => void) | null>(null);

  useEffect(() => {
    if (savedCustomScales.length > 0 && customScales.length === 0) {
      const existingIds = new Set(customScales.map(s => s.id));
      savedCustomScales.forEach(scale => {
        if (!existingIds.has(scale.id)) {
          addCustomScale(scale);
        }
      });
    }
  }, [savedCustomScales, customScales, addCustomScale]);

  useEffect(() => {
    setSavedCustomScales(customScales);
  }, [customScales, setSavedCustomScales]);

  useEffect(() => {
    setVolume(savedVolume);
  }, [savedVolume, setVolume]);

  useEffect(() => {
    setSavedVolume(volume);
  }, [volume, setSavedVolume]);

  useEffect(() => {
    setShowNoteNames(savedShowNoteNames);
  }, [savedShowNoteNames, setShowNoteNames]);

  useEffect(() => {
    setSavedShowNoteNames(showNoteNames);
  }, [showNoteNames, setSavedShowNoteNames]);

  useEffect(() => {
    const tuning = PRESET_TUNINGS.find(t => t.id === savedTuningId);
    if (tuning) {
      setCurrentTuning(tuning);
    }
  }, [savedTuningId, setCurrentTuning]);

  useEffect(() => {
    if (!currentTuning.id.startsWith('custom-')) {
      setSavedTuningId(currentTuning.id);
    }
  }, [currentTuning.id, setSavedTuningId]);

  useEffect(() => {
    const allScales = [...PRESET_SCALES, ...savedCustomScales];
    const scale = allScales.find(s => s.id === savedScaleId);
    if (scale) {
      setCurrentScale(scale);
    }
  }, [savedScaleId, savedCustomScales, setCurrentScale]);

  useEffect(() => {
    if (currentScale) {
      setSavedScaleId(currentScale.id);
    }
  }, [currentScale?.id, setSavedScaleId]);

  const handleFretClick = useCallback((position: FretPosition, note: Note) => {
    if (challengeFretClickRef.current) {
      challengeFretClickRef.current(position, note);
    }
  }, []);

  const setChallengeFretClickHandler = useCallback((handler: ((position: FretPosition, note: Note) => void) | null) => {
    challengeFretClickRef.current = handler;
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900">
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 20%, rgba(251, 191, 36, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(180, 83, 9, 0.3) 0%, transparent 50%)
          `,
        }}
      />
      
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Guitar className="w-10 h-10 text-amber-400" />
            <h1 className="text-4xl md:text-5xl font-serif font-bold bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 bg-clip-text text-transparent">
              吉他指板练习器
            </h1>
            <Sparkles className="w-8 h-8 text-amber-400" />
          </div>
          <p className="text-amber-300/70 text-lg">
            学习指板音符 · 掌握音阶模式 · 挑战你的音乐记忆
          </p>
        </header>

        <div className="mb-8">
          <Fretboard onFretClick={handleFretClick} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <ScalePanel />
            <TuningPanel />
          </div>
          
          <div className="lg:col-span-1">
            <ChallengeMode onFretClick={setChallengeFretClickHandler} />
          </div>
          
          <div className="lg:col-span-1">
            <VolumeControl />
          </div>
        </div>

        <footer className="mt-12 text-center text-amber-400/40 text-sm">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Music className="w-4 h-4" />
            <span>点击指板上的任意位置来演奏音符</span>
          </div>
          <p>使用 Web Audio API 生成正弦波音高 · 数据保存到浏览器本地存储</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
