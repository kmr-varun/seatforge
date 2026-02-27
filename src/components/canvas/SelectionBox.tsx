'use client';

import React from 'react';
import { Rect } from 'react-konva';

interface SelectionBoxProps {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function SelectionBox({ x, y, width, height }: SelectionBoxProps) {
  return (
    <Rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill="rgba(37, 99, 235, 0.2)"
      stroke="#2563EB"
      strokeWidth={1}
      dash={[5, 5]}
      listening={false}
    />
  );
}
