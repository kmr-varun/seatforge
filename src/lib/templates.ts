import { v4 as uuidv4 } from 'uuid';
import {
  VenueLayout,
  BusinessType,
  ShapeNode,
  DEFAULT_SEAT_TYPES,
} from '@/types';

// Row label generator (A-Z, skipping I)
const getRowLabel = (index: number): string => {
  const letters = 'ABCDEFGHJKLMNOPQRSTUVWXYZ';
  if (index < letters.length) return letters[index];
  const first = Math.floor(index / letters.length) - 1;
  const second = index % letters.length;
  return letters[first] + letters[second];
};

interface TemplateConfig {
  name: string;
  description: string;
  seatCount: number;
}

export const TEMPLATE_CONFIGS: Record<string, TemplateConfig> = {
  cinema: {
    name: '150-Seat Cinema',
    description: 'Classic theater with curved rows and premium sections',
    seatCount: 150,
  },
  bus: {
    name: '49-Seat Coach',
    description: 'Standard coach bus with 2+2 configuration',
    seatCount: 49,
  },
  stadium: {
    name: 'Football Stadium',
    description: 'Oval stadium with 4 stands and multiple tiers',
    seatCount: 800,
  },
  auditorium: {
    name: 'Concert Hall',
    description: 'Fan-shaped auditorium with orchestra and balcony',
    seatCount: 300,
  },
};

export function generateTemplateLayout(
  businessType: BusinessType,
  venueName: string
): VenueLayout {
  const venueId = uuidv4();
  const floorId = uuidv4();
  const now = new Date().toISOString();

  const layout: VenueLayout = {
    meta: {
      venueId,
      name: venueName,
      businessType,
      currency: 'USD',
      timezone: 'America/New_York',
      createdAt: now,
      updatedAt: now,
      schemaVersion: '1.0.0',
    },
    canvasSettings: {
      width: 2400,
      height: 2000,
      backgroundColor: '#1A1A2E',
      gridSize: 20,
      gridColor: '#2A2A4E',
      showGrid: true,
      snapEnabled: true,
      snapSize: 10,
      showGuides: true,
      showRulers: true,
    },
    floors: [
      {
        floorId,
        displayName: 'Main Level',
        order: 1,
        visible: true,
        sectionIds: [],
      },
    ],
    layers: [
      { layerId: uuidv4(), name: 'Background', floorId, order: 0, visible: true, locked: true, nodeIds: [] },
      { layerId: uuidv4(), name: 'Sections', floorId, order: 1, visible: true, locked: false, nodeIds: [] },
      { layerId: uuidv4(), name: 'Seats', floorId, order: 2, visible: true, locked: false, nodeIds: [] },
      { layerId: uuidv4(), name: 'Labels', floorId, order: 3, visible: true, locked: false, nodeIds: [] },
    ],
    seats: {},
    rows: {},
    sections: {},
    standingBlocks: {},
    shapes: {},
    labels: {},
    groups: {},
    seatTypes: [...DEFAULT_SEAT_TYPES],
    pricingTiers: [],
  };

  switch (businessType) {
    case 'cinema':
      generateCinemaLayout(layout, floorId);
      break;
    case 'bus':
      generateBusLayout(layout, floorId);
      break;
    case 'stadium':
      generateStadiumLayout(layout, floorId);
      break;
    case 'auditorium':
      generateAuditoriumLayout(layout, floorId);
      break;
  }

  return layout;
}

