import { z } from 'zod';

// Business Types
export type BusinessType = 'cinema' | 'bus' | 'stadium' | 'auditorium' | 'custom';

// Stadium Configuration Types
export type GroundShape = 'rectangle' | 'square' | 'circle' | 'oval';
export type StadiumShape = 'rectangle' | 'square' | 'circle' | 'oval';

// Partition = horizontal area around stadium (North, South, East, West)
export interface PartitionConfig {
  name: string;
  sections: number; // number of horizontal sections in this partition
  color: string;
}

// Stadium Configuration
export interface StadiumConfig {
  groundShape: GroundShape;
  stadiumShape: StadiumShape;
  // Partition configurations (horizontal divisions around the field)
  partitions: {
    north: PartitionConfig;
    south: PartitionConfig;
    east: PartitionConfig;
    west: PartitionConfig;
  };
  corners: boolean; // include corner partitions
  // Stands = vertical tiers (e.g., Lower Stand, Upper Stand)
  stands: number; // number of vertical tiers (1 = single level, 2 = lower + upper, etc.)
  // Sizing
  groundWidth: number;
  groundHeight: number;
  rowsPerStand: number; // rows in each stand/tier
  seatSize: number;
}

// Seat Shapes
export type SeatShape = 'SQUARE' | 'ROUNDED' | 'CIRCLE' | 'DIAMOND' | 'CUSTOM_SVG';

// Seat Status
export type SeatStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED' | 'UNDER_MAINTENANCE';

// Accessibility Flags
export type AccessibilityFlag = 'WHEELCHAIR' | 'COMPANION' | 'AISLE' | 'RESTRICTED_VIEW' | 'EXIT_ROW';

// Pricing Condition
export type PricingCondition = 'ALWAYS' | 'WEEKEND' | 'WEEKDAY' | 'DATE_RANGE' | 'CUSTOM';

// Pricing Modifier Type
export type PricingModifierType = 'FIXED_PRICE' | 'ADD_AMOUNT' | 'SUBTRACT_AMOUNT' | 'MULTIPLY_FACTOR';

// Surcharge Type
export type SurchargeType = 'FIXED' | 'PERCENT';

// Row Direction
export type RowDirection = 'LTR' | 'RTL';

// Tool Types
export type ToolType =
  | 'select'
  | 'lasso'
  | 'deepSelect'
  | 'seatStamp'
  | 'rowGenerator'
  | 'arcGenerator'
  | 'gridGenerator'
  | 'sectionFrame'
  | 'textLabel'
  | 'shapeTool'
  | 'pan';

// Surcharge
export interface Surcharge {
  label: string;
  amount: number;
  type: SurchargeType;
}

// Discount
export interface Discount {
  label: string;
  amount: number;
  type: SurchargeType;
  validUntil?: string;
}

// Seat Type
export interface SeatType {
  typeId: string;
  name: string;
  icon: string;
  defaultColor: string;
  defaultShape: SeatShape;
  defaultWidth: number;
  defaultHeight: number;
  defaultBasePrice: number;
  defaultCurrency: string;
  tags: string[];
}

// Pricing Tier
export interface PricingTier {
  tierId: string;
  name: string;
  condition: PricingCondition;
  conditionValue?: string;
  modifierType: PricingModifierType;
  modifierValue: number;
  priority: number;
}

// Position
export interface Position {
  x: number;
  y: number;
}

// Dimensions
export interface Dimensions {
  width: number;
  height: number;
}

// Base Node
export interface BaseNode {
  nodeId: string;
  name?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  visible: boolean;
  locked: boolean;
}

// Seat Node
export interface SeatNode extends BaseNode {
  type: 'seat';
  sectionId: string;
  rowId: string;
  displayRow: string;
  displayNumber: string;
  internalCode?: string;
  seatTypeId: string;
  category?: string;
  status: SeatStatus;
  accessibilityFlags: AccessibilityFlag[];
  basePrice: number;
  currency: string;
  pricingTierIds: string[];
  surcharges: Surcharge[];
  discount?: Discount;
  shape: SeatShape;
  colorOverride?: string;
  label?: string;
}

