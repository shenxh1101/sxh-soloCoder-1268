import React from 'react';

interface StringLineProps {
  stringIndex: number;
  openNote: string;
}

const stringThickness: Record<number, string> = {
  0: 'h-1.5',
  1: 'h-1.25',
  2: 'h-1',
  3: 'h-0.75',
  4: 'h-0.5',
  5: 'h-0.5',
};

const stringColor: Record<number, string> = {
  0: 'bg-gray-500',
  1: 'bg-gray-400',
  2: 'bg-gray-300',
  3: 'bg-gray-200',
  4: 'bg-amber-100',
  5: 'bg-amber-50',
};

export const StringLine: React.FC<StringLineProps> = ({ stringIndex, openNote }) => {
  return (
    <div className="relative flex items-center h-14 group">
      <div className="w-12 flex-shrink-0 flex items-center justify-center pr-2">
        <span className="text-amber-100 font-serif text-sm font-bold">
          {openNote.replace(/\d+$/, '')}
        </span>
      </div>
      
      <div className="flex-1 relative flex items-center">
        <div 
          className={`
            absolute w-full ${stringThickness[stringIndex]} ${stringColor[stringIndex]}
            shadow-sm group-hover:brightness-125 transition-all
          `}
          style={{
            background: stringIndex >= 4 
              ? 'linear-gradient(to bottom, #fef3c7, #fde68a, #fef3c7)'
              : undefined,
          }}
        />
      </div>
    </div>
  );
};
