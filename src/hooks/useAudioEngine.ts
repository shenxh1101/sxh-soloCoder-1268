import { useRef, useCallback, useEffect } from 'react';

interface ActiveOscillator {
  osc: OscillatorNode;
  gain: GainNode;
  startTime: number;
}

export function useAudioEngine() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const activeOscillatorsRef = useRef<Map<string, ActiveOscillator>>(new Map());
  const masterGainRef = useRef<GainNode | null>(null);
  const volumeRef = useRef<number>(0.5);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      masterGainRef.current = audioContextRef.current.createGain();
      masterGainRef.current.gain.value = volumeRef.current;
      masterGainRef.current.connect(audioContextRef.current.destination);
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, []);

  const setVolume = useCallback((volume: number) => {
    volumeRef.current = Math.max(0, Math.min(1, volume));
    if (masterGainRef.current) {
      masterGainRef.current.gain.setTargetAtTime(volumeRef.current, getAudioContext().currentTime, 0.01);
    }
  }, [getAudioContext]);

  const playNote = useCallback((frequency: number, stringIndex: number, duration: number = 2) => {
    const ctx = getAudioContext();
    const key = `${stringIndex}-${frequency}`;
    
    stopNote(stringIndex, frequency);
    
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.3);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(masterGainRef.current!);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
    
    activeOscillatorsRef.current.set(key, {
      osc: oscillator,
      gain: gainNode,
      startTime: ctx.currentTime,
    });
    
    oscillator.onended = () => {
      activeOscillatorsRef.current.delete(key);
    };
  }, [getAudioContext]);

  const stopNote = useCallback((stringIndex: number, frequency: number) => {
    const key = `${stringIndex}-${frequency}`;
    const active = activeOscillatorsRef.current.get(key);
    
    if (active) {
      const ctx = getAudioContext();
      active.gain.gain.cancelScheduledValues(ctx.currentTime);
      active.gain.gain.setValueAtTime(active.gain.gain.value, ctx.currentTime);
      active.gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      
      setTimeout(() => {
        try {
          active.osc.stop();
        } catch (e) {}
        activeOscillatorsRef.current.delete(key);
      }, 100);
    }
  }, [getAudioContext]);

  const stopAll = useCallback(() => {
    const ctx = getAudioContext();
    activeOscillatorsRef.current.forEach((active) => {
      active.gain.gain.cancelScheduledValues(ctx.currentTime);
      active.gain.gain.setValueAtTime(active.gain.gain.value, ctx.currentTime);
      active.gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      
      setTimeout(() => {
        try {
          active.osc.stop();
        } catch (e) {}
      }, 100);
    });
    activeOscillatorsRef.current.clear();
  }, [getAudioContext]);

  useEffect(() => {
    return () => {
      stopAll();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [stopAll]);

  return {
    playNote,
    stopNote,
    stopAll,
    setVolume,
    getAudioContext,
  };
}
