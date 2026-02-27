'use client';

import React, { useState } from 'react';
import { useStore } from '@/store';
import { v4 as uuidv4 } from 'uuid';
import {
  calculateStraightRowPositions,
  calculateArcRowPositions,
  calculateGridPositions,
  generateRowLabel,
} from '@/lib/utils';
import * as Dialog from '@radix-ui/react-dialog';
import * as Tabs from '@radix-ui/react-tabs';
import { X, Grid3X3, ArrowRight, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GeneratorPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GeneratorPanel({ open, onOpenChange }: GeneratorPanelProps) {
  const {
    currentVenue,
    activeFloorId,
    addSection,
    addRow,
    addSeats,
    pushSnapshot,
  } = useStore();

  // Row generator state
  const [rowConfig, setRowConfig] = useState({
    startX: 100,
    startY: 100,
    endX: 500,
    endY: 100,
    seatCount: 10,
    rowLabel: 'A',
    startNumber: 1,
    direction: 'LTR' as 'LTR' | 'RTL',
  });

  // Arc generator state
  const [arcConfig, setArcConfig] = useState({
    centerX: 400,
    centerY: 600,
    radius: 300,
    startAngle: -60,
    endAngle: 60,
    seatCount: 15,
    rowLabel: 'A',
    startNumber: 1,
  });

  // Grid generator state
  const [gridConfig, setGridConfig] = useState({
    startX: 100,
    startY: 100,
    rows: 5,
    cols: 10,
    seatWidth: 30,
    seatHeight: 30,
    hGap: 5,
    vGap: 10,
    rowLabelStart: 0,
    startNumber: 1,
    skipI: true,
  });

  const generateRow = () => {
    if (!currentVenue || !activeFloorId) return;

    const seatType = currentVenue.seatTypes[0];
    const seatWidth = seatType?.defaultWidth || 30;
    const seatHeight = seatType?.defaultHeight || 30;

    // Get or create section
    let sectionId = Object.values(currentVenue.sections).find(
      (s) => s.floorId === activeFloorId
    )?.nodeId;

    if (!sectionId) {
      sectionId = addSection(activeFloorId, {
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

    // Create row
    const rowId = addRow(sectionId, {
      sectionId,
      displayLabel: rowConfig.rowLabel,
      direction: rowConfig.direction,
      seatSpacing: 5,
      seatIds: [],
      aislePositions: [],
      x: rowConfig.startX,
      y: rowConfig.startY,
      width: Math.abs(rowConfig.endX - rowConfig.startX),
      height: seatHeight,
      rotation: 0,
      visible: true,
      locked: false,
    });

    // Calculate positions
    const positions = calculateStraightRowPositions(
      rowConfig.startX,
      rowConfig.startY,
      rowConfig.endX,
      rowConfig.endY,
      rowConfig.seatCount,
      seatWidth,
      seatHeight,
      5
    );

    // Create seats
    const seats = positions.map((pos, index) => ({
      sectionId,
      rowId,
      displayRow: rowConfig.rowLabel,
      displayNumber: String(
        rowConfig.direction === 'LTR'
          ? rowConfig.startNumber + index
          : rowConfig.startNumber + rowConfig.seatCount - 1 - index
      ),
      seatTypeId: seatType?.typeId || 'standard',
      status: 'ACTIVE' as const,
      accessibilityFlags: [],
      basePrice: seatType?.defaultBasePrice || 10,
      currency: currentVenue.meta.currency,
      pricingTierIds: [],
      surcharges: [],
      shape: seatType?.defaultShape || 'ROUNDED',
      x: pos.x - seatWidth / 2,
      y: pos.y - seatHeight / 2,
      width: seatWidth,
      height: seatHeight,
      rotation: 0,
      visible: true,
      locked: false,
    }));

    addSeats(seats);
    onOpenChange(false);
  };

  const generateArc = () => {
    if (!currentVenue || !activeFloorId) return;

    const seatType = currentVenue.seatTypes[0];
    const seatWidth = seatType?.defaultWidth || 30;
    const seatHeight = seatType?.defaultHeight || 30;

    // Get or create section
    let sectionId = Object.values(currentVenue.sections).find(
      (s) => s.floorId === activeFloorId
    )?.nodeId;

    if (!sectionId) {
      sectionId = addSection(activeFloorId, {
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

    // Create row
    const rowId = addRow(sectionId, {
      sectionId,
      displayLabel: arcConfig.rowLabel,
      direction: 'LTR',
      seatSpacing: 5,
      curveRadius: arcConfig.radius,
      curveCenter: { x: arcConfig.centerX, y: arcConfig.centerY },
      seatIds: [],
      aislePositions: [],
      x: arcConfig.centerX - arcConfig.radius,
      y: arcConfig.centerY - arcConfig.radius,
      width: arcConfig.radius * 2,
      height: arcConfig.radius * 2,
      rotation: 0,
      visible: true,
      locked: false,
    });

    // Calculate positions
    const positions = calculateArcRowPositions(
      arcConfig.centerX,
      arcConfig.centerY,
      arcConfig.radius,
      arcConfig.startAngle - 90, // Adjust to have 0 at top
      arcConfig.endAngle - 90,
      arcConfig.seatCount
    );

    // Create seats
    const seats = positions.map((item, index) => ({
      sectionId,
      rowId,
      displayRow: arcConfig.rowLabel,
      displayNumber: String(arcConfig.startNumber + index),
      seatTypeId: seatType?.typeId || 'standard',
      status: 'ACTIVE' as const,
      accessibilityFlags: [],
      basePrice: seatType?.defaultBasePrice || 10,
      currency: currentVenue.meta.currency,
      pricingTierIds: [],
      surcharges: [],
      shape: seatType?.defaultShape || 'ROUNDED',
      x: item.position.x - seatWidth / 2,
      y: item.position.y - seatHeight / 2,
      width: seatWidth,
      height: seatHeight,
      rotation: item.rotation,
      visible: true,
      locked: false,
    }));

    addSeats(seats);
    onOpenChange(false);
  };

  const generateGrid = () => {
    if (!currentVenue || !activeFloorId) return;

    const seatType = currentVenue.seatTypes[0];

    // Get or create section
    let sectionId = Object.values(currentVenue.sections).find(
      (s) => s.floorId === activeFloorId
    )?.nodeId;

    if (!sectionId) {
      sectionId = addSection(activeFloorId, {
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

    // Calculate grid positions
    const grid = calculateGridPositions(
      gridConfig.startX,
      gridConfig.startY,
      gridConfig.rows,
      gridConfig.cols,
      gridConfig.seatWidth,
      gridConfig.seatHeight,
      gridConfig.hGap,
      gridConfig.vGap
    );

    // Create rows and seats
    const allSeats: any[] = [];

    grid.forEach((rowPositions, rowIndex) => {
      const rowLabel = generateRowLabel(gridConfig.rowLabelStart + rowIndex, gridConfig.skipI);

      // Create row
      const rowId = addRow(sectionId!, {
        sectionId: sectionId!,
        displayLabel: rowLabel,
        direction: 'LTR',
        seatSpacing: gridConfig.hGap,
        seatIds: [],
        aislePositions: [],
        x: gridConfig.startX,
        y: gridConfig.startY + rowIndex * (gridConfig.seatHeight + gridConfig.vGap),
        width: gridConfig.cols * (gridConfig.seatWidth + gridConfig.hGap),
        height: gridConfig.seatHeight,
        rotation: 0,
        visible: true,
        locked: false,
      });

      // Create seats for this row
      rowPositions.forEach((pos, colIndex) => {
        allSeats.push({
          sectionId: sectionId!,
          rowId,
          displayRow: rowLabel,
          displayNumber: String(gridConfig.startNumber + colIndex),
          seatTypeId: seatType?.typeId || 'standard',
          status: 'ACTIVE' as const,
          accessibilityFlags: [],
          basePrice: seatType?.defaultBasePrice || 10,
          currency: currentVenue!.meta.currency,
          pricingTierIds: [],
          surcharges: [],
          shape: seatType?.defaultShape || 'ROUNDED',
          x: pos.x,
          y: pos.y,
          width: gridConfig.seatWidth,
          height: gridConfig.seatHeight,
          rotation: 0,
          visible: true,
          locked: false,
        });
      });
    });

    addSeats(allSeats);
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800 border border-gray-600 rounded-xl shadow-xl w-[500px] max-h-[80vh] overflow-hidden z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
            <Dialog.Title className="text-lg font-semibold text-white">
              Seat Generator
            </Dialog.Title>
            <Dialog.Close className="text-gray-400 hover:text-white">
              <X size={20} />
            </Dialog.Close>
          </div>

          <Tabs.Root defaultValue="row" className="flex flex-col">
            <Tabs.List className="flex border-b border-gray-700">
              <Tabs.Trigger
                value="row"
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-400 data-[state=active]:text-white data-[state=active]:border-b-2 data-[state=active]:border-blue-500"
              >
                <ArrowRight size={16} />
                Row
              </Tabs.Trigger>
              <Tabs.Trigger
                value="arc"
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-400 data-[state=active]:text-white data-[state=active]:border-b-2 data-[state=active]:border-blue-500"
              >
                <Circle size={16} />
                Arc
              </Tabs.Trigger>
              <Tabs.Trigger
                value="grid"
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-400 data-[state=active]:text-white data-[state=active]:border-b-2 data-[state=active]:border-blue-500"
              >
                <Grid3X3 size={16} />
                Grid
              </Tabs.Trigger>
            </Tabs.List>

            {/* Row Generator */}
            <Tabs.Content value="row" className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Start X</label>
                  <input
                    type="number"
                    value={rowConfig.startX}
                    onChange={(e) => setRowConfig({ ...rowConfig, startX: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Start Y</label>
                  <input
                    type="number"
                    value={rowConfig.startY}
                    onChange={(e) => setRowConfig({ ...rowConfig, startY: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">End X</label>
                  <input
                    type="number"
                    value={rowConfig.endX}
                    onChange={(e) => setRowConfig({ ...rowConfig, endX: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">End Y</label>
                  <input
                    type="number"
                    value={rowConfig.endY}
                    onChange={(e) => setRowConfig({ ...rowConfig, endY: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Seat Count</label>
                  <input
                    type="number"
                    value={rowConfig.seatCount}
                    onChange={(e) => setRowConfig({ ...rowConfig, seatCount: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Row Label</label>
                  <input
                    type="text"
                    value={rowConfig.rowLabel}
                    onChange={(e) => setRowConfig({ ...rowConfig, rowLabel: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
              </div>
              <button
                onClick={generateRow}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
              >
                Generate Row
              </button>
            </Tabs.Content>

            {/* Arc Generator */}
            <Tabs.Content value="arc" className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Center X</label>
                  <input
                    type="number"
                    value={arcConfig.centerX}
                    onChange={(e) => setArcConfig({ ...arcConfig, centerX: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Center Y</label>
                  <input
                    type="number"
                    value={arcConfig.centerY}
                    onChange={(e) => setArcConfig({ ...arcConfig, centerY: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Radius</label>
                  <input
                    type="number"
                    value={arcConfig.radius}
                    onChange={(e) => setArcConfig({ ...arcConfig, radius: parseInt(e.target.value) || 100 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Seat Count</label>
                  <input
                    type="number"
                    value={arcConfig.seatCount}
                    onChange={(e) => setArcConfig({ ...arcConfig, seatCount: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Start Angle</label>
                  <input
                    type="number"
                    value={arcConfig.startAngle}
                    onChange={(e) => setArcConfig({ ...arcConfig, startAngle: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">End Angle</label>
                  <input
                    type="number"
                    value={arcConfig.endAngle}
                    onChange={(e) => setArcConfig({ ...arcConfig, endAngle: parseInt(e.target.value) || 180 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
              </div>
              <button
                onClick={generateArc}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
              >
                Generate Arc
              </button>
            </Tabs.Content>

            {/* Grid Generator */}
            <Tabs.Content value="grid" className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Start X</label>
                  <input
                    type="number"
                    value={gridConfig.startX}
                    onChange={(e) => setGridConfig({ ...gridConfig, startX: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Start Y</label>
                  <input
                    type="number"
                    value={gridConfig.startY}
                    onChange={(e) => setGridConfig({ ...gridConfig, startY: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Rows</label>
                  <input
                    type="number"
                    value={gridConfig.rows}
                    onChange={(e) => setGridConfig({ ...gridConfig, rows: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Columns</label>
                  <input
                    type="number"
                    value={gridConfig.cols}
                    onChange={(e) => setGridConfig({ ...gridConfig, cols: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Seat Width</label>
                  <input
                    type="number"
                    value={gridConfig.seatWidth}
                    onChange={(e) => setGridConfig({ ...gridConfig, seatWidth: parseInt(e.target.value) || 30 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Seat Height</label>
                  <input
                    type="number"
                    value={gridConfig.seatHeight}
                    onChange={(e) => setGridConfig({ ...gridConfig, seatHeight: parseInt(e.target.value) || 30 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">H Gap</label>
                  <input
                    type="number"
                    value={gridConfig.hGap}
                    onChange={(e) => setGridConfig({ ...gridConfig, hGap: parseInt(e.target.value) || 5 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">V Gap</label>
                  <input
                    type="number"
                    value={gridConfig.vGap}
                    onChange={(e) => setGridConfig({ ...gridConfig, vGap: parseInt(e.target.value) || 10 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-400">
                This will generate {gridConfig.rows * gridConfig.cols} seats
              </p>
              <button
                onClick={generateGrid}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
              >
                Generate Grid
              </button>
            </Tabs.Content>
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
