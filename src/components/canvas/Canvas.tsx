'use client';

import React, { useRef, useCallback, useEffect, useMemo, useState } from 'react';
import { Stage, Layer, Rect, Line, Group, Text } from 'react-konva';
import Konva from 'konva';
import { useStore } from '@/store';
import { SeatNode, ShapeNode, LabelNode, Position, SectionNode } from '@/types';
import { getSeatColor, snapToGrid, rectsIntersect, calculateBoundingBox } from '@/lib/utils';
import { SeatComponent } from './SeatComponent';
import { ShapeComponent } from './ShapeComponent';
import { LabelComponent } from './LabelComponent';
import { SelectionBox } from './SelectionBox';
import { TransformControls } from './TransformControls';
import { Grid } from './Grid';
import { Ruler } from './Ruler';

export function Canvas() {
  const stageRef = useRef<Konva.Stage>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [lastPointerPos, setLastPointerPos] = useState<Position | null>(null);

  const {
    currentVenue,
    activeFloorId,
    selectedNodeIds,
    activeTool,
    zoom,
    panOffset,
    selectionBox,
    isPreviewMode,
    setZoom,
    setPanOffset,
    selectNodes,
    deselectAll,
    setSelectionBox,
    setCursorPosition,
    moveNodes,
    addSeat,
    addSeats,
    addRow,
    addSection,
    pushSnapshot,
    showContextMenu,
    hideContextMenu,
  } = useStore();

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isSpacePressed) {
        setIsSpacePressed(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isSpacePressed]);

  // Get visible seats with viewport culling
  const visibleSeats = useMemo(() => {
    if (!currentVenue) return [];

    const viewportBounds = {
      x: -panOffset.x / zoom - 100,
      y: -panOffset.y / zoom - 100,
      width: dimensions.width / zoom + 200,
      height: dimensions.height / zoom + 200,
    };

    return Object.values(currentVenue.seats).filter((seat) => {
      if (!seat.visible) return false;
      // Check if seat is on active floor
      const section = currentVenue.sections[seat.sectionId];
      if (!section) return true; // Show orphan seats
      if (section.floorId !== activeFloorId) return false;
      // Viewport culling
      return rectsIntersect(viewportBounds, {
        x: seat.x,
        y: seat.y,
        width: seat.width,
        height: seat.height,
      });
    });
  }, [currentVenue, activeFloorId, panOffset, zoom, dimensions]);

  // Get visible shapes
  const visibleShapes = useMemo(() => {
    if (!currentVenue) return [];
    return Object.values(currentVenue.shapes).filter((shape) => shape.visible);
  }, [currentVenue]);

  // Get visible labels
  const visibleLabels = useMemo(() => {
    if (!currentVenue) return [];
    return Object.values(currentVenue.labels).filter((label) => label.visible);
  }, [currentVenue]);

  // Get visible sections for active floor
  const visibleSections = useMemo(() => {
    if (!currentVenue || !activeFloorId) return [];
    return Object.values(currentVenue.sections).filter(
      (section) => section.floorId === activeFloorId && section.visible
    );
  }, [currentVenue, activeFloorId]);

  // Handle wheel zoom
  const handleWheel = useCallback(
    (e: Konva.KonvaEventObject<WheelEvent>) => {
      e.evt.preventDefault();
      const stage = stageRef.current;
      if (!stage) return;

      const scaleBy = 1.05;
      const oldScale = zoom;
      const pointer = stage.getPointerPosition();
      if (!pointer) return;

      const mousePointTo = {
        x: (pointer.x - panOffset.x) / oldScale,
        y: (pointer.y - panOffset.y) / oldScale,
      };

      const direction = e.evt.deltaY > 0 ? -1 : 1;
      const newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;
      const clampedScale = Math.max(0.1, Math.min(5, newScale));

      setZoom(clampedScale);
      setPanOffset({
        x: pointer.x - mousePointTo.x * clampedScale,
        y: pointer.y - mousePointTo.y * clampedScale,
      });
    },
    [zoom, panOffset, setZoom, setPanOffset]
  );

  // Track selection start position
  const selectionStartRef = useRef<Position | null>(null);

  // Handle mouse down
  const handleMouseDown = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = stageRef.current;
      if (!stage) return;

      const pointer = stage.getPointerPosition();
      if (!pointer) return;

      const worldPos = {
        x: (pointer.x - panOffset.x) / zoom,
        y: (pointer.y - panOffset.y) / zoom,
      };

      hideContextMenu();

      // Pan mode with space
      if (isSpacePressed || activeTool === 'pan') {
        setIsPanning(true);
        setLastPointerPos(pointer);
        return;
      }

      // Check if clicking on a node
      const clickedOnNode = e.target !== stage && e.target.parent !== stage;

      if (activeTool === 'select') {
        if (!clickedOnNode) {
          // Start rubber-band selection
          selectionStartRef.current = worldPos;
          setSelectionBox({
            x: worldPos.x,
            y: worldPos.y,
            width: 0,
            height: 0,
          });
          if (!e.evt.shiftKey) {
            deselectAll();
          }
        }
      } else if (activeTool === 'seatStamp' && currentVenue && activeFloorId) {
        // Place a single seat
        const seatType = currentVenue.seatTypes[0];
        let sectionId = Object.values(currentVenue.sections).find(
          (s) => s.floorId === activeFloorId
        )?.nodeId;

        // Create section if none exists
        if (!sectionId) {
          sectionId = useStore.getState().addSection(activeFloorId, {
            floorId: activeFloorId,
            displayName: 'Section 1',
            color: '#3B82F6',
            rowIds: [],
            x: 0,
            y: 0,
            width: currentVenue.canvasSettings.width,
            height: currentVenue.canvasSettings.height,
            rotation: 0,
            visible: true,
            locked: false,
          });
        }

        // Create or get a row
        let rowId = Object.values(currentVenue.rows).find(
          (r) => r.sectionId === sectionId
        )?.nodeId;

        if (!rowId) {
          rowId = useStore.getState().addRow(sectionId, {
            sectionId,
            displayLabel: 'A',
            direction: 'LTR',
            seatSpacing: 5,
            seatIds: [],
            aislePositions: [],
            x: worldPos.x,
            y: worldPos.y,
            width: 0,
            height: seatType?.defaultHeight || 30,
            rotation: 0,
            visible: true,
            locked: false,
          });
        }

        const snappedPos = currentVenue.canvasSettings.snapEnabled
          ? snapToGrid(worldPos, currentVenue.canvasSettings.snapSize)
          : worldPos;

        addSeat(rowId, {
          sectionId,
          rowId,
          displayRow: 'A',
          displayNumber: String(Object.keys(currentVenue.seats).length + 1),
          seatTypeId: seatType?.typeId || 'standard',
          status: 'ACTIVE',
          accessibilityFlags: [],
          basePrice: seatType?.defaultBasePrice || 10,
          currency: currentVenue.meta.currency,
          pricingTierIds: [],
          surcharges: [],
          shape: seatType?.defaultShape || 'ROUNDED',
          x: snappedPos.x,
          y: snappedPos.y,
          width: seatType?.defaultWidth || 30,
          height: seatType?.defaultHeight || 30,
          rotation: 0,
          visible: true,
          locked: false,
        });
        pushSnapshot('Add seat');
      }
    },
    [
      isSpacePressed,
      activeTool,
      zoom,
      panOffset,
      currentVenue,
      activeFloorId,
      deselectAll,
      setSelectionBox,
      hideContextMenu,
      addSeat,
      addSection,
      addRow,
      pushSnapshot,
    ]
  );

  // Handle mouse move
  const handleMouseMove = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = stageRef.current;
      if (!stage) return;

      const pointer = stage.getPointerPosition();
      if (!pointer) return;

      const worldPos = {
        x: (pointer.x - panOffset.x) / zoom,
        y: (pointer.y - panOffset.y) / zoom,
      };

      setCursorPosition(worldPos);

      // Handle panning
      if (isPanning && lastPointerPos) {
        const dx = pointer.x - lastPointerPos.x;
        const dy = pointer.y - lastPointerPos.y;
        setPanOffset({
          x: panOffset.x + dx,
          y: panOffset.y + dy,
        });
        setLastPointerPos(pointer);
        return;
      }

      // Handle selection box
      if (selectionStartRef.current && activeTool === 'select') {
        const start = selectionStartRef.current;
        setSelectionBox({
          x: Math.min(start.x, worldPos.x),
          y: Math.min(start.y, worldPos.y),
          width: Math.abs(worldPos.x - start.x),
          height: Math.abs(worldPos.y - start.y),
        });
      }
    },
    [
      zoom,
      panOffset,
      isPanning,
      lastPointerPos,
      activeTool,
      setCursorPosition,
      setPanOffset,
      setSelectionBox,
    ]
  );

  // Handle mouse up
  const handleMouseUp = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      setIsPanning(false);
      setLastPointerPos(null);

      // Finish selection box
      if (selectionStartRef.current && selectionBox && currentVenue) {
        // Find all seats within selection box
        const selectedIds = Object.values(currentVenue.seats)
          .filter((seat) =>
            rectsIntersect(selectionBox, {
              x: seat.x,
              y: seat.y,
              width: seat.width,
              height: seat.height,
            })
          )
          .map((seat) => seat.nodeId);

        if (selectedIds.length > 0) {
          selectNodes(selectedIds, e.evt.shiftKey);
        }

        selectionStartRef.current = null;
        setSelectionBox(null);
      }
    },
    [selectionBox, currentVenue, selectNodes, setSelectionBox]
  );

  // Handle context menu
  const handleContextMenu = useCallback(
    (e: Konva.KonvaEventObject<PointerEvent>) => {
      e.evt.preventDefault();
      const pointer = stageRef.current?.getPointerPosition();
      if (!pointer) return;

      showContextMenu(pointer.x, pointer.y, [
        {
          id: 'select-all',
          label: 'Select All',
          shortcut: 'Ctrl+A',
          action: () => {
            if (currentVenue) {
              selectNodes(Object.keys(currentVenue.seats));
            }
          },
        },
        { id: 'sep1', label: '', separator: true },
        {
          id: 'paste',
          label: 'Paste',
          shortcut: 'Ctrl+V',
          disabled: true,
        },
        { id: 'sep2', label: '', separator: true },
        {
          id: 'zoom-in',
          label: 'Zoom In',
          shortcut: 'Ctrl++',
          action: () => setZoom(zoom * 1.2),
        },
        {
          id: 'zoom-out',
          label: 'Zoom Out',
          shortcut: 'Ctrl+-',
          action: () => setZoom(zoom / 1.2),
        },
        {
          id: 'zoom-fit',
          label: 'Fit to Screen',
          shortcut: 'Ctrl+0',
          action: () => {
            setZoom(1);
            setPanOffset({ x: 0, y: 0 });
          },
        },
      ]);
    },
    [currentVenue, zoom, selectNodes, setZoom, setPanOffset, showContextMenu]
  );

  // Handle seat click
  const handleSeatClick = useCallback(
    (seatId: string, e: Konva.KonvaEventObject<MouseEvent>) => {
      if (activeTool === 'select') {
        selectNodes([seatId], e.evt.shiftKey);
      }
    },
    [activeTool, selectNodes]
  );

  // Handle seat drag
  const handleSeatDragEnd = useCallback(
    (seatId: string, newPos: Position) => {
      if (currentVenue?.canvasSettings.snapEnabled) {
        const snapped = snapToGrid(newPos, currentVenue.canvasSettings.snapSize);
        useStore.getState().updateSeat(seatId, { x: snapped.x, y: snapped.y });
      } else {
        useStore.getState().updateSeat(seatId, { x: newPos.x, y: newPos.y });
      }
      pushSnapshot('Move seat');
    },
    [currentVenue, pushSnapshot]
  );

  // Cursor style
  const getCursorStyle = () => {
    if (isSpacePressed || isPanning) return 'grab';
    if (activeTool === 'pan') return 'grab';
    if (activeTool === 'seatStamp') return 'crosshair';
    return 'default';
  };

  if (!currentVenue) {
    return (
      <div className="flex items-center justify-center h-full bg-[#1A1A2E] text-gray-400">
        <p>No venue loaded. Create or select a venue to start.</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden bg-[#1A1A2E]"
      style={{ cursor: getCursorStyle() }}
    >
      {/* Rulers */}
      {currentVenue.canvasSettings.showRulers && (
        <>
          <Ruler direction="horizontal" zoom={zoom} offset={panOffset.x} length={dimensions.width} />
          <Ruler direction="vertical" zoom={zoom} offset={panOffset.y} length={dimensions.height} />
        </>
      )}

      <Stage
        ref={stageRef}
        width={dimensions.width}
        height={dimensions.height}
        scaleX={zoom}
        scaleY={zoom}
        x={panOffset.x}
        y={panOffset.y}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onContextMenu={handleContextMenu}
      >
        {/* Background Layer */}
        <Layer>
          <Rect
            x={0}
            y={0}
            width={currentVenue.canvasSettings.width}
            height={currentVenue.canvasSettings.height}
            fill={currentVenue.canvasSettings.backgroundColor}
          />
          {/* Grid */}
          {currentVenue.canvasSettings.showGrid && (
            <Grid
              width={currentVenue.canvasSettings.width}
              height={currentVenue.canvasSettings.height}
              gridSize={currentVenue.canvasSettings.gridSize}
              gridColor={currentVenue.canvasSettings.gridColor}
            />
          )}
        </Layer>

        {/* Shapes Layer */}
        <Layer>
          {visibleShapes.map((shape) => (
            <ShapeComponent
              key={shape.nodeId}
              shape={shape}
              isSelected={selectedNodeIds.includes(shape.nodeId)}
              onClick={(e) => selectNodes([shape.nodeId], e.evt.shiftKey)}
            />
          ))}
        </Layer>

        {/* Sections Layer */}
        <Layer>
          {visibleSections.map((section) => (
            <Group key={section.nodeId}>
              {/* Section background fill */}
              <Rect
                x={section.x}
                y={section.y}
                width={section.width}
                height={section.height}
                fill={section.color}
                opacity={0.08}
                cornerRadius={8}
              />
              {/* Section border */}
              <Rect
                x={section.x}
                y={section.y}
                width={section.width}
                height={section.height}
                stroke={section.color}
                strokeWidth={2}
                cornerRadius={8}
                opacity={0.4}
              />
              {/* Section label */}
              <Text
                x={section.x + 10}
                y={section.y + 10}
                text={section.displayName}
                fontSize={13}
                fill={section.color}
                fontStyle="bold"
                opacity={0.9}
              />
            </Group>
          ))}
        </Layer>

        {/* Seats Layer */}
        <Layer>
          {visibleSeats.map((seat) => (
            <SeatComponent
              key={seat.nodeId}
              seat={seat}
              seatTypes={currentVenue.seatTypes}
              isSelected={selectedNodeIds.includes(seat.nodeId)}
              isPreviewMode={isPreviewMode}
              onClick={handleSeatClick}
              onDragEnd={handleSeatDragEnd}
            />
          ))}
        </Layer>

        {/* Labels Layer */}
        <Layer>
          {visibleLabels.map((label) => (
            <LabelComponent
              key={label.nodeId}
              label={label}
              isSelected={selectedNodeIds.includes(label.nodeId)}
              onClick={(e) => selectNodes([label.nodeId], e.evt.shiftKey)}
            />
          ))}
        </Layer>

        {/* UI Layer */}
        <Layer>
          {/* Selection Box */}
          {selectionBox && (
            <SelectionBox
              x={selectionBox.x}
              y={selectionBox.y}
              width={selectionBox.width}
              height={selectionBox.height}
            />
          )}

          {/* Transform Controls */}
          {selectedNodeIds.length > 0 && !isPreviewMode && (
            <TransformControls
              selectedNodeIds={selectedNodeIds}
              seats={currentVenue.seats}
              shapes={currentVenue.shapes}
              labels={currentVenue.labels}
            />
          )}
        </Layer>
      </Stage>
    </div>
  );
}
