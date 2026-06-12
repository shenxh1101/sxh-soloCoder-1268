import React from 'react';
import { Volume2, VolumeX, Eye, EyeOff } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const VolumeControl: React.FC = () => {
  const { volume, showNoteNames, setVolume, setShowNoteNames } = useAppStore();

  return (
    <div className="bg-gradient-to-br from-amber-900/80 to-amber-950/80 backdrop-blur-sm rounded-xl p-6 shadow-xl border border-amber-700/30">
      <h3 className="text-amber-100 font-serif text-xl font-bold mb-4">显示与音量</h3>
      
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-amber-200 text-sm flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              音量
            </label>
            <span className="text-amber-300 font-mono text-sm">
              {Math.round(volume * 100)}%
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setVolume(volume === 0 ? 0.5 : 0)}
              className="text-amber-300 hover:text-amber-100 transition-colors"
            >
              {volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="flex-1 h-2 bg-amber-950/50 rounded-lg appearance-none cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-4
                [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-amber-400
                [&::-webkit-slider-thumb]:cursor-pointer
                [&::-webkit-slider-thumb]:hover:bg-amber-300
                [&::-webkit-slider-thumb]:transition-colors
              "
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-amber-200 text-sm flex items-center gap-2">
              <Eye className="w-4 h-4" />
              显示音名
            </label>
            <button
              onClick={() => setShowNoteNames(!showNoteNames)}
              className={`
                relative w-12 h-6 rounded-full transition-colors
                ${showNoteNames ? 'bg-amber-500' : 'bg-amber-900/70'}
              `}
            >
              <div className={`
                absolute top-1 w-4 h-4 rounded-full bg-white transition-transform
                ${showNoteNames ? 'translate-x-7' : 'translate-x-1'}
              `} />
            </button>
          </div>
          <p className="text-amber-400/50 text-xs mt-2">
            {showNoteNames ? <Eye className="w-4 h-4 inline" /> : <EyeOff className="w-4 h-4 inline" />}
            {' '}{showNoteNames ? '音名已显示' : '音名已隐藏'}
          </p>
        </div>

        <div className="pt-4 border-t border-amber-700/30">
          <h4 className="text-amber-200 text-sm font-semibold mb-3">图例说明</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-amber-400 ring-2 ring-amber-300" />
              <span className="text-amber-200">根音</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-emerald-500 ring-2 ring-emerald-400" />
              <span className="text-amber-200">音阶内音</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-green-400 ring-2 ring-green-300" />
              <span className="text-amber-200">正确答案</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
