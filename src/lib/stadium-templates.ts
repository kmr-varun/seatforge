import { v4 as uuidv4 } from 'uuid';
import {
  VenueLayout,
  StadiumConfig,
  PartitionConfig,
  DEFAULT_SEAT_TYPES,
} from '@/types';

// Default partition colors
const PARTITION_COLORS = {
  north: '#3B82F6',  // Blue
  south: '#EF4444',  // Red
  east: '#10B981',   // Green
  west: '#F59E0B',   // Amber
  corner: '#8B5CF6', // Purple
};

// Stand tier color adjustments (darker for lower/inner, lighter for upper/outer)
const STAND_TIER_ADJUSTMENTS = [-30, 0, 30, 50];

// Stand tier names
const STAND_NAMES = ['Lower', 'Middle', 'Upper', 'Top'];

// Helper to create default partition config
function createPartitionConfig(name: string, sections: number, color: string): PartitionConfig {
  return { name, sections, color };
}

// Preset configurations
export const STADIUM_PRESETS: Record<string, { name: string; description: string; icon: string; config: StadiumConfig }> = {
  football: {
    name: 'Football Stadium',
    description: 'Oval stadium with rectangular field',
    icon: '⚽',
    config: {
      groundShape: 'rectangle',
      stadiumShape: 'oval',
      partitions: {
        north: createPartitionConfig('North', 3, PARTITION_COLORS.north),
        south: createPartitionConfig('South', 3, PARTITION_COLORS.south),
        east: createPartitionConfig('East', 2, PARTITION_COLORS.east),
        west: createPartitionConfig('West', 2, PARTITION_COLORS.west),
      },
      corners: true,
      stands: 2,
      groundWidth: 420,
      groundHeight: 260,
      rowsPerStand: 8,
      seatSize: 20,
    },
  },
  basketball: {
    name: 'Basketball Arena',
    description: 'Rectangular arena with court',
    icon: '🏀',
    config: {
      groundShape: 'rectangle',
      stadiumShape: 'rectangle',
      partitions: {
        north: createPartitionConfig('North', 2, PARTITION_COLORS.north),
        south: createPartitionConfig('South', 2, PARTITION_COLORS.south),
        east: createPartitionConfig('East', 3, PARTITION_COLORS.east),
        west: createPartitionConfig('West', 3, PARTITION_COLORS.west),
      },
      corners: true,
      stands: 2,
      groundWidth: 380,
      groundHeight: 220,
      rowsPerStand: 6,
      seatSize: 22,
    },
  },
  cricket: {
    name: 'Cricket Ground',
    description: 'Oval stadium with oval pitch',
    icon: '🏏',
    config: {
      groundShape: 'oval',
      stadiumShape: 'oval',
      partitions: {
        north: createPartitionConfig('Pavilion End', 4, PARTITION_COLORS.north),
        south: createPartitionConfig('City End', 4, PARTITION_COLORS.south),
        east: createPartitionConfig('East', 3, PARTITION_COLORS.east),
        west: createPartitionConfig('West', 3, PARTITION_COLORS.west),
      },
      corners: false,
      stands: 3,
      groundWidth: 380,
      groundHeight: 300,
      rowsPerStand: 6,
      seatSize: 18,
    },
  },
  bullring: {
    name: 'Bullring / Circular Arena',
    description: 'Circular arena with round field',
    icon: '🎪',
    config: {
      groundShape: 'circle',
      stadiumShape: 'circle',
      partitions: {
        north: createPartitionConfig('North', 4, PARTITION_COLORS.north),
        south: createPartitionConfig('South', 4, PARTITION_COLORS.south),
        east: createPartitionConfig('East', 4, PARTITION_COLORS.east),
        west: createPartitionConfig('West', 4, PARTITION_COLORS.west),
      },
      corners: false,
      stands: 2,
      groundWidth: 280,
      groundHeight: 280,
      rowsPerStand: 8,
      seatSize: 20,
    },
  },
  tennis: {
    name: 'Tennis Stadium',
    description: 'Rectangular stadium with court',
    icon: '🎾',
    config: {
      groundShape: 'rectangle',
      stadiumShape: 'rectangle',
      partitions: {
        north: createPartitionConfig('North', 1, PARTITION_COLORS.north),
        south: createPartitionConfig('South', 1, PARTITION_COLORS.south),
        east: createPartitionConfig('East', 2, PARTITION_COLORS.east),
        west: createPartitionConfig('West', 2, PARTITION_COLORS.west),
      },
      corners: false,
      stands: 1,
      groundWidth: 320,
      groundHeight: 160,
      rowsPerStand: 10,
      seatSize: 24,
    },
  },
  baseball: {
    name: 'Baseball Diamond',
    description: 'Fan-shaped with diamond field',
    icon: '⚾',
    config: {
      groundShape: 'square',
      stadiumShape: 'oval',
      partitions: {
        north: createPartitionConfig('Outfield', 5, PARTITION_COLORS.north),
        south: createPartitionConfig('Home Plate', 2, PARTITION_COLORS.south),
        east: createPartitionConfig('First Base', 3, PARTITION_COLORS.east),
        west: createPartitionConfig('Third Base', 3, PARTITION_COLORS.west),
      },
      corners: true,
      stands: 2,
      groundWidth: 300,
      groundHeight: 300,
      rowsPerStand: 8,
      seatSize: 20,
    },
  },
  hockey: {
    name: 'Ice Hockey Rink',
    description: 'Oval rink in rectangular arena',
    icon: '🏒',
    config: {
      groundShape: 'oval',
      stadiumShape: 'rectangle',
      partitions: {
        north: createPartitionConfig('North', 2, PARTITION_COLORS.north),
        south: createPartitionConfig('South', 2, PARTITION_COLORS.south),
        east: createPartitionConfig('East', 3, PARTITION_COLORS.east),
        west: createPartitionConfig('West', 3, PARTITION_COLORS.west),
      },
      corners: true,
      stands: 2,
      groundWidth: 400,
      groundHeight: 200,
      rowsPerStand: 6,
      seatSize: 22,
    },
  },
  concert: {
    name: 'Concert Bowl',
    description: 'Oval arena with stage area',
    icon: '🎸',
    config: {
      groundShape: 'rectangle',
      stadiumShape: 'oval',
      partitions: {
        north: createPartitionConfig('Stage View', 1, PARTITION_COLORS.north),
        south: createPartitionConfig('Main', 5, PARTITION_COLORS.south),
        east: createPartitionConfig('East Wing', 3, PARTITION_COLORS.east),
        west: createPartitionConfig('West Wing', 3, PARTITION_COLORS.west),
      },
      corners: true,
      stands: 3,
      groundWidth: 300,
      groundHeight: 200,
      rowsPerStand: 6,
      seatSize: 20,
    },
  },
  // Mixed shape examples
  circleInRectangle: {
    name: 'Circular Field Arena',
    description: 'Circle field in rectangular seating',
    icon: '⭕',
    config: {
      groundShape: 'circle',
      stadiumShape: 'rectangle',
      partitions: {
        north: createPartitionConfig('North', 2, PARTITION_COLORS.north),
        south: createPartitionConfig('South', 2, PARTITION_COLORS.south),
        east: createPartitionConfig('East', 2, PARTITION_COLORS.east),
        west: createPartitionConfig('West', 2, PARTITION_COLORS.west),
      },
      corners: true,
      stands: 2,
      groundWidth: 300,
      groundHeight: 300,
      rowsPerStand: 8,
      seatSize: 20,
    },
  },
  rectangleInCircle: {
    name: 'Court in Bowl',
    description: 'Rectangle court in circular seating',
    icon: '🏟️',
    config: {
      groundShape: 'rectangle',
      stadiumShape: 'circle',
      partitions: {
        north: createPartitionConfig('North', 3, PARTITION_COLORS.north),
        south: createPartitionConfig('South', 3, PARTITION_COLORS.south),
        east: createPartitionConfig('East', 3, PARTITION_COLORS.east),
        west: createPartitionConfig('West', 3, PARTITION_COLORS.west),
      },
      corners: false,
      stands: 2,
      groundWidth: 350,
      groundHeight: 200,
      rowsPerStand: 8,
      seatSize: 20,
    },
  },
};

