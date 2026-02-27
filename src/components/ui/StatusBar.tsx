'use client';

import React from 'react';
import { useStore } from '@/store';

export function StatusBar() {
  const {
    currentVenue,
    zoom,
    cursorPosition,
    selectedNodeIds,
    isDirty,
  } = useStore();

  if (!currentVenue) return null;

  const seatCount = Object.keys(currentVenue.seats).length;

  return (
    <div className="h-6 bg-[#16213E] border-t border-[#0F3460] flex items-center px-4 text-xs text-gray-400 gap-4">
      {/* Cursor Position */}
      <div className="flex items-center gap-2">
        <span>X: {Math.round(cursorPosition.x)}</span>
        <span>Y: {Math.round(cursorPosition.y)}</span>
      </div>

      <div className="w-px h-4 bg-gray-600" />

      {/* Zoom */}
      <div>
        Zoom: {Math.round(zoom * 100)}%
      </div>

      <div className="w-px h-4 bg-gray-600" />

      {/* Selection */}
      <div>
        Selected: {selectedNodeIds.length}
      </div>

      <div className="w-px h-4 bg-gray-600" />

      {/* Total Seats */}
      <div>
        Total Seats: {seatCount}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Canvas Size */}
      <div>
        Canvas: {currentVenue.canvasSettings.width} × {currentVenue.canvasSettings.height}
      </div>

      <div className="w-px h-4 bg-gray-600" />

      {/* Save Status */}
      <div className={isDirty ? 'text-yellow-500' : 'text-green-500'}>
        {isDirty ? 'Unsaved changes' : 'Saved'}
      </div>
    </div>
  );
}