// Helper: Create seat and return its ID
function createSeat(
  layout: VenueLayout,
  sectionId: string,
  rowId: string,
  x: number,
  y: number,
  displayRow: string,
  displayNumber: string,
  seatTypeId: string,
  basePrice: number,
  rotation: number = 0
): string {
  const seatId = uuidv4();
  const seatType = layout.seatTypes.find(t => t.typeId === seatTypeId) || layout.seatTypes[0];

  layout.seats[seatId] = {
    nodeId: seatId,
    type: 'seat',
    name: `${displayRow}${displayNumber}`,
    x, y,
    width: seatType.defaultWidth,
    height: seatType.defaultHeight,
    rotation,
    visible: true,
    locked: false,
    sectionId,
    rowId,
    displayRow,
    displayNumber,
    seatTypeId,
    status: 'ACTIVE',
    accessibilityFlags: [],
    basePrice,
    currency: 'USD',
    pricingTierIds: [],
    surcharges: [],
    shape: seatType.defaultShape,
  };

  const seatsLayer = layout.layers.find(l => l.name === 'Seats');
  seatsLayer?.nodeIds.push(seatId);

  return seatId;
}

// Helper: Calculate bounds of all seats in a section
function calculateSectionBounds(layout: VenueLayout, sectionId: string, padding: number = 15): { x: number; y: number; width: number; height: number } {
  const seats = Object.values(layout.seats).filter(s => s.sectionId === sectionId);
  if (seats.length === 0) return { x: 0, y: 0, width: 100, height: 100 };

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  seats.forEach(seat => {
    minX = Math.min(minX, seat.x);
    minY = Math.min(minY, seat.y);
    maxX = Math.max(maxX, seat.x + seat.width);
    maxY = Math.max(maxY, seat.y + seat.height);
  });

  return {
    x: minX - padding,
    y: minY - padding,
    width: maxX - minX + padding * 2,
    height: maxY - minY + padding * 2,
  };
}

// Helper: Update section bounds after seats are placed
function updateSectionBounds(layout: VenueLayout, sectionId: string, padding: number = 15): void {
  const bounds = calculateSectionBounds(layout, sectionId, padding);
  if (layout.sections[sectionId]) {
    layout.sections[sectionId].x = bounds.x;
    layout.sections[sectionId].y = bounds.y;
    layout.sections[sectionId].width = bounds.width;
    layout.sections[sectionId].height = bounds.height;
  }
}

// Helper: Add label
function addLabel(layout: VenueLayout, x: number, y: number, text: string, fontSize: number = 14, fill: string = '#9CA3AF'): void {
  const labelId = uuidv4();
  layout.labels[labelId] = {
    nodeId: labelId,
    type: 'label',
    name: text,
    x, y,
    width: text.length * fontSize * 0.6,
    height: fontSize + 4,
    rotation: 0,
    visible: true,
    locked: false,
    text,
    fontSize,
    fontFamily: 'Inter',
    fill,
    align: 'center',
  };
  layout.layers.find(l => l.name === 'Labels')?.nodeIds.push(labelId);
}

// Helper: Add shape
function addShape(layout: VenueLayout, x: number, y: number, width: number, height: number, shapeType: ShapeNode['shapeType'], fill: string, stroke: string, strokeWidth: number = 2): void {
  const shapeId = uuidv4();
  layout.shapes[shapeId] = {
    nodeId: shapeId,
    type: 'shape',
    name: shapeType,
    x, y, width, height,
    rotation: 0,
    visible: true,
    locked: false,
    shapeType,
    fill,
    stroke,
    strokeWidth,
  };
  layout.layers.find(l => l.name === 'Background')?.nodeIds.push(shapeId);
}

// Helper: Create section (returns sectionId)
function createSection(layout: VenueLayout, floorId: string, name: string, color: string): string {
  const sectionId = uuidv4();
  layout.sections[sectionId] = {
    nodeId: sectionId,
    type: 'section',
    name,
    x: 0, y: 0, width: 100, height: 100, // Will be updated after seats are placed
    rotation: 0,
    visible: true,
    locked: false,
    floorId,
    displayName: name,
    color,
    rowIds: [],
  };
  layout.floors[0].sectionIds.push(sectionId);
  layout.layers.find(l => l.name === 'Sections')?.nodeIds.push(sectionId);
  return sectionId;
}

