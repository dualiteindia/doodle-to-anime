import React from 'react';
import { Eraser, Trash2, Undo, Paintbrush } from 'lucide-react';
import { cn } from '../utils/cn';

interface ToolbarProps {
  color: string;
  setColor: (color: string) => void;
  lineWidth: number;
  setLineWidth: (width: number) => void;
  isEraser: boolean;
  setIsEraser: (isEraser: boolean) => void;
  onUndo: () => void;
  onClear: () => void;
  canUndo: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  color,
  setColor,
  lineWidth,
  setLineWidth,
  isEraser,
  setIsEraser,
  onUndo,
  onClear,
  canUndo,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100 w-full max-w-3xl mx-auto mt-4">
      {/* Color Picker */}
      <div className="flex items-center gap-2 group relative">
        <label htmlFor="color-picker" className="sr-only">Color</label>
        <div 
          className="w-10 h-10 rounded-full border-2 border-gray-200 overflow-hidden cursor-pointer shadow-sm hover:scale-105 transition-transform"
          style={{ backgroundColor: isEraser ? '#ffffff' : color }}
        >
          <input
            id="color-picker"
            type="color"
            value={color}
            onChange={(e) => {
              setColor(e.target.value);
              setIsEraser(false);
            }}
            className="opacity-0 w-full h-full cursor-pointer"
            disabled={isEraser}
          />
        </div>
        {isEraser && <span className="text-xs text-gray-400 absolute -bottom-5 left-1">Eraser</span>}
      </div>

      <div className="h-8 w-px bg-gray-200 mx-2" />

      {/* Brush Size */}
      <div className="flex items-center gap-3 flex-1 min-w-[120px]">
        <span className="text-sm font-medium text-gray-500">Size</span>
        <input
          type="range"
          min="1"
          max="50"
          value={lineWidth}
          onChange={(e) => setLineWidth(Number(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
        <span className="text-xs text-gray-400 w-6">{lineWidth}px</span>
      </div>

      <div className="h-8 w-px bg-gray-200 mx-2" />

      {/* Tools */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsEraser(!isEraser)}
          className={cn(
            "p-2 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500",
            isEraser 
              ? "bg-indigo-100 text-indigo-700 shadow-inner" 
              : "hover:bg-gray-100 text-gray-600"
          )}
          title="Eraser"
        >
          <Eraser size={20} />
        </button>

        <button
          onClick={() => setIsEraser(false)}
          className={cn(
            "p-2 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500",
            !isEraser 
              ? "bg-indigo-100 text-indigo-700 shadow-inner" 
              : "hover:bg-gray-100 text-gray-600"
          )}
          title="Brush"
        >
          <Paintbrush size={20} />
        </button>

        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
          title="Undo"
        >
          <Undo size={20} />
        </button>

        <button
          onClick={onClear}
          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-red-500"
          title="Clear Canvas"
        >
          <Trash2 size={20} />
        </button>
      </div>
    </div>
  );
};
