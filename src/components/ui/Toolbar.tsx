'use client';

import React from 'react';
import {
  MousePointer2,
  Lasso,
  Circle,
  Grid3X3,
  SquareDashed,
  Type,
  Shapes,
  Hand,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Undo2,
  Redo2,
  Play,
  Download,
  Upload,
  Save,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '@/store';
import { ToolType } from '@/types';
import { cn } from '@/lib/utils';
import * as Tooltip from '@radix-ui/react-tooltip';

interface ToolButtonProps {
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  isActive?: boolean;
  onClick: () => void;
  disabled?: boolean;
}

function ToolButton({ icon, label, shortcut, isActive, onClick, disabled }: ToolButtonProps) {
  return (
    <Tooltip.Provider delayDuration={300}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            className={cn(
              'p-2 rounded-lg transition-all',
              isActive
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:bg-gray-700 hover:text-white',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
            onClick={onClick}
            disabled={disabled}
          >
            {icon}
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            className="bg-gray-900 text-white px-3 py-2 rounded-lg text-sm shadow-lg z-50"
            sideOffset={5}
          >
            <div className="flex items-center gap-2">
              <span>{label}</span>
              {shortcut && (
                <span className="text-gray-400 text-xs bg-gray-800 px-1.5 py-0.5 rounded">
                  {shortcut}
                </span>
              )}
            </div>
            <Tooltip.Arrow className="fill-gray-900" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}

export function Toolbar() {
  const {
    activeTool,
    setActiveTool,
    zoom,
    setZoom,
    setPanOffset,
    isPreviewMode,
    setPreviewMode,
    isDirty,
    saveVenue,
    currentVenue,
    undo,
    redo,
    canUndo,
    canRedo,
    exportLayout,
  } = useStore();

  const handleExport = () => {
    const layout = exportLayout();
    if (layout) {
      const json = JSON.stringify(layout, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${layout.meta.name.toLowerCase().replace(/\s+/g, '-')}-layout.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        try {
          const text = await file.text();
          const layout = JSON.parse(text);
          useStore.getState().importLayout(layout);
        } catch (err) {
          console.error('Failed to import layout:', err);
          alert('Invalid layout file');
        }
      }
    };
    input.click();
  };

  const tools: { type: ToolType; icon: React.ReactNode; label: string; shortcut: string }[] = [
    { type: 'select', icon: <MousePointer2 size={18} />, label: 'Select', shortcut: 'V' },
    { type: 'lasso', icon: <Lasso size={18} />, label: 'Lasso Select', shortcut: 'L' },
    { type: 'seatStamp', icon: <Circle size={18} />, label: 'Seat Stamp', shortcut: 'S' },
    { type: 'rowGenerator', icon: <RotateCcw size={18} />, label: 'Row Generator', shortcut: 'R' },
    { type: 'arcGenerator', icon: <Circle size={18} />, label: 'Arc Generator', shortcut: 'A' },
    { type: 'gridGenerator', icon: <Grid3X3 size={18} />, label: 'Grid Generator', shortcut: 'G' },
    { type: 'sectionFrame', icon: <SquareDashed size={18} />, label: 'Section Frame', shortcut: 'F' },
    { type: 'textLabel', icon: <Type size={18} />, label: 'Text Label', shortcut: 'T' },
    { type: 'shapeTool', icon: <Shapes size={18} />, label: 'Shape Tool', shortcut: 'O' },
    { type: 'pan', icon: <Hand size={18} />, label: 'Pan', shortcut: 'Space' },
  ];

  return (
    <div className="h-12 bg-[#16213E] border-b border-[#0F3460] flex items-center px-4 gap-2">
      {/* Tool Palette */}
      <div className="flex items-center gap-1 border-r border-gray-700 pr-4">
        {tools.map((tool) => (
          <ToolButton
            key={tool.type}
            icon={tool.icon}
            label={tool.label}
            shortcut={tool.shortcut}
            isActive={activeTool === tool.type}
            onClick={() => setActiveTool(tool.type)}
          />
        ))}
      </div>

      {/* Zoom Controls */}
      <div className="flex items-center gap-1 border-r border-gray-700 pr-4">
        <ToolButton
          icon={<ZoomOut size={18} />}
          label="Zoom Out"
          shortcut="Ctrl+-"
          onClick={() => setZoom(zoom / 1.2)}
        />
        <span className="text-gray-400 text-sm w-14 text-center">
          {Math.round(zoom * 100)}%
        </span>
        <ToolButton
          icon={<ZoomIn size={18} />}
          label="Zoom In"
          shortcut="Ctrl++"
          onClick={() => setZoom(zoom * 1.2)}
        />
        <ToolButton
          icon={<Maximize2 size={18} />}
          label="Fit to Screen"
          shortcut="Ctrl+0"
          onClick={() => {
            setZoom(1);
            setPanOffset({ x: 0, y: 0 });
          }}
        />
      </div>

      {/* Undo/Redo */}
      <div className="flex items-center gap-1 border-r border-gray-700 pr-4">
        <ToolButton
          icon={<Undo2 size={18} />}
          label="Undo"
          shortcut="Ctrl+Z"
          onClick={undo}
          disabled={!canUndo()}
        />
        <ToolButton
          icon={<Redo2 size={18} />}
          label="Redo"
          shortcut="Ctrl+Y"
          onClick={redo}
          disabled={!canRedo()}
        />
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Preview & Export */}
      <div className="flex items-center gap-2">
        <ToolButton
          icon={<Play size={18} />}
          label={isPreviewMode ? 'Exit Preview' : 'Preview Mode'}
          isActive={isPreviewMode}
          onClick={() => setPreviewMode(!isPreviewMode)}
        />
        <ToolButton
          icon={<Upload size={18} />}
          label="Import Layout"
          onClick={handleImport}
        />
        <ToolButton
          icon={<Download size={18} />}
          label="Export JSON"
          onClick={handleExport}
          disabled={!currentVenue}
        />
        <button
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
            isDirty
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-700 text-gray-400'
          )}
          onClick={saveVenue}
          disabled={!isDirty}
        >
          <Save size={16} />
          <span className="text-sm">Save</span>
        </button>
      </div>
    </div>
  );
}