// Helper: Create row (returns rowId)
function createRow(layout: VenueLayout, sectionId: string, label: string): string {
  const rowId = uuidv4();
  layout.rows[rowId] = {
    nodeId: rowId,
    type: 'row',
    name: `Row ${label}`,
    x: 0, y: 0, width: 0, height: 30,
    rotation: 0,
    visible: true,
    locked: false,
    sectionId,
    displayLabel: label,
    direction: 'LTR',
    seatSpacing: 5,
    seatIds: [],
    aislePositions: [],
  };
  layout.sections[sectionId].rowIds.push(rowId);
  return rowId;
}

// ============================================
// CINEMA - Curved rows facing screen
// ============================================
function generateCinemaLayout(layout: VenueLayout, floorId: string): void {
  const centerX = 550;
  const screenY = 60;
  const screenWidth = 450;

  // Screen
  addShape(layout, centerX - screenWidth / 2, screenY, screenWidth, 25, 'screen', '#1F2937', '#4B5563', 3);
  addLabel(layout, centerX, screenY + 6, 'SCREEN', 14, '#6B7280');

  const rowCount = 10;
  const startRadius = 160;
  const rowSpacing = 38;
  const seatSize = 30;
  const seatGap = 5;

  // Three sections: Left, Center, Right
  const sectionConfigs = [
    { name: 'Left', angleStart: -30, angleEnd: -8, color: '#3B82F6' },
    { name: 'Center', angleStart: -8, angleEnd: 8, color: '#8B5CF6' },
    { name: 'Right', angleStart: 8, angleEnd: 30, color: '#3B82F6' },
  ];

  sectionConfigs.forEach(config => {
    const sectionId = createSection(layout, floorId, config.name, config.color);

    for (let rowIdx = 0; rowIdx < rowCount; rowIdx++) {
      const rowLabel = getRowLabel(rowIdx);
      const rowId = createRow(layout, sectionId, rowLabel);
      const radius = startRadius + rowIdx * rowSpacing;

      // Pricing tiers
      let seatTypeId = 'standard', basePrice = 12;
      if (rowIdx >= 3 && rowIdx <= 6) { seatTypeId = 'premium'; basePrice = 18; }
      else if (rowIdx >= 7) { seatTypeId = 'vip'; basePrice = 25; }

      // Calculate seats along arc
      const arcAngle = config.angleEnd - config.angleStart;
      const arcLength = (arcAngle * Math.PI / 180) * radius;
      const seatsInRow = Math.floor(arcLength / (seatSize + seatGap));

      for (let seatIdx = 0; seatIdx < seatsInRow; seatIdx++) {
        const angle = config.angleStart + (seatIdx + 0.5) * (arcAngle / seatsInRow);
        const angleRad = (angle - 90) * Math.PI / 180;

        const seatX = centerX + radius * Math.cos(angleRad) - seatSize / 2;
        const seatY = screenY + 40 + radius * Math.sin(angleRad) - seatSize / 2;

        createSeat(layout, sectionId, rowId, seatX, seatY, rowLabel, String(seatIdx + 1), seatTypeId, basePrice, angle);
      }
    }

    updateSectionBounds(layout, sectionId, 20);
  });

  // Row labels
  for (let i = 0; i < rowCount; i++) {
    const radius = startRadius + i * rowSpacing;
    addLabel(layout, 95, screenY + 40 + radius - 10, getRowLabel(i), 11, '#6B7280');
  }

  // Exits
  addLabel(layout, 70, 250, 'EXIT', 10, '#EF4444');
  addLabel(layout, centerX * 2 - 70, 250, 'EXIT', 10, '#EF4444');
}

