'use client';

import React, { useCallback, useState } from 'react';
import { Group, Rect, Circle, Text, Line } from 'react-konva';
import Konva from 'konva';
import { SeatNode, SeatType, Position } from '@/types';
import { getSeatColor } from '@/lib/utils';

interface SeatComponentProps {
  seat: SeatNode;
  seatTypes: SeatType[];
  isSelected: boolean;
  isPreviewMode: boolean;
  onClick: (seatId: string, e: Konva.KonvaEventObject<MouseEvent>) => void;
  onDragEnd: (seatId: string, newPos: Position) => void;
}

export function SeatComponent({
  seat,
  seatTypes,
  isSelected,
  isPreviewMode,
  onClick,
  onDragEnd,
}: SeatComponentProps) {
  const [isHovered, setIsHovered] = useState(false);

  const color = getSeatColor(seat, seatTypes, isSelected);
  const isBlocked = seat.status === 'BLOCKED' || seat.status === 'INACTIVE';
  const seatType = seatTypes.find((t) => t.typeId === seat.seatTypeId);

  const handleDragEnd = useCallback(
    (e: Konva.KonvaEventObject<DragEvent>) => {
      if (!seat.locked && !isPreviewMode) {
        onDragEnd(seat.nodeId, { x: e.target.x(), y: e.target.y() });
      }
    },
    [seat.nodeId, seat.locked, isPreviewMode, onDragEnd]
  );

  const handleClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      onClick(seat.nodeId, e);
    },
    [seat.nodeId, onClick]
  );

  // Render seat shape based on type
  const renderShape = () => {
    const commonProps = {
      fill: color,
      stroke: isSelected ? '#FFFFFF' : isHovered ? '#FFFFFF' : 'transparent',
      strokeWidth: isSelected ? 2 : 1,
      shadowColor: isSelected ? '#FACC15' : undefined,
      shadowBlur: isSelected ? 10 : 0,
      opacity: isBlocked ? 0.4 : 1,
    };

    switch (seat.shape) {
      case 'CIRCLE':
        return (
          <Circle
            x={seat.width / 2}
            y={seat.height / 2}
            radius={Math.min(seat.width, seat.height) / 2}
            {...commonProps}
          />
        );
      case 'ROUNDED':
        return (
          <Rect
            width={seat.width}
            height={seat.height}
            cornerRadius={6}
            {...commonProps}
          />
        );
      case 'DIAMOND':
        const points = [
          seat.width / 2, 0,
          seat.width, seat.height / 2,
          seat.width / 2, seat.height,
          0, seat.height / 2,
        ];
        return (
          <Line
            points={points}
            closed
            {...commonProps}
          />
        );
      case 'SQUARE':
      default:
        return (
          <Rect
            width={seat.width}
            height={seat.height}
            cornerRadius={2}
            {...commonProps}
          />
        );
    }
  };

  // Render accessibility indicators
  const renderAccessibilityIndicators = () => {
    const indicators: React.ReactNode[] = [];

    if (seat.accessibilityFlags.includes('WHEELCHAIR')) {
      indicators.push(
        <Text
          key="wheelchair"
          x={2}
          y={2}
          text="♿"
          fontSize={10}
          fill="#FFFFFF"
        />
      );
    }

    return indicators;
  };

  // Render blocked indicator
  const renderBlockedIndicator = () => {
    if (!isBlocked) return null;
    return (
      <>
        <Line
          points={[0, 0, seat.width, seat.height]}
          stroke="#EF4444"
          strokeWidth={2}
        />
        <Line
          points={[seat.width, 0, 0, seat.height]}
          stroke="#EF4444"
          strokeWidth={2}
        />
      </>
    );
  };

  return (
    <Group
      x={seat.x}
      y={seat.y}
      rotation={seat.rotation}
      draggable={!seat.locked && !isPreviewMode}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {renderShape()}

      {/* Seat label (row + number) */}
      <Text
        x={0}
        y={0}
        width={seat.width}
        height={seat.height}
        text={seat.label || seat.displayNumber}
        fontSize={9}
        fill="#FFFFFF"
        fontStyle="bold"
        align="center"
        verticalAlign="middle"
        listening={false}
      />

      {renderAccessibilityIndicators()}
      {renderBlockedIndicator()}

      {/* Hover tooltip in preview mode */}
      {isPreviewMode && isHovered && (
        <Group x={seat.width + 5} y={-10}>
          <Rect
            width={120}
            height={50}
            fill="#16213E"
            cornerRadius={4}
            stroke="#0F3460"
            strokeWidth={1}
          />
          <Text
            x={5}
            y={5}
            text={`Row ${seat.displayRow} - Seat ${seat.displayNumber}`}
            fontSize={10}
            fill="#FFFFFF"
            fontStyle="bold"
          />
          <Text
            x={5}
            y={20}
            text={seatType?.name || 'Standard'}
            fontSize={9}
            fill="#A0A0A0"
          />
          <Text
            x={5}
            y={35}
            text={`$${seat.basePrice.toFixed(2)}`}
            fontSize={11}
            fill="#22C55E"
            fontStyle="bold"
          />
        </Group>
      )}
    </Group>
  );
}
