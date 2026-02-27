'use client';

import React, { useMemo } from 'react';
import { Group, Rect, Circle, Line } from 'react-konva';
import { SeatNode, ShapeNode, LabelNode } from '@/types';
import { calculateBoundingBox } from '@/lib/utils';

interface TransformControlsProps {
  selectedNodeIds: string[];
  seats: Record<string, SeatNode>;
  shapes: Record<string, ShapeNode>;
  labels: Record<string, LabelNode>;
}

export function TransformControls({
  selectedNodeIds,
  seats,
  shapes,
  labels,
}: TransformControlsProps) {
  const bounds = useMemo(() => {
    const positions: { x: number; y: number; width: number; height: number }[] = [];

    selectedNodeIds.forEach((nodeId) => {
      const seat = seats[nodeId];
      if (seat) {
        positions.push({
          x: seat.x,
          y: seat.y,
          width: seat.width,
          height: seat.height,
        });
      }
      const shape = shapes[nodeId];
      if (shape) {
        positions.push({
          x: shape.x,
          y: shape.y,
          width: shape.width,
          height: shape.height,
        });
      }
      const label = labels[nodeId];
      if (label) {
        positions.push({
          x: label.x,
          y: label.y,
          width: label.width,
          height: label.height,
        });
      }
    });

    if (positions.length === 0) {
      return null;
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    positions.forEach((pos) => {
      minX = Math.min(minX, pos.x);
      minY = Math.min(minY, pos.y);
      maxX = Math.max(maxX, pos.x + pos.width);
      maxY = Math.max(maxY, pos.y + pos.height);
    });

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    };
  }, [selectedNodeIds, seats, shapes, labels]);

  if (!bounds) return null;

  const handleSize = 8;
  const padding = 4;

  return (
    <Group listening={false}>
      {/* Selection rectangle */}
      <Rect
        x={bounds.x - padding}
        y={bounds.y - padding}
        width={bounds.width + padding * 2}
        height={bounds.height + padding * 2}
        stroke="#2563EB"
        strokeWidth={1}
        dash={[5, 5]}
        fill="transparent"
      />

      {/* Corner handles */}
      {/* Top-left */}
      <Rect
        x={bounds.x - padding - handleSize / 2}
        y={bounds.y - padding - handleSize / 2}
        width={handleSize}
        height={handleSize}
        fill="#FFFFFF"
        stroke="#2563EB"
        strokeWidth={1}
      />
      {/* Top-right */}
      <Rect
        x={bounds.x + bounds.width + padding - handleSize / 2}
        y={bounds.y - padding - handleSize / 2}
        width={handleSize}
        height={handleSize}
        fill="#FFFFFF"
        stroke="#2563EB"
        strokeWidth={1}
      />
      {/* Bottom-left */}
      <Rect
        x={bounds.x - padding - handleSize / 2}
        y={bounds.y + bounds.height + padding - handleSize / 2}
        width={handleSize}
        height={handleSize}
        fill="#FFFFFF"
        stroke="#2563EB"
        strokeWidth={1}
      />
      {/* Bottom-right */}
      <Rect
        x={bounds.x + bounds.width + padding - handleSize / 2}
        y={bounds.y + bounds.height + padding - handleSize / 2}
        width={handleSize}
        height={handleSize}
        fill="#FFFFFF"
        stroke="#2563EB"
        strokeWidth={1}
      />

      {/* Rotation handle */}
      <Line
        points={[
          bounds.x + bounds.width / 2,
          bounds.y - padding,
          bounds.x + bounds.width / 2,
          bounds.y - padding - 20,
        ]}
        stroke="#2563EB"
        strokeWidth={1}
      />
      <Circle
        x={bounds.x + bounds.width / 2}
        y={bounds.y - padding - 20}
        radius={5}
        fill="#FFFFFF"
        stroke="#2563EB"
        strokeWidth={1}
      />
    </Group>
  );
}