// ============================================
// BUS - Standard coach layout
// ============================================
function generateBusLayout(layout: VenueLayout, floorId: string): void {
  const busX = 250;
  const busY = 80;
  const busWidth = 200;
  const busLength = 620;

  // Bus outline
  addShape(layout, busX, busY, busWidth, busLength, 'rectangle', '#1F2937', '#4B5563', 3);

  // Front windshield
  addShape(layout, busX + 15, busY + 8, busWidth - 30, 40, 'rectangle', '#374151', '#6B7280', 2);
  addLabel(layout, busX + busWidth / 2, busY + 22, 'FRONT', 10, '#6B7280');

  // Driver area
  addShape(layout, busX + 15, busY + 55, 65, 55, 'rectangle', '#374151', '#6B7280', 2);
  addLabel(layout, busX + 47, busY + 75, 'DRIVER', 8, '#9CA3AF');

  // Door
  addShape(layout, busX + busWidth - 45, busY + 55, 30, 55, 'rectangle', '#1E3A5F', '#3B82F6', 2);
  addLabel(layout, busX + busWidth - 30, busY + 78, 'DOOR', 7, '#60A5FA');

  // Rear
  addShape(layout, busX + 15, busY + busLength - 45, busWidth - 30, 35, 'rectangle', '#374151', '#4B5563', 2);
  addLabel(layout, busX + busWidth / 2, busY + busLength - 22, 'REAR', 10, '#6B7280');

  const sectionId = createSection(layout, floorId, 'Passenger Deck', '#3B82F6');

  const seatSize = 34;
  const seatGap = 4;
  const rowGap = 6;
  const startY = busY + 125;
  const leftX = busX + 18;
  const rightX = busX + busWidth - 18 - 2 * seatSize - seatGap;

  // 12 rows of 4 seats (2+2)
  for (let rowIdx = 0; rowIdx < 12; rowIdx++) {
    const rowLabel = String(rowIdx + 1);
    const rowId = createRow(layout, sectionId, rowLabel);
    const rowY = startY + rowIdx * (seatSize + rowGap);

    const isPremium = rowIdx >= 10;
    const seatTypeId = isPremium ? 'premium' : 'standard';
    const basePrice = isPremium ? 35 : 25;

    // Left seats (A, B)
    createSeat(layout, sectionId, rowId, leftX, rowY, rowLabel, 'A', seatTypeId, basePrice);
    createSeat(layout, sectionId, rowId, leftX + seatSize + seatGap, rowY, rowLabel, 'B', seatTypeId, basePrice);

    // Right seats (C, D)
    createSeat(layout, sectionId, rowId, rightX, rowY, rowLabel, 'C', seatTypeId, basePrice);
    createSeat(layout, sectionId, rowId, rightX + seatSize + seatGap, rowY, rowLabel, 'D', seatTypeId, basePrice);
  }

  // Back row with 5 seats
  const backRowY = startY + 12 * (seatSize + rowGap);
  const backRowId = createRow(layout, sectionId, '13');
  const backSeatWidth = (busWidth - 36 - 4 * seatGap) / 5;

  ['A', 'B', 'C', 'D', 'E'].forEach((label, idx) => {
    createSeat(layout, sectionId, backRowId, leftX + idx * (backSeatWidth + seatGap), backRowY, '13', label, 'premium', 40);
  });

  updateSectionBounds(layout, sectionId, 12);

  // Emergency exits
  addLabel(layout, busX + busWidth + 8, startY + 3 * (seatSize + rowGap), 'EMERGENCY', 7, '#EF4444');
  addLabel(layout, busX + busWidth + 8, startY + 7 * (seatSize + rowGap), 'EMERGENCY', 7, '#EF4444');
}

