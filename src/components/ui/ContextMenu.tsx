'use client';

import React, { useEffect, useRef } from 'react';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';

export function ContextMenu() {
  const { contextMenu, hideContextMenu } = useStore();
  const menuRef = useRef<HTMLDivElement>(null);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        hideContextMenu();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        hideContextMenu();
      }
    };

    if (contextMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [contextMenu, hideContextMenu]);

  if (!contextMenu) return null;

  return (
    <div
      ref={menuRef}
      className="fixed bg-gray-800 border border-gray-600 rounded-lg shadow-xl py-1 min-w-[180px] z-50"
      style={{
        left: contextMenu.x,
        top: contextMenu.y,
      }}
    >
      {contextMenu.items.map((item) => {
        if (item.separator) {
          return (
            <div
              key={item.id}
              className="h-px bg-gray-600 my-1 mx-2"
            />
          );
        }

        return (
          <button
            key={item.id}
            className={cn(
              'w-full flex items-center justify-between px-3 py-2 text-sm',
              'hover:bg-gray-700 transition-colors',
              item.disabled && 'opacity-50 cursor-not-allowed',
              item.danger && 'text-red-400 hover:text-red-300'
            )}
            disabled={item.disabled}
            onClick={() => {
              item.action?.();
              hideContextMenu();
            }}
          >
            <span className={item.danger ? 'text-red-400' : 'text-white'}>
              {item.label}
            </span>
            {item.shortcut && (
              <span className="text-gray-500 text-xs ml-4">{item.shortcut}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
