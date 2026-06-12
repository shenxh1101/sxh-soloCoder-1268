## 1. 架构设计

```mermaid
graph TD
    UI["React UI层"] --> State["Zustand 状态管理"]
    State --> Audio["Web Audio API 音频引擎"]
    State --> Storage["LocalStorage 本地存储"]
    UI --> Components["组件库"]
    
    subgraph "组件层"
        Components --> Fretboard["吉他指板组件"]
        Components --> ScalePanel["音阶控制面板"]
        Components --> TuningPanel["调弦设置面板"]
        Components --> ChallengeMode["挑战模式组件"]
        Components --> VolumeControl["音量控制"]
    end
    
    subgraph "业务逻辑层"
        Logic["业务逻辑"] --> MusicTheory["音乐理论工具"]
        Logic --> AudioEngine["音频引擎封装"]
        Logic --> ScaleManager["音阶管理器"]
        Logic --> TuningManager["调弦管理器"]
        Logic --> ChallengeEngine["挑战模式引擎"]
    end
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite@5 + TailwindCSS@3 + Zustand@4
- **音频**：原生 Web Audio API（OscillatorNode 生成正弦波）
- **存储**：浏览器 LocalStorage
- **图标**：lucide-react
- **构建工具**：Vite

## 3. 目录结构

```
src/
├── components/
│   ├── Fretboard.tsx        # 吉他指板主组件
│   ├── Fret.tsx             # 单个品位组件
│   ├── StringLine.tsx       # 琴弦组件
│   ├── ScalePanel.tsx       # 音阶控制面板
│   ├── TuningPanel.tsx      # 调弦设置面板
│   ├── ChallengeMode.tsx    # 挑战模式组件
│   └── VolumeControl.tsx    # 音量控制组件
├── hooks/
│   ├── useAudioEngine.ts    # 音频引擎Hook
│   └── useLocalStorage.ts   # 本地存储Hook
├── utils/
│   ├── musicTheory.ts       # 音乐理论工具函数
│   ├── scales.ts            # 预设音阶数据
│   └── tunings.ts           # 预设调弦数据
├── store/
│   └── useAppStore.ts       # Zustand 状态管理
├── types/
│   └── index.ts             # TypeScript 类型定义
├── App.tsx                  # 主应用组件
├── main.tsx                 # 入口文件
└── index.css                # 全局样式
```

## 4. 核心数据类型定义

```typescript
// 音符类型
interface Note {
  name: string;        // 音名，如 'C', 'C#', 'D'
  octave: number;      // 八度
  frequency: number;   // 频率(Hz)
  midiNumber: number;  // MIDI编号
}

// 音阶类型
interface Scale {
  id: string;
  name: string;
  intervals: number[];  // 音程序列，如 [0,2,4,5,7,9,11]
  rootNote: string;     // 根音，如 'C'
  isCustom?: boolean;
}

// 调弦类型
interface Tuning {
  id: string;
  name: string;
  stringNotes: string[];  // 6根弦的空弦音，从低到高
}

// 指板位置
interface FretPosition {
  string: number;   // 弦号 0-5 (从低到高)
  fret: number;     // 品号 0-12
}

// 挑战模式状态
interface ChallengeState {
  isActive: boolean;
  targetNote: Note | null;
  timeLeft: number;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
}
```

## 5. 核心算法

### 5.1 音高计算
- 标准音 A4 = 440Hz
- 半音频率比 = 2^(1/12)
- 任意音符频率 = 440 * 2^((midiNumber - 69) / 12)

### 5.2 指板音符计算
- 每根弦的空弦音对应一个基础MIDI编号
- 每升高一品，MIDI编号+1
- 根据MIDI编号计算音名和频率

### 5.3 音阶匹配
- 计算目标音阶中所有音符与根音的半音差
- 遍历指板上每个位置，计算该位置音符与音阶根音的半音差
- 如果差值在音阶音程序列中，则高亮显示

### 5.4 Web Audio API 发音
- 创建 AudioContext
- 创建 OscillatorNode（type: 'sine'）
- 创建 GainNode 控制音量
- 连接节点：oscillator -> gain -> destination
- 播放：oscillator.start()，设置 gain 淡入淡出避免爆音
- 停止：oscillator.stop()

## 6. 状态管理

使用 Zustand 管理全局状态：
- 当前调弦模式
- 当前选择的音阶
- 自定义音阶列表
- 音量设置
- 挑战模式状态
- 指板显示选项（是否显示音名）