// ============================================
// STADIUM - Oval with 4 partitions (section-based, no individual seats)
// ============================================
function generateStadiumLayout(layout: VenueLayout, _floorId: string): void {
  const centerX = 1100;
  const centerY = 900;
  const fieldWidth = 420;
  const fieldHeight = 260;

  // Playing field (ellipse for oval stadium)
  const fieldShapeId = uuidv4();
  layout.shapes[fieldShapeId] = {
    nodeId: fieldShapeId,
    type: 'shape',
    name: 'Playing Field',
    x: centerX - fieldWidth / 2,
    y: centerY - fieldHeight / 2,
    width: fieldWidth,
    height: fieldHeight,
    rotation: 0,
    visible: true,
    locked: false,
    shapeType: 'ellipse',
    fill: '#166534',
    stroke: '#FFFFFF',
    strokeWidth: 4,
  };
  layout.layers.find(l => l.name === 'Background')?.nodeIds.push(fieldShapeId);
  addLabel(layout, centerX, centerY, 'PLAYING FIELD', 18, '#FFFFFF');

  // Partition/section configurations
  const partitions = [
    { name: 'North Stand', startAngle: 240, endAngle: 300, sections: 3, color: '#3B82F6' },
    { name: 'South Stand', startAngle: 60, endAngle: 120, sections: 3, color: '#EF4444' },
    { name: 'East Stand', startAngle: 330, endAngle: 390, sections: 2, color: '#10B981' },
    { name: 'West Stand', startAngle: 150, endAngle: 210, sections: 2, color: '#F59E0B' },
  ];

  const corners = [
    { name: 'NW Corner', startAngle: 210, endAngle: 240, color: '#8B5CF6' },
    { name: 'NE Corner', startAngle: 300, endAngle: 330, color: '#8B5CF6' },
    { name: 'SE Corner', startAngle: 30, endAngle: 60, color: '#8B5CF6' },
    { name: 'SW Corner', startAngle: 120, endAngle: 150, color: '#8B5CF6' },
  ];

  // Stadium dimensions
  const innerRadiusX = 280;
  const innerRadiusY = 200;
  const standDepth = 200;
  const standTiers = 2;
  const tierDepth = standDepth / standTiers;
  const gapDegrees = 2;

  // Helper to generate arc polygon points
  const generateArcPoints = (
    startAngle: number,
    endAngle: number,
    innerRX: number,
    innerRY: number,
    outerRX: number,
    outerRY: number
  ): number[] => {
    const points: number[] = [];
    const numPoints = 20;
    const start = startAngle * Math.PI / 180;
    const end = endAngle * Math.PI / 180;

    // Outer arc
    for (let i = 0; i <= numPoints; i++) {
      const angle = start + (end - start) * (i / numPoints);
      points.push(centerX + outerRX * Math.cos(angle));
      points.push(centerY + outerRY * Math.sin(angle));
    }

    // Inner arc (reverse)
    for (let i = numPoints; i >= 0; i--) {
      const angle = start + (end - start) * (i / numPoints);
      points.push(centerX + innerRX * Math.cos(angle));
      points.push(centerY + innerRY * Math.sin(angle));
    }

    return points;
  };

  // Helper to adjust color brightness
  const adjustColor = (hex: string, amount: number): string => {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
    const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
    return '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  // Create arc section shape
  const createArcSection = (
    name: string,
    startAngle: number,
    endAngle: number,
    innerRX: number,
    innerRY: number,
    outerRX: number,
    outerRY: number,
    color: string
  ): void => {
    const points = generateArcPoints(startAngle, endAngle, innerRX + 3, innerRY + 3, outerRX - 3, outerRY - 3);
    const shapeId = uuidv4();

    layout.shapes[shapeId] = {
      nodeId: shapeId,
      type: 'shape',
      name,
      x: 0, y: 0, width: 0, height: 0,
      rotation: 0,
      visible: true,
      locked: false,
      shapeType: 'polygon',
      fill: color,
      stroke: adjustColor(color, -25),
      strokeWidth: 2,
      points,
    };
    layout.layers.find(l => l.name === 'Sections')?.nodeIds.push(shapeId);

    // Add section label at center of arc
    const midAngle = ((startAngle + endAngle) / 2) * Math.PI / 180;
    const labelRX = (innerRX + outerRX) / 2;
    const labelRY = (innerRY + outerRY) / 2;
    const labelX = centerX + labelRX * Math.cos(midAngle);
    const labelY = centerY + labelRY * Math.sin(midAngle);

    const shortName = name.includes(' - ') ? name.split(' - ').pop() || name : name;
    addLabel(layout, labelX, labelY, shortName, 10, '#FFFFFF');
  };

  const tierAdjustments = [-20, 10];
  const tierNames = ['Lower', 'Upper'];

  // Generate main partitions
  partitions.forEach(partition => {
    const totalAngle = partition.endAngle - partition.startAngle;
    const sectionAngle = (totalAngle - (partition.sections - 1) * gapDegrees) / partition.sections;

    for (let tier = 0; tier < standTiers; tier++) {
      const innerRX = innerRadiusX + tier * tierDepth;
      const innerRY = innerRadiusY + tier * tierDepth;
      const outerRX = innerRX + tierDepth;
      const outerRY = innerRY + tierDepth;

      for (let sec = 0; sec < partition.sections; sec++) {
        const secStart = partition.startAngle + sec * (sectionAngle + gapDegrees);
        const secEnd = secStart + sectionAngle;

        const sectionName = partition.sections > 1
          ? `${partition.name} ${tierNames[tier]} - Sec ${sec + 1}`
          : `${partition.name} ${tierNames[tier]}`;

        const sectionColor = adjustColor(partition.color, tierAdjustments[tier] + (sec - partition.sections / 2) * 8);

        createArcSection(sectionName, secStart, secEnd, innerRX, innerRY, outerRX, outerRY, sectionColor);
      }
    }

    // Partition label
    const midAngle = ((partition.startAngle + partition.endAngle) / 2) * Math.PI / 180;
    const labelRadius = innerRadiusX + standDepth + 50;
    addLabel(layout, centerX + labelRadius * Math.cos(midAngle), centerY + labelRadius * Math.sin(midAngle),
      partition.name, 14, partition.color);
  });

  // Generate corner sections
  corners.forEach(corner => {
    for (let tier = 0; tier < standTiers; tier++) {
      const innerRX = innerRadiusX + tier * tierDepth;
      const innerRY = innerRadiusY + tier * tierDepth;
      const outerRX = innerRX + tierDepth;
      const outerRY = innerRY + tierDepth;

      const sectionName = `${corner.name} ${tierNames[tier]}`;
      const sectionColor = adjustColor(corner.color, tierAdjustments[tier]);

      createArcSection(sectionName, corner.startAngle + gapDegrees, corner.endAngle - gapDegrees,
        innerRX, innerRY, outerRX, outerRY, sectionColor);
    }
  });

  // Entrance labels
  addLabel(layout, centerX, centerY - innerRadiusY - standDepth - 80, 'ENTRANCE NORTH', 12, '#60A5FA');
  addLabel(layout, centerX, centerY + innerRadiusY + standDepth + 80, 'ENTRANCE SOUTH', 12, '#60A5FA');
  addLabel(layout, centerX - innerRadiusX - standDepth - 80, centerY, 'ENTRANCE WEST', 12, '#60A5FA');
  addLabel(layout, centerX + innerRadiusX + standDepth + 80, centerY, 'ENTRANCE EAST', 12, '#60A5FA');
}

// ============================================
// AUDITORIUM - Fan-shaped with balcony
// ============================================
function generateAuditoriumLayout(layout: VenueLayout, floorId: string): void {
  const centerX = 600;
  const stageY = 80;
  const stageWidth = 500;
  const stageHeight = 100;

  // Stage
  addShape(layout, centerX - stageWidth / 2, stageY, stageWidth, stageHeight, 'stage', '#78350F', '#B45309', 4);
  addLabel(layout, centerX, stageY + stageHeight / 2, 'STAGE', 20, '#FCD34D');

  // Orchestra pit
  addShape(layout, centerX - 180, stageY + stageHeight + 8, 360, 30, 'rectangle', '#1F2937', '#4B5563', 2);
  addLabel(layout, centerX, stageY + stageHeight + 18, 'Orchestra Pit', 9, '#9CA3AF');

  const seatSize = 26;
  const seatGap = 4;
  const rowGap = 8;
  const orchestraStartY = stageY + stageHeight + 55;

  // Orchestra section - fan shaped
  const orchestraId = createSection(layout, floorId, 'Orchestra', '#8B5CF6');

  for (let rowIdx = 0; rowIdx < 12; rowIdx++) {
    const rowLabel = getRowLabel(rowIdx);
    const rowId = createRow(layout, orchestraId, rowLabel);
    const rowY = orchestraStartY + rowIdx * (seatSize + rowGap);

    // Fan out: rows get wider
    const seatsInRow = 16 + rowIdx * 2;
    const rowWidth = seatsInRow * (seatSize + seatGap);
    const startX = centerX - rowWidth / 2;

    // Pricing tiers
    let seatTypeId = 'standard', basePrice = 55;
    if (rowIdx < 3) { seatTypeId = 'vip'; basePrice = 120; }
    else if (rowIdx < 7) { seatTypeId = 'premium'; basePrice = 85; }

    // Aisles at 1/3 and 2/3
    const aisle1 = Math.floor(seatsInRow / 3);
    const aisle2 = Math.floor(2 * seatsInRow / 3);
    const aisleWidth = 20;

    for (let seatIdx = 0; seatIdx < seatsInRow; seatIdx++) {
      let seatX = startX + seatIdx * (seatSize + seatGap);
      if (seatIdx >= aisle1) seatX += aisleWidth;
      if (seatIdx >= aisle2) seatX += aisleWidth;

      createSeat(layout, orchestraId, rowId, seatX, rowY, rowLabel, String(seatIdx + 1), seatTypeId, basePrice);
    }

    // Row label
    addLabel(layout, startX - 25, rowY + 6, rowLabel, 10, '#6B7280');
  }

  updateSectionBounds(layout, orchestraId, 20);

  // Balcony section
  const balconyStartY = orchestraStartY + 12 * (seatSize + rowGap) + 50;
  addLabel(layout, centerX, balconyStartY - 18, '─── BALCONY ───', 12, '#6B7280');

  const balconyId = createSection(layout, floorId, 'Balcony', '#F59E0B');

  for (let rowIdx = 0; rowIdx < 5; rowIdx++) {
    const rowLabel = `B${getRowLabel(rowIdx)}`;
    const rowId = createRow(layout, balconyId, rowLabel);
    const rowY = balconyStartY + rowIdx * (seatSize + rowGap);

    const seatsInRow = 24 + rowIdx;
    const rowWidth = seatsInRow * (seatSize + seatGap);
    const startX = centerX - rowWidth / 2;

    const seatTypeId = rowIdx < 2 ? 'premium' : 'standard';
    const basePrice = rowIdx < 2 ? 70 : 45;

    const aislePos = Math.floor(seatsInRow / 2);

    for (let seatIdx = 0; seatIdx < seatsInRow; seatIdx++) {
      let seatX = startX + seatIdx * (seatSize + seatGap);
      if (seatIdx >= aislePos) seatX += 25;

      createSeat(layout, balconyId, rowId, seatX, rowY, rowLabel, String(seatIdx + 1), seatTypeId, basePrice);
    }

    addLabel(layout, startX - 35, rowY + 6, rowLabel, 9, '#6B7280');
  }

  updateSectionBounds(layout, balconyId, 20);

  // Exits
  addLabel(layout, 120, 350, 'EXIT', 10, '#EF4444');
  addLabel(layout, centerX * 2 - 120, 350, 'EXIT', 10, '#EF4444');
  addLabel(layout, 120, balconyStartY + 50, 'EXIT', 10, '#EF4444');
  addLabel(layout, centerX * 2 - 120, balconyStartY + 50, 'EXIT', 10, '#EF4444');
}
