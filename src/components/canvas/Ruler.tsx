'use client';

import React, { useMemo } from 'react';

interface RulerProps {
  direction: 'horizontal' | 'vertical';
  zoom: number;
  offset: number;
  length: number;
}

export function Ruler({ direction, zoom, offset, length }: RulerProps) {
  const ticks = useMemo(() => {
    const result: { pos: number; label: string; major: boolean }[] = [];

    // Calculate tick spacing based on zoom level
    let tickSpacing = 100;
    if (zoom < 0.3) tickSpacing = 200;
    if (zoom < 0.5) tickSpacing = 150;
    if (zoom > 1.5) tickSpacing = 50;
    if (zoom > 3) tickSpacing = 25;

    const startPos = Math.floor(-offset / zoom / tickSpacing) * tickSpacing;
    const endPos = Math.ceil((length - offset) / zoom / tickSpacing) * tickSpacing;

    for (let pos = startPos; pos <= endPos; pos += tickSpacing / 5) {
      const screenPos = pos * zoom + offset;
      if (screenPos >= 0 && screenPos <= length) {
        const isMajor = pos % tickSpacing === 0;
        result.push({
          pos: screenPos,
          label: isMajor ? String(Math.round(pos)) : '',
          major: isMajor,
        });
      }
    }

    return result;
  }, [zoom, offset, length]);

  const isHorizontal = direction === 'horizontal';
  const rulerSize = 20;

  return (
    <div
      className={`absolute bg-[#16213E] border-[#0F3460] z-10 ${
        isHorizontal
          ? 'top-0 left-5 right-0 h-5 border-b'
          : 'top-5 left-0 bottom-0 w-5 border-r'
      }`}
      style={{
        [isHorizontal ? 'height' : 'width']: `${rulerSize}px`,
      }}
    >
      <svg
        className="w-full h-full"
        style={{
          overflow: 'visible',
        }}
      >
        {ticks.map((tick, i) => (
          <g key={i}>
            {isHorizontal ? (
              <>
                <line
                  x1={tick.pos}
                  y1={tick.major ? 8 : 14}
                  x2={tick.pos}
                  y2={rulerSize}
                  stroke="#6B7280"
                  strokeWidth={1}
                />
                {tick.label && (
                  <text
                    x={tick.pos + 2}
                    y={8}
                    fontSize={9}
                    fill="#9CA3AF"
                    fontFamily="monospace"
                  >
                    {tick.label}
                  </text>
                )}
              </>
            ) : (
              <>
                <line
                  x1={tick.major ? 8 : 14}
                  y1={tick.pos}
                  x2={rulerSize}
                  y2={tick.pos}
                  stroke="#6B7280"
                  strokeWidth={1}
                />
                {tick.label && (
                  <text
                    x={2}
                    y={tick.pos + 3}
                    fontSize={9}
                    fill="#9CA3AF"
                    fontFamily="monospace"
                    transform={`rotate(-90, 2, ${tick.pos})`}
                  >
                    {tick.label}
                  </text>
                )}
              </>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
