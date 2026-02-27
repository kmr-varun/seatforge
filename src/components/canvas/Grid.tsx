'use client';

import React, { useMemo } from 'react';
import { Group, Line } from 'react-konva';

interface GridProps {
  width: number;
  height: number;
  gridSize: number;
  gridColor: string;
}

export function Grid({ width, height, gridSize, gridColor }: GridProps) {
  const lines = useMemo(() => {
    const result: { points: number[]; key: string }[] = [];

    // Vertical lines
    for (let x = 0; x <= width; x += gridSize) {
      result.push({
        points: [x, 0, x, height],
        key: `v-${x}`,
      });
    }

    // Horizontal lines
    for (let y = 0; y <= height; y += gridSize) {
      result.push({
        points: [0, y, width, y],
        key: `h-${y}`,
      });
    }

    return result;
  }, [width, height, gridSize]);

  return (
    <Group listening={false}>
      {lines.map((line) => (
        <Line
          key={line.key}
          points={line.points}
          stroke={gridColor}
          strokeWidth={0.5}
          opacity={0.3}
        />
      ))}
    </Group>
  );
}
