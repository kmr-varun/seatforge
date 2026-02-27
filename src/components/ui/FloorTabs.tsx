'use client';

import React from 'react';
import { Plus, X, Layers } from 'lucide-react';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

export function FloorTabs() {
  const {
    currentVenue,
    activeFloorId,
    setActiveFloor,
    addFloor,
    deleteFloor,
  } = useStore();

  if (!currentVenue) return null;

  const handleAddFloor = () => {
    const floorNumber = currentVenue.floors.length + 1;
    const floorId = addFloor(`Floor ${floorNumber}`);
    setActiveFloor(floorId);
  };

  return (
    <div className="h-10 bg-[#16213E] border-b border-[#0F3460] flex items-center px-2 gap-1">
      {currentVenue.floors
        .sort((a, b) => a.order - b.order)
        .map((floor) => (
          <div
            key={floor.floorId}
            className={cn(
              'group flex items-center gap-2 px-3 py-1.5 rounded-t-lg cursor-pointer transition-all',
              activeFloorId === floor.floorId
                ? 'bg-[#1A1A2E] text-white border-t border-l border-r border-[#0F3460]'
                : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
            )}
            onClick={() => setActiveFloor(floor.floorId)}
          >
            <Layers size={14} />
            <span className="text-sm">{floor.displayName}</span>
            {currentVenue.floors.length > 1 && (
              <button
                className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Delete ${floor.displayName}?`)) {
                    deleteFloor(floor.floorId);
                  }
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>
        ))}

      {/* Add Floor Button */}
      <button
        className="flex items-center gap-1 px-2 py-1.5 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded transition-all"
        onClick={handleAddFloor}
      >
        <Plus size={14} />
        <span className="text-sm">Add Floor</span>
      </button>
    </div>
  );
}