export function generateConfigurableStadiumLayout(
  config: StadiumConfig,
  venueName: string
): VenueLayout {
  const venueId = uuidv4();
  const floorId = uuidv4();
  const now = new Date().toISOString();

  // Calculate total depth for all stands
  const standDepth = config.rowsPerStand * 25;
  const totalDepth = standDepth * config.stands + (config.stands - 1) * 10;

  // Calculate canvas size based on stadium dimensions
  const padding = 400;
  const maxDimension = Math.max(config.groundWidth, config.groundHeight);
  const canvasWidth = Math.max(2400, maxDimension + totalDepth * 2 + padding * 2);
  const canvasHeight = Math.max(2000, maxDimension + totalDepth * 2 + padding * 2);

  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;

  const layout: VenueLayout = {
    meta: {
      venueId,
      name: venueName,
      businessType: 'stadium',
      currency: 'USD',
      timezone: 'America/New_York',
      createdAt: now,
      updatedAt: now,
      schemaVersion: '1.0.0',
    },
    canvasSettings: {
      width: canvasWidth,
      height: canvasHeight,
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
      { layerId: uuidv4(), name: 'Partitions', floorId, order: 1, visible: true, locked: false, nodeIds: [] },
      { layerId: uuidv4(), name: 'Sections', floorId, order: 2, visible: true, locked: false, nodeIds: [] },
      { layerId: uuidv4(), name: 'Seats', floorId, order: 3, visible: true, locked: false, nodeIds: [] },
      { layerId: uuidv4(), name: 'Labels', floorId, order: 4, visible: true, locked: false, nodeIds: [] },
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

  // Add ground/field shape (independent of stadium shape)
  addGroundShape(layout, centerX, centerY, config);

  // Generate seating layout based on STADIUM shape (not ground shape)
  const standGap = 10;

  if (config.stadiumShape === 'oval' || config.stadiumShape === 'circle') {
    generateOvalSeating(layout, floorId, centerX, centerY, config, standDepth, standGap);
  } else {
    generateRectangularSeating(layout, floorId, centerX, centerY, config, standDepth, standGap);
  }

  // Add entrance labels
  addEntranceLabels(layout, centerX, centerY, config, totalDepth);

  return layout;
}

// ============================================
// GROUND SHAPE (Center field - independent of seating)
// ============================================
function addGroundShape(
  layout: VenueLayout,
  centerX: number,
  centerY: number,
  config: StadiumConfig
): void {
  const shapeId = uuidv4();
  const { groundWidth, groundHeight, groundShape } = config;

  // Calculate actual dimensions based on shape
  let w = groundWidth;
  let h = groundHeight;

  if (groundShape === 'circle') {
    // Circle uses the smaller dimension for both
    const size = Math.min(groundWidth, groundHeight);
    w = size;
    h = size;
  } else if (groundShape === 'square') {
    const size = Math.min(groundWidth, groundHeight);
    w = size;
    h = size;
  }
  // rectangle and oval use width/height as specified

  if (groundShape === 'circle' || groundShape === 'oval') {
    layout.shapes[shapeId] = {
      nodeId: shapeId,
      type: 'shape',
      name: 'Playing Field',
      x: centerX - w / 2,
      y: centerY - h / 2,
      width: w,
      height: h,
      rotation: 0,
      visible: true,
      locked: false,
      shapeType: 'ellipse',
      fill: '#166534',
      stroke: '#FFFFFF',
      strokeWidth: 4,
    };
  } else {
    layout.shapes[shapeId] = {
      nodeId: shapeId,
      type: 'shape',
      name: 'Playing Field',
      x: centerX - w / 2,
      y: centerY - h / 2,
      width: w,
      height: h,
      rotation: 0,
      visible: true,
      locked: false,
      shapeType: 'field',
      fill: '#166534',
      stroke: '#FFFFFF',
      strokeWidth: 4,
    };
  }

  layout.layers.find(l => l.name === 'Background')?.nodeIds.push(shapeId);
  addLabel(layout, centerX, centerY, 'PLAYING FIELD', 18, '#FFFFFF');
}

// ============================================
// OVAL / CIRCLE SEATING (Arc-based layout)
// ============================================
function generateOvalSeating(
  layout: VenueLayout,
  floorId: string,
  centerX: number,
  centerY: number,
  config: StadiumConfig,
  standDepth: number,
  standGap: number
): void {
  const { partitions, corners, groundWidth, groundHeight, stadiumShape, stands } = config;

  // Base inner radius - distance from center to first row of seating
  // This creates a gap between the field and seating
  const baseInnerRadiusX = Math.max(groundWidth, groundHeight) / 2 + 50;
  const baseInnerRadiusY = stadiumShape === 'circle' ? baseInnerRadiusX : baseInnerRadiusX * 0.7;

  const gapDegrees = 2;

  // Define angle ranges for partitions
  let partitionAngles: { key: string; partition: PartitionConfig; startAngle: number; endAngle: number }[];

  if (corners) {
    // With corners - main partitions get smaller arcs
    partitionAngles = [
      { key: 'north', partition: partitions.north, startAngle: 240 + gapDegrees, endAngle: 300 - gapDegrees },
      { key: 'east', partition: partitions.east, startAngle: 330 + gapDegrees, endAngle: 390 - gapDegrees },
      { key: 'south', partition: partitions.south, startAngle: 60 + gapDegrees, endAngle: 120 - gapDegrees },
      { key: 'west', partition: partitions.west, startAngle: 150 + gapDegrees, endAngle: 210 - gapDegrees },
    ];

    // Corner partitions
    const cornerConfigs = [
      { name: 'NW Corner', startAngle: 210 + gapDegrees, endAngle: 240 - gapDegrees },
      { name: 'NE Corner', startAngle: 300 + gapDegrees, endAngle: 330 - gapDegrees },
      { name: 'SE Corner', startAngle: 30 + gapDegrees, endAngle: 60 - gapDegrees },
      { name: 'SW Corner', startAngle: 120 + gapDegrees, endAngle: 150 - gapDegrees },
    ];

    // Create corner sections for each stand tier
    cornerConfigs.forEach(corner => {
      for (let tier = 0; tier < stands; tier++) {
        const innerRX = baseInnerRadiusX + tier * (standDepth + standGap);
        const innerRY = baseInnerRadiusY + tier * (standDepth + standGap);
        const outerRX = innerRX + standDepth;
        const outerRY = innerRY + standDepth;

        const tierName = stands > 1 ? `${corner.name} - ${STAND_NAMES[tier]}` : corner.name;
        const tierColor = adjustColor(PARTITION_COLORS.corner, STAND_TIER_ADJUSTMENTS[tier]);

        createArcSection(layout, floorId, centerX, centerY,
          tierName, corner.startAngle, corner.endAngle,
          innerRX, innerRY, outerRX, outerRY, tierColor);
      }
    });
  } else {
    // Without corners - partitions share the full circle
    partitionAngles = [
      { key: 'north', partition: partitions.north, startAngle: 225 + gapDegrees, endAngle: 315 - gapDegrees },
      { key: 'east', partition: partitions.east, startAngle: 315 + gapDegrees, endAngle: 405 - gapDegrees },
      { key: 'south', partition: partitions.south, startAngle: 45 + gapDegrees, endAngle: 135 - gapDegrees },
      { key: 'west', partition: partitions.west, startAngle: 135 + gapDegrees, endAngle: 225 - gapDegrees },
    ];
  }

  // Create main partition sections
  partitionAngles.forEach(({ partition, startAngle, endAngle }) => {
    const totalAngle = endAngle - startAngle;
    const sectionAngle = (totalAngle - (partition.sections - 1) * gapDegrees) / partition.sections;

    // For each stand tier (vertical)
    for (let tier = 0; tier < stands; tier++) {
      const innerRX = baseInnerRadiusX + tier * (standDepth + standGap);
      const innerRY = baseInnerRadiusY + tier * (standDepth + standGap);
      const outerRX = innerRX + standDepth;
      const outerRY = innerRY + standDepth;

      const standName = stands > 1 ? STAND_NAMES[tier] : '';

      // For each section (horizontal) within the partition
      for (let sec = 0; sec < partition.sections; sec++) {
        const secStart = startAngle + sec * (sectionAngle + gapDegrees);
        const secEnd = secStart + sectionAngle;

        let sectionName: string;
        if (stands > 1 && partition.sections > 1) {
          sectionName = `${partition.name} ${standName} - Sec ${sec + 1}`;
        } else if (stands > 1) {
          sectionName = `${partition.name} ${standName}`;
        } else if (partition.sections > 1) {
          sectionName = `${partition.name} - Section ${sec + 1}`;
        } else {
          sectionName = partition.name;
        }

        const sectionColor = adjustColor(partition.color, STAND_TIER_ADJUSTMENTS[tier] + (sec - partition.sections / 2) * 8);

        createArcSection(layout, floorId, centerX, centerY,
          sectionName, secStart, secEnd,
          innerRX, innerRY, outerRX, outerRY, sectionColor);
      }
    }

    // Add partition label outside the outermost tier
    const midAngle = ((startAngle + endAngle) / 2) * Math.PI / 180;
    const labelRadius = baseInnerRadiusX + stands * (standDepth + standGap) + 30;
    const labelX = centerX + labelRadius * Math.cos(midAngle);
    const labelY = centerY + labelRadius * Math.sin(midAngle);
    addLabel(layout, labelX, labelY, partition.name, 16, partition.color);
  });
}

function createArcSection(
  layout: VenueLayout,
  floorId: string,
  centerX: number,
  centerY: number,
  name: string,
  startAngle: number,
  endAngle: number,
  innerRadiusX: number,
  innerRadiusY: number,
  outerRadiusX: number,
  outerRadiusY: number,
  color: string
): void {
  const points = generateArcPoints(centerX, centerY, startAngle, endAngle,
    innerRadiusX + 3, innerRadiusY + 3, outerRadiusX - 3, outerRadiusY - 3);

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
  const labelRadiusX = (innerRadiusX + outerRadiusX) / 2;
  const labelRadiusY = (innerRadiusY + outerRadiusY) / 2;
  const labelX = centerX + labelRadiusX * Math.cos(midAngle);
  const labelY = centerY + labelRadiusY * Math.sin(midAngle);

  // Shorter label for display
  const shortName = name.includes(' - ') ? name.split(' - ').pop() || name : name;
  addLabel(layout, labelX, labelY, shortName, 10, '#FFFFFF');
}

function generateArcPoints(
  centerX: number,
  centerY: number,
  startAngle: number,
  endAngle: number,
  innerRadiusX: number,
  innerRadiusY: number,
  outerRadiusX: number,
  outerRadiusY: number
): number[] {
  const points: number[] = [];
  const numPoints = 24;

  const start = startAngle * Math.PI / 180;
  const end = endAngle * Math.PI / 180;

  // Outer arc
  for (let i = 0; i <= numPoints; i++) {
    const angle = start + (end - start) * (i / numPoints);
    points.push(centerX + outerRadiusX * Math.cos(angle));
    points.push(centerY + outerRadiusY * Math.sin(angle));
  }

  // Inner arc (reverse)
  for (let i = numPoints; i >= 0; i--) {
    const angle = start + (end - start) * (i / numPoints);
    points.push(centerX + innerRadiusX * Math.cos(angle));
    points.push(centerY + innerRadiusY * Math.sin(angle));
  }

  return points;
}

// ============================================
// RECTANGULAR / SQUARE SEATING (Box-based layout)
// ============================================
function generateRectangularSeating(
  layout: VenueLayout,
  floorId: string,
  centerX: number,
  centerY: number,
  config: StadiumConfig,
  standDepth: number,
  standGap: number
): void {
  const { partitions, corners, groundWidth, groundHeight, stands } = config;

  // Base distances from center - gap between field and seating
  const baseGapX = groundWidth / 2 + 40;
  const baseGapY = groundHeight / 2 + 40;

  const sectionGap = 6;

  // For each stand tier (from inner to outer)
  for (let tier = 0; tier < stands; tier++) {
    const tierOffset = tier * (standDepth + standGap);
    const standName = stands > 1 ? STAND_NAMES[tier] : '';

    // Calculate bounds for this tier
    const innerTop = centerY - baseGapY - tierOffset;
    const innerBottom = centerY + baseGapY + tierOffset;
    const innerLeft = centerX - baseGapX - tierOffset;
    const innerRight = centerX + baseGapX + tierOffset;

    const outerTop = innerTop - standDepth;
    const outerLeft = innerLeft - standDepth;

    const cornerSize = corners ? standDepth : 0;

    // North partition (top)
    const northWidth = (innerRight - innerLeft) - (corners ? cornerSize * 2 + sectionGap * 2 : 0);
    const northStartX = innerLeft + (corners ? cornerSize + sectionGap : 0);
    createRectPartitionSections(layout, floorId, partitions.north, standName, tier,
      northStartX, outerTop, northWidth, standDepth, sectionGap, false, stands);

    // South partition (bottom)
    createRectPartitionSections(layout, floorId, partitions.south, standName, tier,
      northStartX, innerBottom + sectionGap, northWidth, standDepth, sectionGap, false, stands);

    // East partition (right)
    const eastHeight = (innerBottom - innerTop) - (corners ? cornerSize * 2 + sectionGap * 2 : 0);
    const eastStartY = innerTop + (corners ? cornerSize + sectionGap : 0);
    createRectPartitionSections(layout, floorId, partitions.east, standName, tier,
      innerRight + sectionGap, eastStartY, standDepth, eastHeight, sectionGap, true, stands);

    // West partition (left)
    createRectPartitionSections(layout, floorId, partitions.west, standName, tier,
      outerLeft, eastStartY, standDepth, eastHeight, sectionGap, true, stands);

    // Corners
    if (corners) {
      const cornerColor = adjustColor(PARTITION_COLORS.corner, STAND_TIER_ADJUSTMENTS[tier]);
      const cornerName = (name: string) => stands > 1 ? `${name} ${standName}` : name;

      // NW corner
      createRectSection(layout, floorId, cornerName('NW Corner'),
        outerLeft, outerTop, cornerSize - sectionGap / 2, cornerSize - sectionGap / 2, cornerColor);
      // NE corner
      createRectSection(layout, floorId, cornerName('NE Corner'),
        innerRight + sectionGap / 2, outerTop, cornerSize - sectionGap / 2, cornerSize - sectionGap / 2, cornerColor);
      // SW corner
      createRectSection(layout, floorId, cornerName('SW Corner'),
        outerLeft, innerBottom + sectionGap / 2, cornerSize - sectionGap / 2, cornerSize - sectionGap / 2, cornerColor);
      // SE corner
      createRectSection(layout, floorId, cornerName('SE Corner'),
        innerRight + sectionGap / 2, innerBottom + sectionGap / 2, cornerSize - sectionGap / 2, cornerSize - sectionGap / 2, cornerColor);
    }
  }

  // Add partition labels
  const totalDepth = stands * (standDepth + standGap);
  addLabel(layout, centerX, centerY - baseGapY - totalDepth - 20, partitions.north.name, 16, partitions.north.color);
  addLabel(layout, centerX, centerY + baseGapY + totalDepth + 30, partitions.south.name, 16, partitions.south.color);
  addLabel(layout, centerX + baseGapX + totalDepth + 40, centerY, partitions.east.name, 16, partitions.east.color);
  addLabel(layout, centerX - baseGapX - totalDepth - 40, centerY, partitions.west.name, 16, partitions.west.color);
}

function createRectPartitionSections(
  layout: VenueLayout,
  floorId: string,
  partition: PartitionConfig,
  standName: string,
  tierIndex: number,
  x: number,
  y: number,
  width: number,
  height: number,
  gap: number,
  isVertical: boolean,
  totalStands: number
): void {
  const padding = 3;

  if (isVertical) {
    // Vertical partition (East/West) - sections stacked vertically
    const sectionHeight = (height - padding * 2 - (partition.sections - 1) * gap) / partition.sections;

    for (let i = 0; i < partition.sections; i++) {
      const secY = y + padding + i * (sectionHeight + gap);

      let sectionName: string;
      if (totalStands > 1 && partition.sections > 1) {
        sectionName = `${partition.name} ${standName} - Sec ${i + 1}`;
      } else if (totalStands > 1) {
        sectionName = `${partition.name} ${standName}`;
      } else if (partition.sections > 1) {
        sectionName = `${partition.name} - Section ${i + 1}`;
      } else {
        sectionName = partition.name;
      }

      const sectionColor = adjustColor(partition.color, STAND_TIER_ADJUSTMENTS[tierIndex] + (i - partition.sections / 2) * 8);

      createRectSection(layout, floorId, sectionName,
        x + padding, secY, width - padding * 2, sectionHeight, sectionColor);
    }
  } else {
    // Horizontal partition (North/South) - sections side by side
    const sectionWidth = (width - padding * 2 - (partition.sections - 1) * gap) / partition.sections;

    for (let i = 0; i < partition.sections; i++) {
      const secX = x + padding + i * (sectionWidth + gap);

      let sectionName: string;
      if (totalStands > 1 && partition.sections > 1) {
        sectionName = `${partition.name} ${standName} - Sec ${i + 1}`;
      } else if (totalStands > 1) {
        sectionName = `${partition.name} ${standName}`;
      } else if (partition.sections > 1) {
        sectionName = `${partition.name} - Section ${i + 1}`;
      } else {
        sectionName = partition.name;
      }

      const sectionColor = adjustColor(partition.color, STAND_TIER_ADJUSTMENTS[tierIndex] + (i - partition.sections / 2) * 8);

      createRectSection(layout, floorId, sectionName,
        secX, y + padding, sectionWidth, height - padding * 2, sectionColor);
    }
  }
}

function createRectSection(
  layout: VenueLayout,
  floorId: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string
): void {
  const sectionId = uuidv4();
  layout.sections[sectionId] = {
    nodeId: sectionId,
    type: 'section',
    name,
    x, y, width, height,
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

  // Add section label
  const shortName = name.includes(' - ') ? name.split(' - ').pop() || name : name;
  addLabel(layout, x + width / 2, y + height / 2, shortName, 10, '#FFFFFF');
}

// ============================================
// HELPER FUNCTIONS
// ============================================
function addLabel(
  layout: VenueLayout,
  x: number,
  y: number,
  text: string,
  fontSize: number = 14,
  fill: string = '#9CA3AF'
): void {
  const labelId = uuidv4();
  layout.labels[labelId] = {
    nodeId: labelId,
    type: 'label',
    name: text,
    x: x - (text.length * fontSize * 0.3),
    y: y - fontSize / 2,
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

function addEntranceLabels(
  layout: VenueLayout,
  centerX: number,
  centerY: number,
  config: StadiumConfig,
  totalDepth: number
): void {
  const offset = Math.max(config.groundWidth, config.groundHeight) / 2 + totalDepth + 100;

  addLabel(layout, centerX, centerY - offset, 'ENTRANCE NORTH', 12, '#60A5FA');
  addLabel(layout, centerX, centerY + offset, 'ENTRANCE SOUTH', 12, '#60A5FA');
  addLabel(layout, centerX - offset, centerY, 'ENTRANCE WEST', 12, '#60A5FA');
  addLabel(layout, centerX + offset, centerY, 'ENTRANCE EAST', 12, '#60A5FA');
}

function adjustColor(hex: string, amount: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
  return '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
