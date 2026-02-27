'use client';

import React from 'react';
import { Group, Text, Rect } from 'react-konva';
import Konva from 'konva';
import { LabelNode } from '@/types';

interface LabelComponentProps {
  label: LabelNode;
  isSelected: boolean;
  onClick: (e: Konva.KonvaEventObject<MouseEvent>) => void;
}

export function LabelComponent({ label, isSelected, onClick }: LabelComponentProps) {
  return (
    <Group
      x={label.x}
      y={label.y}
      rotation={label.rotation}
      draggable={!label.locked}
      onClick={onClick}
      onTap={onClick}
    >
      {isSelected && (
        <Rect
          x={-4}
          y={-4}
          width={label.width + 8}
          height={label.height + 8}
          stroke="#FACC15"
          strokeWidth={2}
          dash={[5, 5]}
          fill="transparent"
        />
      )}
      <Text
        text={label.text}
        fontSize={label.fontSize}
        fontFamily={label.fontFamily}
        fill={label.fill}
        align={label.align}
        width={label.width}
        height={label.height}
      />
    </Group>
  );
}