// Row Node
export interface RowNode extends BaseNode {
  type: 'row';
  sectionId: string;
  displayLabel: string;
  direction: RowDirection;
  seatSpacing: number;
  curveRadius?: number;
  curveCenter?: Position;
  seatIds: string[];
  aislePositions: number[];
}

// Section Node
export interface SectionNode extends BaseNode {
  type: 'section';
  floorId: string;
  displayName: string;
  color: string;
  rowIds: string[];
}

// Floor Node
export interface FloorNode {
  floorId: string;
  displayName: string;
  order: number;
  referenceImage?: string;
  visible: boolean;
  sectionIds: string[];
}

// Standing Block Node
export interface StandingBlockNode extends BaseNode {
  type: 'standingBlock';
  sectionId: string;
  capacity: number;
  basePrice: number;
  currency: string;
  color: string;
}

// Shape Node
export interface ShapeNode extends BaseNode {
  type: 'shape';
  shapeType: 'rectangle' | 'ellipse' | 'polygon' | 'line' | 'stage' | 'screen' | 'field';
  fill: string;
  stroke: string;
  strokeWidth: number;
  points?: number[];
}

// Label Node
export interface LabelNode extends BaseNode {
  type: 'label';
  text: string;
  fontSize: number;
  fontFamily: string;
  fill: string;
  align: 'left' | 'center' | 'right';
}

// Group Node
export interface GroupNode extends BaseNode {
  type: 'group';
  childIds: string[];
}

// Layer
export interface Layer {
  layerId: string;
  name: string;
  floorId: string;
  order: number;
  visible: boolean;
  locked: boolean;
  nodeIds: string[];
}

// Venue Meta
export interface VenueMeta {
  venueId: string;
  name: string;
  businessType: BusinessType;
  currency: string;
  timezone: string;
  createdAt: string;
  updatedAt: string;
  schemaVersion: string;
}

// Canvas Settings
export interface CanvasSettings {
  width: number;
  height: number;
  backgroundColor: string;
  gridSize: number;
  gridColor: string;
  showGrid: boolean;
  snapEnabled: boolean;
  snapSize: number;
  showGuides: boolean;
  showRulers: boolean;
}

// Venue Layout
export interface VenueLayout {
  meta: VenueMeta;
  canvasSettings: CanvasSettings;
  floors: FloorNode[];
  layers: Layer[];
  seats: Record<string, SeatNode>;
  rows: Record<string, RowNode>;
  sections: Record<string, SectionNode>;
  standingBlocks: Record<string, StandingBlockNode>;
  shapes: Record<string, ShapeNode>;
  labels: Record<string, LabelNode>;
  groups: Record<string, GroupNode>;
  seatTypes: SeatType[];
  pricingTiers: PricingTier[];
}

// Template
export interface Template {
  templateId: string;
  name: string;
  description: string;
  businessType: BusinessType;
  thumbnail?: string;
  layout: VenueLayout;
  isSystem: boolean;
  createdAt: string;
}

// Venue Summary (for list view)
export interface VenueSummary {
  venueId: string;
  name: string;
  businessType: BusinessType;
  seatCount: number;
  floorCount: number;
  lastModified: string;
  thumbnail?: string;
}

// All Node Types Union
export type CanvasNode = SeatNode | RowNode | SectionNode | StandingBlockNode | ShapeNode | LabelNode | GroupNode;

// Context Menu Item
export interface ContextMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  icon?: string;
  disabled?: boolean;
  danger?: boolean;
  separator?: boolean;
  action?: () => void;
}

// Toast
export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

// Modal
export interface Modal {
  id: string;
  component: React.ComponentType<any>;
  props?: Record<string, any>;
}

