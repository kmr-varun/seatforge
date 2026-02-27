'use client';

import React from 'react';
import { Rect, Ellipse, Line, Group, Text } from 'react-konva';
import Konva from 'konva';
import { ShapeNode } from '@/types';

interface ShapeComponentProps {
  shape: ShapeNode;
  isSelected: boolean;
  onClick: (e: Konva.KonvaEventObject<MouseEvent>) => void;
}

export function ShapeComponent({ shape, isSelected, onClick }: ShapeComponentProps) {
  const commonProps = {
    fill: shape.fill,
    stroke: isSelected ? '#FACC15' : shape.stroke,
    strokeWidth: isSelected ? shape.strokeWidth + 1 : shape.strokeWidth,
    shadowColor: isSelected ? '#FACC15' : undefined,
    shadowBlur: isSelected ? 10 : 0,
    opacity: shape.locked ? 0.7 : 1,
  };

  const renderShape = () => {
    switch (shape.shapeType) {
      case 'ellipse':
        return (
          <Ellipse
            x={shape.width / 2}
            y={shape.height / 2}
            radiusX={shape.width / 2}
            radiusY={shape.height / 2}
            {...commonProps}
          />
        );
      case 'polygon':
      case 'line':
        return (
          <Line
            points={shape.points || [0, 0, shape.width, shape.height]}
            closed={shape.shapeType === 'polygon'}
            {...commonProps}
          />
        );
      case 'stage':
        return (
          <Group>
            <Rect
              width={shape.width}
              height={shape.height}
              fill="#2A2A4E"
              stroke="#4A4A6E"
              strokeWidth={2}
              cornerRadius={8}
            />
            <Text
              x={0}
              y={shape.height / 2 - 10}
              width={shape.width}
              text="STAGE"
              fontSize={16}
              fill="#FFFFFF"
              fontStyle="bold"
              align="center"
            />
          </Group>
        );
      case 'screen':
        return (
          <Group>
            <Rect
              width={shape.width}
              height={shape.height}
              fill="#1A1A2E"
              stroke="#3B82F6"
              strokeWidth={3}
              cornerRadius={4}
            />
            <Text
              x={0}
              y={shape.height / 2 - 8}
              width={shape.width}
              text="SCREEN"
              fontSize={12}
              fill="#3B82F6"
              align="center"
            />
          </Group>
        );
      case 'field':
        return (
          <Group>
            <Rect
              width={shape.width}
              height={shape.height}
              fill="#22C55E"
              stroke="#16A34A"
              strokeWidth={2}
              cornerRadius={4}
              opacity={0.3}
            />
            {/* Field markings */}
            <Line
              points={[shape.width / 2, 0, shape.width / 2, shape.height]}
              stroke="#16A34A"
              strokeWidth={2}
            />
            <Ellipse
              x={shape.width / 2}
              y={shape.height / 2}
              radiusX={50}
              radiusY={50}
              stroke="#16A34A"
              strokeWidth={2}
            />
          </Group>
        );
      case 'rectangle':
      default:
        return (
          <Rect
            width={shape.width}
            height={shape.height}
            cornerRadius={4}
            {...commonProps}
          />
        );
    }
  };

  return (
    <Group
      x={shape.x}
      y={shape.y}
      rotation={shape.rotation}
      draggable={!shape.locked}
      onClick={onClick}
      onTap={onClick}
    >
      {renderShape()}
    </Group>
  );
}
