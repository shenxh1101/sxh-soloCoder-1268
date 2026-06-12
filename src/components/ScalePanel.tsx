import React, { useState } from 'react';
import { Plus, Trash2, Music, X } from 'lucide-react';
import type { Scale } from '../types';
import { useAppStore } from '../store/useAppStore';
import { PRESET_SCALES, validateIntervals, formatIntervals, generateScaleId, SCALE_PATTERNS } from '../utils/scales';
import { getAllNotes } from '../utils/musicTheory';

export const ScalePanel: React.FC = () => {
  const { currentScale, customScales, setCurrentScale, addCustomScale, removeCustomScale } = useAppStore();
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customRoot, setCustomRoot] = useState('C');
  const [customIntervals, setCustomIntervals] = useState('0, 2, 4, 5, 7, 9, 11');
  const [selectedPattern, setSelectedPattern] = useState<string>('');
  const [error, setError] = useState('');

  const allScales = [...PRESET_SCALES, ...customScales];
  const allNotes = getAllNotes();

  const handlePatternSelect = (patternName: string) => {
    const pattern = SCALE_PATTERNS.find(p => p.name === patternName);
    if (pattern) {
      setCustomIntervals(formatIntervals(pattern.intervals));
      setSelectedPattern(patternName);
    }
  };

  const handleSaveScale = () => {
    setError('');
    
    if (!customName.trim()) {
      setError('请输入音阶名称');
      return;
    }

    const intervals = validateIntervals(customIntervals);
    if (!intervals) {
      setError('音程格式不正确，请输入0-11之间的数字，用逗号分隔，且必须包含0');
      return;
    }

    const newScale: Scale = {
      id: generateScaleId(),
      name: customName.trim(),
      intervals,
      rootNote: customRoot,
      isCustom: true,
    };

    addCustomScale(newScale);
    setCurrentScale(newScale);
    setShowCustomForm(false);
    setCustomName('');
    setCustomIntervals('0, 2, 4, 5, 7, 9, 11');
    setSelectedPattern('');
  };

  return (
    <div className="bg-gradient-to-br from-amber-900/80 to-amber-950/80 backdrop-blur-sm rounded-xl p-6 shadow-xl border border-amber-700/30">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-amber-100 font-serif text-xl font-bold flex items-center gap-2">
          <Music className="w-5 h-5" />
          音阶设置
        </h3>
        <button
          onClick={() => setShowCustomForm(!showCustomForm)}
          className="flex items-center gap-1 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm transition-all hover:scale-105"
        >
          {showCustomForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showCustomForm ? '取消' : '自定义音阶'}
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-amber-200 text-sm mb-2">选择音阶</label>
          <select
            value={currentScale?.id || ''}
            onChange={(e) => {
              const scale = allScales.find(s => s.id === e.target.value);
              setCurrentScale(scale || null);
            }}
            className="w-full px-4 py-2.5 bg-amber-950/50 border border-amber-700/50 rounded-lg text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="">-- 不显示音阶 --</option>
            <optgroup label="预设音阶">
              {PRESET_SCALES.map(scale => (
                <option key={scale.id} value={scale.id}>
                  {scale.name}
                </option>
              ))}
            </optgroup>
            {customScales.length > 0 && (
              <optgroup label="自定义音阶">
                {customScales.map(scale => (
                  <option key={scale.id} value={scale.id}>
                    {scale.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        {currentScale && (
          <div className="bg-amber-950/40 rounded-lg p-4 border border-amber-700/30">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-amber-100 font-semibold">{currentScale.name}</p>
                <p className="text-amber-300/70 text-sm mt-1">
                  根音: <span className="text-amber-200 font-mono">{currentScale.rootNote}</span>
                </p>
                <p className="text-amber-300/70 text-sm">
                  音程: <span className="text-amber-200 font-mono">{formatIntervals(currentScale.intervals)}</span>
                </p>
              </div>
              {currentScale.isCustom && (
                <button
                  onClick={() => removeCustomScale(currentScale.id)}
                  className="p-2 text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {showCustomForm && (
          <div className="bg-amber-950/60 rounded-lg p-4 border border-amber-600/40 space-y-4 animate-fadeIn">
            <h4 className="text-amber-100 font-semibold">创建自定义音阶</h4>
            
            <div>
              <label className="block text-amber-200/80 text-sm mb-1">音阶名称</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="例如：我的自定义音阶"
                className="w-full px-3 py-2 bg-amber-900/50 border border-amber-700/50 rounded-lg text-amber-100 placeholder-amber-500/50 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-amber-200/80 text-sm mb-1">根音</label>
              <select
                value={customRoot}
                onChange={(e) => setCustomRoot(e.target.value)}
                className="w-full px-3 py-2 bg-amber-900/50 border border-amber-700/50 rounded-lg text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {allNotes.map(note => (
                  <option key={note} value={note}>{note}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-amber-200/80 text-sm mb-1">音程模式</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {SCALE_PATTERNS.map(pattern => (
                  <button
                    key={pattern.name}
                    onClick={() => handlePatternSelect(pattern.name)}
                    className={`px-2 py-1 text-xs rounded transition-all
                      ${selectedPattern === pattern.name 
                        ? 'bg-amber-500 text-white' 
                        : 'bg-amber-800/50 text-amber-200 hover:bg-amber-700/50'}
                    `}
                  >
                    {pattern.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-amber-200/80 text-sm mb-1">
                音程序列 (0-11，逗号分隔)
              </label>
              <input
                type="text"
                value={customIntervals}
                onChange={(e) => {
                  setCustomIntervals(e.target.value);
                  setSelectedPattern('');
                }}
                placeholder="0, 2, 4, 5, 7, 9, 11"
                className="w-full px-3 py-2 bg-amber-900/50 border border-amber-700/50 rounded-lg text-amber-100 placeholder-amber-500/50 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm">{error}</p>
            )}

            <button
              onClick={handleSaveScale}
              className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white rounded-lg font-semibold transition-all hover:scale-[1.02]"
            >
              保存音阶
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
