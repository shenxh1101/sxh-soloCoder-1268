import React from 'react';
import { Guitar, ArrowUp, ArrowDown } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { PRESET_TUNINGS, getNoteNameWithoutOctave, transposeTuning } from '../utils/tunings';

export const TuningPanel: React.FC = () => {
  const { currentTuning, setCurrentTuning } = useAppStore();

  const handleTranspose = (semitones: number) => {
    const newStringNotes = transposeTuning(currentTuning.stringNotes, semitones);
    setCurrentTuning({
      ...currentTuning,
      id: `custom-${Date.now()}`,
      name: `${currentTuning.name} (${semitones > 0 ? '+' : ''}${semitones})`,
      stringNotes: newStringNotes,
    });
  };

  return (
    <div className="bg-gradient-to-br from-amber-900/80 to-amber-950/80 backdrop-blur-sm rounded-xl p-6 shadow-xl border border-amber-700/30">
      <div className="flex items-center gap-2 mb-4">
        <Guitar className="w-5 h-5 text-amber-100" />
        <h3 className="text-amber-100 font-serif text-xl font-bold">调弦设置</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-amber-200 text-sm mb-2">选择调弦</label>
          <select
            value={currentTuning.id}
            onChange={(e) => {
              const tuning = PRESET_TUNINGS.find(t => t.id === e.target.value);
              if (tuning) {
                setCurrentTuning(tuning);
              }
            }}
            className="w-full px-4 py-2.5 bg-amber-950/50 border border-amber-700/50 rounded-lg text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            {PRESET_TUNINGS.map(tuning => (
              <option key={tuning.id} value={tuning.id}>
                {tuning.name}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-amber-950/40 rounded-lg p-4 border border-amber-700/30">
          <div className="flex justify-between items-center mb-3">
            <span className="text-amber-200 text-sm">微调</span>
            <div className="flex gap-2">
              <button
                onClick={() => handleTranspose(-1)}
                className="p-2 bg-amber-800/50 hover:bg-amber-700/50 text-amber-200 rounded-lg transition-colors"
                title="降半音"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleTranspose(1)}
                className="p-2 bg-amber-800/50 hover:bg-amber-700/50 text-amber-200 rounded-lg transition-colors"
                title="升半音"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="space-y-2">
            <p className="text-amber-100 font-semibold">{currentTuning.name}</p>
            <div className="flex justify-between">
              {[...currentTuning.stringNotes].reverse().map((note, index) => (
                <div key={index} className="text-center">
                  <span className="text-amber-300/70 text-xs">
                    {6 - index}弦
                  </span>
                  <p className="text-amber-100 font-mono font-bold text-lg">
                    {getNoteNameWithoutOctave(note)}
                    <span className="text-amber-400/70 text-xs">
                      {note.replace(/\D/g, '')}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-amber-300/60 text-xs">
          <p>提示：点击微调按钮可以整体升高或降低所有弦的音高。</p>
        </div>
      </div>
    </div>
  );
};