// Drag State
export interface DragState {
  isDragging: boolean;
  nodeIds: string[];
  startPos: Position;
  currentPos: Position;
}

// Selection Box
export interface SelectionBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

// History Action
export interface HistoryAction {
  type: string;
  timestamp: number;
  description: string;
}

// Export Options
export interface ExportOptions {
  prettyPrint: boolean;
  includeInactive: boolean;
  includeCoordinates: boolean;
  floorIds?: string[];
}

// Import Result
export interface ImportResult {
  success: boolean;
  errors: string[];
  warnings: string[];
  layout?: VenueLayout;
}

// Validation Error
export interface ValidationError {
  nodeId: string;
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

// Default Seat Types
export const DEFAULT_SEAT_TYPES: SeatType[] = [
  {
    typeId: 'standard',
    name: 'Standard',
    icon: '🪑',
    defaultColor: '#22C55E',
    defaultShape: 'ROUNDED',
    defaultWidth: 30,
    defaultHeight: 30,
    defaultBasePrice: 10,
    defaultCurrency: 'USD',
    tags: ['general'],
  },
  {
    typeId: 'premium',
    name: 'Premium',
    icon: '⭐',
    defaultColor: '#A855F7',
    defaultShape: 'ROUNDED',
    defaultWidth: 32,
    defaultHeight: 32,
    defaultBasePrice: 25,
    defaultCurrency: 'USD',
    tags: ['premium'],
  },
  {
    typeId: 'vip',
    name: 'VIP',
    icon: '👑',
    defaultColor: '#EAB308',
    defaultShape: 'ROUNDED',
    defaultWidth: 36,
    defaultHeight: 36,
    defaultBasePrice: 50,
    defaultCurrency: 'USD',
    tags: ['vip', 'premium'],
  },
  {
    typeId: 'wheelchair',
    name: 'Wheelchair',
    icon: '♿',
    defaultColor: '#06B6D4',
    defaultShape: 'SQUARE',
    defaultWidth: 40,
    defaultHeight: 40,
    defaultBasePrice: 10,
    defaultCurrency: 'USD',
    tags: ['accessibility'],
  },
  {
    typeId: 'companion',
    name: 'Companion',
    icon: '👥',
    defaultColor: '#0EA5E9',
    defaultShape: 'ROUNDED',
    defaultWidth: 30,
    defaultHeight: 30,
    defaultBasePrice: 10,
    defaultCurrency: 'USD',
    tags: ['accessibility'],
  },
  {
    typeId: 'restricted',
    name: 'Restricted View',
    icon: '👁️',
    defaultColor: '#F97316',
    defaultShape: 'ROUNDED',
    defaultWidth: 30,
    defaultHeight: 30,
    defaultBasePrice: 8,
    defaultCurrency: 'USD',
    tags: ['restricted'],
  },
  {
    typeId: 'staff',
    name: 'Staff',
    icon: '👤',
    defaultColor: '#6B7280',
    defaultShape: 'SQUARE',
    defaultWidth: 28,
    defaultHeight: 28,
    defaultBasePrice: 0,
    defaultCurrency: 'USD',
    tags: ['internal'],
  },
  {
    typeId: 'standing',
    name: 'Standing',
    icon: '🧍',
    defaultColor: '#84CC16',
    defaultShape: 'CIRCLE',
    defaultWidth: 24,
    defaultHeight: 24,
    defaultBasePrice: 5,
    defaultCurrency: 'USD',
    tags: ['general'],
  },
  {
    typeId: 'unavailable',
    name: 'Unavailable',
    icon: '🚫',
    defaultColor: '#EF4444',
    defaultShape: 'SQUARE',
    defaultWidth: 30,
    defaultHeight: 30,
    defaultBasePrice: 0,
    defaultCurrency: 'USD',
    tags: ['blocked'],
  },
];

// Zod Schemas for validation
export const SeatNodeSchema = z.object({
  nodeId: z.string().uuid(),
  type: z.literal('seat'),
  name: z.string().optional(),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number(),
  visible: z.boolean(),
  locked: z.boolean(),
  sectionId: z.string(),
  rowId: z.string(),
  displayRow: z.string(),
  displayNumber: z.string(),
  internalCode: z.string().optional(),
  seatTypeId: z.string(),
  category: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'BLOCKED', 'UNDER_MAINTENANCE']),
  accessibilityFlags: z.array(z.enum(['WHEELCHAIR', 'COMPANION', 'AISLE', 'RESTRICTED_VIEW', 'EXIT_ROW'])),
  basePrice: z.number().nonnegative(),
  currency: z.string(),
  pricingTierIds: z.array(z.string()),
  surcharges: z.array(z.object({
    label: z.string(),
    amount: z.number(),
    type: z.enum(['FIXED', 'PERCENT']),
  })),
  discount: z.object({
    label: z.string(),
    amount: z.number(),
    type: z.enum(['FIXED', 'PERCENT']),
    validUntil: z.string().optional(),
  }).optional(),
  shape: z.enum(['SQUARE', 'ROUNDED', 'CIRCLE', 'DIAMOND', 'CUSTOM_SVG']),
  colorOverride: z.string().optional(),
  label: z.string().optional(),
});

export const VenueLayoutSchema = z.object({
  meta: z.object({
    venueId: z.string().uuid(),
    name: z.string().min(1),
    businessType: z.enum(['cinema', 'bus', 'stadium', 'auditorium', 'custom']),
    currency: z.string(),
    timezone: z.string(),
    createdAt: z.string(),
    updatedAt: z.string(),
    schemaVersion: z.string(),
  }),
  canvasSettings: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
    backgroundColor: z.string(),
    gridSize: z.number().positive(),
    gridColor: z.string(),
    showGrid: z.boolean(),
    snapEnabled: z.boolean(),
    snapSize: z.number().positive(),
    showGuides: z.boolean(),
    showRulers: z.boolean(),
  }),
  floors: z.array(z.object({
    floorId: z.string().uuid(),
    displayName: z.string(),
    order: z.number(),
    referenceImage: z.string().optional(),
    visible: z.boolean(),
    sectionIds: z.array(z.string()),
  })),
  layers: z.array(z.object({
    layerId: z.string().uuid(),
    name: z.string(),
    floorId: z.string(),
    order: z.number(),
    visible: z.boolean(),
    locked: z.boolean(),
    nodeIds: z.array(z.string()),
  })),
  seats: z.record(z.string(), SeatNodeSchema),
  rows: z.record(z.string(), z.any()),
  sections: z.record(z.string(), z.any()),
  standingBlocks: z.record(z.string(), z.any()),
  shapes: z.record(z.string(), z.any()),
  labels: z.record(z.string(), z.any()),
  groups: z.record(z.string(), z.any()),
  seatTypes: z.array(z.object({
    typeId: z.string(),
    name: z.string(),
    icon: z.string(),
    defaultColor: z.string(),
    defaultShape: z.enum(['SQUARE', 'ROUNDED', 'CIRCLE', 'DIAMOND', 'CUSTOM_SVG']),
    defaultWidth: z.number().positive(),
    defaultHeight: z.number().positive(),
    defaultBasePrice: z.number().nonnegative(),
    defaultCurrency: z.string(),
    tags: z.array(z.string()),
  })),
  pricingTiers: z.array(z.object({
    tierId: z.string(),
    name: z.string(),
    condition: z.enum(['ALWAYS', 'WEEKEND', 'WEEKDAY', 'DATE_RANGE', 'CUSTOM']),
    conditionValue: z.string().optional(),
    modifierType: z.enum(['FIXED_PRICE', 'ADD_AMOUNT', 'SUBTRACT_AMOUNT', 'MULTIPLY_FACTOR']),
    modifierValue: z.number(),
    priority: z.number(),
  })),
});
