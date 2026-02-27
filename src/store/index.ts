import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { v4 as uuidv4 } from 'uuid';
import superjson from 'superjson';
import {
  VenueLayout,
  SeatNode,
  RowNode,
  SectionNode,
  FloorNode,
  Layer,
  SeatType,
  PricingTier,
  Template,
  VenueSummary,
  ToolType,
  Position,
  DragState,
  Toast,
  Modal,
  ContextMenuItem,
  CanvasNode,
  ShapeNode,
  LabelNode,
  BusinessType,
  DEFAULT_SEAT_TYPES,
  CanvasSettings,
  VenueMeta,
  StandingBlockNode,
  GroupNode,
} from '@/types';

// Create default venue layout
const createDefaultLayout = (name: string, businessType: BusinessType): VenueLayout => {
  const venueId = uuidv4();
  const floorId = uuidv4();
  const now = new Date().toISOString();

  return {
    meta: {
      venueId,
      name,
      businessType,
      currency: 'USD',
      timezone: 'America/New_York',
      createdAt: now,
      updatedAt: now,
      schemaVersion: '1.0.0',
    },
    canvasSettings: {
      width: 2000,
      height: 1500,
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
        displayName: 'Floor 1',
        order: 1,
        visible: true,
        sectionIds: [],
      },
    ],
    layers: [
      {
        layerId: uuidv4(),
        name: 'Background',
        floorId,
        order: 0,
        visible: true,
        locked: true,
        nodeIds: [],
      },
      {
        layerId: uuidv4(),
        name: 'Sections',
        floorId,
        order: 1,
        visible: true,
        locked: false,
        nodeIds: [],
      },
      {
        layerId: uuidv4(),
        name: 'Seats',
        floorId,
        order: 2,
        visible: true,
        locked: false,
        nodeIds: [],
      },
      {
        layerId: uuidv4(),
        name: 'Labels',
        floorId,
        order: 3,
        visible: true,
        locked: false,
        nodeIds: [],
      },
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
};

// Editor Slice Interface
interface EditorSlice {
  activeTool: ToolType;
  activeFloorId: string | null;
  activeLayerId: string | null;
  selectedNodeIds: string[];
  zoom: number;
  panOffset: Position;
  isPreviewMode: boolean;
  isDirty: boolean;
  cursorPosition: Position;
  selectionBox: { x: number; y: number; width: number; height: number } | null;

  setActiveTool: (tool: ToolType) => void;
  setActiveFloor: (floorId: string) => void;
  setActiveLayer: (layerId: string) => void;
  selectNodes: (nodeIds: string[], append?: boolean) => void;
  deselectAll: () => void;
  setZoom: (zoom: number) => void;
  setPanOffset: (offset: Position) => void;
  setPreviewMode: (isPreview: boolean) => void;
  setDirty: (isDirty: boolean) => void;
  setCursorPosition: (pos: Position) => void;
  setSelectionBox: (box: { x: number; y: number; width: number; height: number } | null) => void;
}

// Venue Slice Interface
interface VenueSlice {
  currentVenue: VenueLayout | null;
  venues: VenueSummary[];

  createVenue: (name: string, businessType: BusinessType) => string;
  loadVenue: (venueId: string) => void;
  saveVenue: () => void;
  updateVenueMeta: (meta: Partial<VenueMeta>) => void;
  updateCanvasSettings: (settings: Partial<CanvasSettings>) => void;
  deleteVenue: (venueId: string) => void;

  // Floor operations
  addFloor: (name: string) => string;
  updateFloor: (floorId: string, updates: Partial<FloorNode>) => void;
  deleteFloor: (floorId: string) => void;
  reorderFloors: (floorIds: string[]) => void;

  // Layer operations
  addLayer: (floorId: string, name: string) => string;
  updateLayer: (layerId: string, updates: Partial<Layer>) => void;
  deleteLayer: (layerId: string) => void;
  reorderLayers: (layerIds: string[]) => void;

  // Section operations
  addSection: (floorId: string, section: Omit<SectionNode, 'nodeId' | 'type'>) => string;
  updateSection: (sectionId: string, updates: Partial<SectionNode>) => void;
  deleteSection: (sectionId: string) => void;

  // Row operations
  addRow: (sectionId: string, row: Omit<RowNode, 'nodeId' | 'type'>) => string;
  updateRow: (rowId: string, updates: Partial<RowNode>) => void;
  deleteRow: (rowId: string) => void;

  // Seat operations
  addSeat: (rowId: string, seat: Omit<SeatNode, 'nodeId' | 'type'>) => string;
  addSeats: (seats: Omit<SeatNode, 'nodeId' | 'type'>[]) => string[];
  updateSeat: (seatId: string, updates: Partial<SeatNode>) => void;
  updateSeats: (seatIds: string[], updates: Partial<SeatNode>) => void;
  deleteSeat: (seatId: string) => void;
  deleteSeats: (seatIds: string[]) => void;

  // Shape operations
  addShape: (shape: Omit<ShapeNode, 'nodeId'>) => string;
  updateShape: (shapeId: string, updates: Partial<ShapeNode>) => void;
  deleteShape: (shapeId: string) => void;

  // Label operations
  addLabel: (label: Omit<LabelNode, 'nodeId'>) => string;
  updateLabel: (labelId: string, updates: Partial<LabelNode>) => void;
  deleteLabel: (labelId: string) => void;

  // Standing block operations
  addStandingBlock: (block: Omit<StandingBlockNode, 'nodeId'>) => string;
  updateStandingBlock: (blockId: string, updates: Partial<StandingBlockNode>) => void;
  deleteStandingBlock: (blockId: string) => void;

  // Group operations
  groupNodes: (nodeIds: string[]) => string;
  ungroupNodes: (groupId: string) => void;

  // Seat type operations
  addSeatType: (seatType: Omit<SeatType, 'typeId'>) => string;
  updateSeatType: (typeId: string, updates: Partial<SeatType>) => void;
  deleteSeatType: (typeId: string) => void;

  // Pricing tier operations
  addPricingTier: (tier: Omit<PricingTier, 'tierId'>) => string;
  updatePricingTier: (tierId: string, updates: Partial<PricingTier>) => void;
  deletePricingTier: (tierId: string) => void;

  // Node movement
  moveNodes: (nodeIds: string[], deltaX: number, deltaY: number) => void;
  rotateNodes: (nodeIds: string[], angle: number) => void;
  scaleNodes: (nodeIds: string[], scaleX: number, scaleY: number) => void;

  // Import/Export
  exportLayout: () => VenueLayout | null;
  importLayout: (layout: VenueLayout) => void;
}

// History Slice Interface
interface HistorySlice {
  pastStates: VenueLayout[];
  futureStates: VenueLayout[];
  historyIndex: number;
  maxHistoryLength: number;

  pushSnapshot: (action: string) => void;
  undo: () => void;
  redo: () => void;
  clearHistory: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

// UI Slice Interface
interface UISlice {
  rightPanelTab: string;
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  contextMenu: { x: number; y: number; items: ContextMenuItem[] } | null;
  modalStack: Modal[];
  toastQueue: Toast[];
  dragState: DragState;

  setRightPanelTab: (tab: string) => void;
  setLeftPanelOpen: (open: boolean) => void;
  setRightPanelOpen: (open: boolean) => void;
  showContextMenu: (x: number, y: number, items: ContextMenuItem[]) => void;
  hideContextMenu: () => void;
  pushModal: (modal: Modal) => void;
  popModal: () => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  setDragState: (state: Partial<DragState>) => void;
}

// Template Slice Interface
interface TemplateSlice {
  templates: Template[];

  loadTemplates: () => void;
  saveTemplate: (name: string, description: string, layout: VenueLayout) => string;
  deleteTemplate: (templateId: string) => void;
  applyTemplate: (templateId: string) => void;
}

// Combined Store Type
type StoreState = EditorSlice & VenueSlice & HistorySlice & UISlice & TemplateSlice;

// Custom storage for superjson serialization
const customStorage = {
  getItem: (name: string) => {
    const str = localStorage.getItem(name);
    if (!str) return null;
    try {
      return superjson.parse(str);
    } catch {
      return JSON.parse(str);
    }
  },
  setItem: (name: string, value: unknown) => {
    localStorage.setItem(name, superjson.stringify(value));
  },
  removeItem: (name: string) => {
    localStorage.removeItem(name);
  },
};

export const useStore = create<StoreState>()(
  subscribeWithSelector(
    persist(
      immer((set, get) => ({
        // Editor Slice State
        activeTool: 'select' as ToolType,
        activeFloorId: null,
        activeLayerId: null,
        selectedNodeIds: [],
        zoom: 1,
        panOffset: { x: 0, y: 0 },
        isPreviewMode: false,
        isDirty: false,
        cursorPosition: { x: 0, y: 0 },
        selectionBox: null,

        // Editor Slice Actions
        setActiveTool: (tool) =>
          set((state) => {
            state.activeTool = tool;
          }),

        setActiveFloor: (floorId) =>
          set((state) => {
            state.activeFloorId = floorId;
            state.selectedNodeIds = [];
          }),

        setActiveLayer: (layerId) =>
          set((state) => {
            state.activeLayerId = layerId;
          }),

        selectNodes: (nodeIds, append = false) =>
          set((state) => {
            if (append) {
              const existing = new Set(state.selectedNodeIds);
              nodeIds.forEach((id) => {
                if (existing.has(id)) {
                  existing.delete(id);
                } else {
                  existing.add(id);
                }
              });
              state.selectedNodeIds = Array.from(existing);
            } else {
              state.selectedNodeIds = nodeIds;
            }
          }),

        deselectAll: () =>
          set((state) => {
            state.selectedNodeIds = [];
          }),

        setZoom: (zoom) =>
          set((state) => {
            state.zoom = Math.max(0.1, Math.min(5, zoom));
          }),

        setPanOffset: (offset) =>
          set((state) => {
            state.panOffset = offset;
          }),

        setPreviewMode: (isPreview) =>
          set((state) => {
            state.isPreviewMode = isPreview;
          }),

        setDirty: (isDirty) =>
          set((state) => {
            state.isDirty = isDirty;
          }),

        setCursorPosition: (pos) =>
          set((state) => {
            state.cursorPosition = pos;
          }),

        setSelectionBox: (box) =>
          set((state) => {
            state.selectionBox = box;
          }),

        // Venue Slice State
        currentVenue: null,
        venues: [],

        // Venue Slice Actions
        createVenue: (name, businessType) => {
          const layout = createDefaultLayout(name, businessType);
          set((state) => {
            state.currentVenue = layout;
            state.activeFloorId = layout.floors[0].floorId;
            state.activeLayerId = layout.layers.find((l) => l.name === 'Seats')?.layerId || layout.layers[0].layerId;
            state.isDirty = true;
            state.venues.push({
              venueId: layout.meta.venueId,
              name,
              businessType,
              seatCount: 0,
              floorCount: 1,
              lastModified: layout.meta.createdAt,
            });
          });
          get().pushSnapshot('Create venue');
          return layout.meta.venueId;
        },

        loadVenue: (venueId) => {
          const stored = localStorage.getItem(`seatforge:venue:${venueId}:layout`);
          if (stored) {
            try {
              const layout = superjson.parse<VenueLayout>(stored);
              set((state) => {
                state.currentVenue = layout;
                state.activeFloorId = layout.floors[0]?.floorId || null;
                state.activeLayerId = layout.layers.find((l) => l.name === 'Seats')?.layerId || layout.layers[0]?.layerId || null;
                state.isDirty = false;
                state.selectedNodeIds = [];
              });
              get().clearHistory();
            } catch (e) {
              console.error('Failed to load venue:', e);
            }
          }
        },

        saveVenue: () => {
          const now = new Date().toISOString();
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.meta.updatedAt = now;
              state.isDirty = false;
              const venueIdx = state.venues.findIndex((v) => v.venueId === state.currentVenue!.meta.venueId);
              if (venueIdx >= 0) {
                state.venues[venueIdx].lastModified = now;
                state.venues[venueIdx].seatCount = Object.keys(state.currentVenue.seats).length;
                state.venues[venueIdx].floorCount = state.currentVenue.floors.length;
              }
            }
          });
          // Save to localStorage after state update
          const { currentVenue } = get();
          if (currentVenue) {
            localStorage.setItem(`seatforge:venue:${currentVenue.meta.venueId}:layout`, superjson.stringify(currentVenue));
          }
        },

        updateVenueMeta: (meta) =>
          set((state) => {
            if (state.currentVenue) {
              Object.assign(state.currentVenue.meta, meta);
              state.isDirty = true;
            }
          }),

        updateCanvasSettings: (settings) =>
          set((state) => {
            if (state.currentVenue) {
              Object.assign(state.currentVenue.canvasSettings, settings);
              state.isDirty = true;
            }
          }),

        deleteVenue: (venueId) => {
          localStorage.removeItem(`seatforge:venue:${venueId}:layout`);
          set((state) => {
            state.venues = state.venues.filter((v) => v.venueId !== venueId);
            if (state.currentVenue?.meta.venueId === venueId) {
              state.currentVenue = null;
              state.activeFloorId = null;
              state.activeLayerId = null;
            }
          });
        },

        // Floor operations
        addFloor: (name) => {
          const floorId = uuidv4();
          set((state) => {
            if (state.currentVenue) {
              const maxOrder = Math.max(...state.currentVenue.floors.map((f) => f.order), 0);
              state.currentVenue.floors.push({
                floorId,
                displayName: name,
                order: maxOrder + 1,
                visible: true,
                sectionIds: [],
              });
              // Add default layers for the new floor
              ['Background', 'Sections', 'Seats', 'Labels'].forEach((layerName, idx) => {
                state.currentVenue!.layers.push({
                  layerId: uuidv4(),
                  name: layerName,
                  floorId,
                  order: idx,
                  visible: true,
                  locked: layerName === 'Background',
                  nodeIds: [],
                });
              });
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Add floor');
          return floorId;
        },

        updateFloor: (floorId, updates) =>
          set((state) => {
            if (state.currentVenue) {
              const floor = state.currentVenue.floors.find((f) => f.floorId === floorId);
              if (floor) {
                Object.assign(floor, updates);
                state.isDirty = true;
              }
            }
          }),

        deleteFloor: (floorId) => {
          set((state) => {
            if (state.currentVenue && state.currentVenue.floors.length > 1) {
              // Delete all sections, rows, and seats on this floor
              const sections = Object.values(state.currentVenue.sections).filter((s) => s.floorId === floorId);
              sections.forEach((section) => {
                const rows = Object.values(state.currentVenue!.rows).filter((r) => r.sectionId === section.nodeId);
                rows.forEach((row) => {
                  row.seatIds.forEach((seatId) => {
                    delete state.currentVenue!.seats[seatId];
                  });
                  delete state.currentVenue!.rows[row.nodeId];
                });
                delete state.currentVenue!.sections[section.nodeId];
              });
              // Delete layers
              state.currentVenue.layers = state.currentVenue.layers.filter((l) => l.floorId !== floorId);
              // Delete floor
              state.currentVenue.floors = state.currentVenue.floors.filter((f) => f.floorId !== floorId);
              if (state.activeFloorId === floorId) {
                state.activeFloorId = state.currentVenue.floors[0]?.floorId || null;
              }
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Delete floor');
        },

        reorderFloors: (floorIds) =>
          set((state) => {
            if (state.currentVenue) {
              floorIds.forEach((id, idx) => {
                const floor = state.currentVenue!.floors.find((f) => f.floorId === id);
                if (floor) floor.order = idx + 1;
              });
              state.currentVenue.floors.sort((a, b) => a.order - b.order);
              state.isDirty = true;
            }
          }),

        // Layer operations
        addLayer: (floorId, name) => {
          const layerId = uuidv4();
          set((state) => {
            if (state.currentVenue) {
              const floorLayers = state.currentVenue.layers.filter((l) => l.floorId === floorId);
              const maxOrder = Math.max(...floorLayers.map((l) => l.order), -1);
              state.currentVenue.layers.push({
                layerId,
                name,
                floorId,
                order: maxOrder + 1,
                visible: true,
                locked: false,
                nodeIds: [],
              });
              state.isDirty = true;
            }
          });
          return layerId;
        },

        updateLayer: (layerId, updates) =>
          set((state) => {
            if (state.currentVenue) {
              const layer = state.currentVenue.layers.find((l) => l.layerId === layerId);
              if (layer) {
                Object.assign(layer, updates);
                state.isDirty = true;
              }
            }
          }),

        deleteLayer: (layerId) =>
          set((state) => {
            if (state.currentVenue) {
              const layer = state.currentVenue.layers.find((l) => l.layerId === layerId);
              if (layer) {
                // Remove all nodes from this layer
                layer.nodeIds.forEach((nodeId) => {
                  delete state.currentVenue!.seats[nodeId];
                  delete state.currentVenue!.shapes[nodeId];
                  delete state.currentVenue!.labels[nodeId];
                });
                state.currentVenue.layers = state.currentVenue.layers.filter((l) => l.layerId !== layerId);
                state.isDirty = true;
              }
            }
          }),

        reorderLayers: (layerIds) =>
          set((state) => {
            if (state.currentVenue) {
              layerIds.forEach((id, idx) => {
                const layer = state.currentVenue!.layers.find((l) => l.layerId === id);
                if (layer) layer.order = idx;
              });
              state.isDirty = true;
            }
          }),

        // Section operations
        addSection: (floorId, section) => {
          const nodeId = uuidv4();
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.sections[nodeId] = {
                ...section,
                nodeId,
                type: 'section',
              };
              const floor = state.currentVenue.floors.find((f) => f.floorId === floorId);
              if (floor) {
                floor.sectionIds.push(nodeId);
              }
              // Add to sections layer
              const sectionsLayer = state.currentVenue.layers.find((l) => l.floorId === floorId && l.name === 'Sections');
              if (sectionsLayer) {
                sectionsLayer.nodeIds.push(nodeId);
              }
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Add section');
          return nodeId;
        },

        updateSection: (sectionId, updates) =>
          set((state) => {
            if (state.currentVenue && state.currentVenue.sections[sectionId]) {
              Object.assign(state.currentVenue.sections[sectionId], updates);
              state.isDirty = true;
            }
          }),

        deleteSection: (sectionId) => {
          set((state) => {
            if (state.currentVenue && state.currentVenue.sections[sectionId]) {
              const section = state.currentVenue.sections[sectionId];
              // Delete all rows and seats
              section.rowIds.forEach((rowId) => {
                const row = state.currentVenue!.rows[rowId];
                if (row) {
                  row.seatIds.forEach((seatId) => {
                    delete state.currentVenue!.seats[seatId];
                  });
                  delete state.currentVenue!.rows[rowId];
                }
              });
              // Remove from floor
              state.currentVenue.floors.forEach((floor) => {
                floor.sectionIds = floor.sectionIds.filter((id) => id !== sectionId);
              });
              // Remove from layers
              state.currentVenue.layers.forEach((layer) => {
                layer.nodeIds = layer.nodeIds.filter((id) => id !== sectionId);
              });
              delete state.currentVenue.sections[sectionId];
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Delete section');
        },

        // Row operations
        addRow: (sectionId, row) => {
          const nodeId = uuidv4();
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.rows[nodeId] = {
                ...row,
                nodeId,
                type: 'row',
              };
              const section = state.currentVenue.sections[sectionId];
              if (section) {
                section.rowIds.push(nodeId);
              }
              state.isDirty = true;
            }
          });
          return nodeId;
        },

        updateRow: (rowId, updates) =>
          set((state) => {
            if (state.currentVenue && state.currentVenue.rows[rowId]) {
              Object.assign(state.currentVenue.rows[rowId], updates);
              state.isDirty = true;
            }
          }),

        deleteRow: (rowId) => {
          set((state) => {
            if (state.currentVenue && state.currentVenue.rows[rowId]) {
              const row = state.currentVenue.rows[rowId];
              // Delete all seats
              row.seatIds.forEach((seatId) => {
                delete state.currentVenue!.seats[seatId];
              });
              // Remove from section
              Object.values(state.currentVenue.sections).forEach((section) => {
                section.rowIds = section.rowIds.filter((id) => id !== rowId);
              });
              delete state.currentVenue.rows[rowId];
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Delete row');
        },

        // Seat operations
        addSeat: (rowId, seat) => {
          const nodeId = uuidv4();
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.seats[nodeId] = {
                ...seat,
                nodeId,
                type: 'seat',
              };
              const row = state.currentVenue.rows[rowId];
              if (row) {
                row.seatIds.push(nodeId);
              }
              // Add to seats layer
              const seatsLayer = state.currentVenue.layers.find(
                (l) => l.floorId === state.activeFloorId && l.name === 'Seats'
              );
              if (seatsLayer) {
                seatsLayer.nodeIds.push(nodeId);
              }
              state.isDirty = true;
            }
          });
          return nodeId;
        },

        addSeats: (seats) => {
          const nodeIds: string[] = [];
          set((state) => {
            if (state.currentVenue) {
              seats.forEach((seat) => {
                const nodeId = uuidv4();
                nodeIds.push(nodeId);
                state.currentVenue!.seats[nodeId] = {
                  ...seat,
                  nodeId,
                  type: 'seat',
                };
                const row = state.currentVenue!.rows[seat.rowId];
                if (row) {
                  row.seatIds.push(nodeId);
                }
                // Add to seats layer
                const seatsLayer = state.currentVenue!.layers.find(
                  (l) => l.floorId === state.activeFloorId && l.name === 'Seats'
                );
                if (seatsLayer) {
                  seatsLayer.nodeIds.push(nodeId);
                }
              });
              state.isDirty = true;
            }
          });
          get().pushSnapshot(`Add ${seats.length} seats`);
          return nodeIds;
        },

        updateSeat: (seatId, updates) =>
          set((state) => {
            if (state.currentVenue && state.currentVenue.seats[seatId]) {
              Object.assign(state.currentVenue.seats[seatId], updates);
              state.isDirty = true;
            }
          }),

        updateSeats: (seatIds, updates) => {
          set((state) => {
            if (state.currentVenue) {
              seatIds.forEach((seatId) => {
                if (state.currentVenue!.seats[seatId]) {
                  Object.assign(state.currentVenue!.seats[seatId], updates);
                }
              });
              state.isDirty = true;
            }
          });
          get().pushSnapshot(`Update ${seatIds.length} seats`);
        },

        deleteSeat: (seatId) =>
          set((state) => {
            if (state.currentVenue && state.currentVenue.seats[seatId]) {
              const seat = state.currentVenue.seats[seatId];
              // Remove from row
              const row = state.currentVenue.rows[seat.rowId];
              if (row) {
                row.seatIds = row.seatIds.filter((id) => id !== seatId);
              }
              // Remove from layers
              state.currentVenue.layers.forEach((layer) => {
                layer.nodeIds = layer.nodeIds.filter((id) => id !== seatId);
              });
              delete state.currentVenue.seats[seatId];
              state.selectedNodeIds = state.selectedNodeIds.filter((id) => id !== seatId);
              state.isDirty = true;
            }
          }),

        deleteSeats: (seatIds) => {
          set((state) => {
            if (state.currentVenue) {
              seatIds.forEach((seatId) => {
                if (state.currentVenue!.seats[seatId]) {
                  const seat = state.currentVenue!.seats[seatId];
                  // Remove from row
                  const row = state.currentVenue!.rows[seat.rowId];
                  if (row) {
                    row.seatIds = row.seatIds.filter((id) => id !== seatId);
                  }
                  // Remove from layers
                  state.currentVenue!.layers.forEach((layer) => {
                    layer.nodeIds = layer.nodeIds.filter((id) => id !== seatId);
                  });
                  delete state.currentVenue!.seats[seatId];
                }
              });
              state.selectedNodeIds = state.selectedNodeIds.filter((id) => !seatIds.includes(id));
              state.isDirty = true;
            }
          });
          get().pushSnapshot(`Delete ${seatIds.length} seats`);
        },

        // Shape operations
        addShape: (shape) => {
          const nodeId = uuidv4();
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.shapes[nodeId] = {
                ...shape,
                nodeId,
              };
              const bgLayer = state.currentVenue.layers.find(
                (l) => l.floorId === state.activeFloorId && l.name === 'Background'
              );
              if (bgLayer) {
                bgLayer.nodeIds.push(nodeId);
              }
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Add shape');
          return nodeId;
        },

        updateShape: (shapeId, updates) =>
          set((state) => {
            if (state.currentVenue && state.currentVenue.shapes[shapeId]) {
              Object.assign(state.currentVenue.shapes[shapeId], updates);
              state.isDirty = true;
            }
          }),

        deleteShape: (shapeId) =>
          set((state) => {
            if (state.currentVenue && state.currentVenue.shapes[shapeId]) {
              state.currentVenue.layers.forEach((layer) => {
                layer.nodeIds = layer.nodeIds.filter((id) => id !== shapeId);
              });
              delete state.currentVenue.shapes[shapeId];
              state.selectedNodeIds = state.selectedNodeIds.filter((id) => id !== shapeId);
              state.isDirty = true;
            }
          }),

        // Label operations
        addLabel: (label) => {
          const nodeId = uuidv4();
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.labels[nodeId] = {
                ...label,
                nodeId,
              };
              const labelsLayer = state.currentVenue.layers.find(
                (l) => l.floorId === state.activeFloorId && l.name === 'Labels'
              );
              if (labelsLayer) {
                labelsLayer.nodeIds.push(nodeId);
              }
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Add label');
          return nodeId;
        },

        updateLabel: (labelId, updates) =>
          set((state) => {
            if (state.currentVenue && state.currentVenue.labels[labelId]) {
              Object.assign(state.currentVenue.labels[labelId], updates);
              state.isDirty = true;
            }
          }),

        deleteLabel: (labelId) =>
          set((state) => {
            if (state.currentVenue && state.currentVenue.labels[labelId]) {
              state.currentVenue.layers.forEach((layer) => {
                layer.nodeIds = layer.nodeIds.filter((id) => id !== labelId);
              });
              delete state.currentVenue.labels[labelId];
              state.selectedNodeIds = state.selectedNodeIds.filter((id) => id !== labelId);
              state.isDirty = true;
            }
          }),

        // Standing block operations
        addStandingBlock: (block) => {
          const nodeId = uuidv4();
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.standingBlocks[nodeId] = {
                ...block,
                nodeId,
              };
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Add standing block');
          return nodeId;
        },

        updateStandingBlock: (blockId, updates) =>
          set((state) => {
            if (state.currentVenue && state.currentVenue.standingBlocks[blockId]) {
              Object.assign(state.currentVenue.standingBlocks[blockId], updates);
              state.isDirty = true;
            }
          }),

        deleteStandingBlock: (blockId) =>
          set((state) => {
            if (state.currentVenue && state.currentVenue.standingBlocks[blockId]) {
              delete state.currentVenue.standingBlocks[blockId];
              state.selectedNodeIds = state.selectedNodeIds.filter((id) => id !== blockId);
              state.isDirty = true;
            }
          }),

        // Group operations
        groupNodes: (nodeIds) => {
          const groupId = uuidv4();
          set((state) => {
            if (state.currentVenue && nodeIds.length > 1) {
              // Calculate bounds
              let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
              nodeIds.forEach((id) => {
                const seat = state.currentVenue!.seats[id];
                if (seat) {
                  minX = Math.min(minX, seat.x);
                  minY = Math.min(minY, seat.y);
                  maxX = Math.max(maxX, seat.x + seat.width);
                  maxY = Math.max(maxY, seat.y + seat.height);
                }
              });
              state.currentVenue.groups[groupId] = {
                nodeId: groupId,
                type: 'group',
                name: 'Group',
                x: minX,
                y: minY,
                width: maxX - minX,
                height: maxY - minY,
                rotation: 0,
                visible: true,
                locked: false,
                childIds: nodeIds,
              };
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Group nodes');
          return groupId;
        },

        ungroupNodes: (groupId) => {
          set((state) => {
            if (state.currentVenue && state.currentVenue.groups[groupId]) {
              delete state.currentVenue.groups[groupId];
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Ungroup nodes');
        },

        // Seat type operations
        addSeatType: (seatType) => {
          const typeId = uuidv4();
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.seatTypes.push({
                ...seatType,
                typeId,
              });
              state.isDirty = true;
            }
          });
          return typeId;
        },

        updateSeatType: (typeId, updates) =>
          set((state) => {
            if (state.currentVenue) {
              const seatType = state.currentVenue.seatTypes.find((t) => t.typeId === typeId);
              if (seatType) {
                Object.assign(seatType, updates);
                state.isDirty = true;
              }
            }
          }),

        deleteSeatType: (typeId) =>
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.seatTypes = state.currentVenue.seatTypes.filter((t) => t.typeId !== typeId);
              state.isDirty = true;
            }
          }),

        // Pricing tier operations
        addPricingTier: (tier) => {
          const tierId = uuidv4();
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.pricingTiers.push({
                ...tier,
                tierId,
              });
              state.isDirty = true;
            }
          });
          return tierId;
        },

        updatePricingTier: (tierId, updates) =>
          set((state) => {
            if (state.currentVenue) {
              const tier = state.currentVenue.pricingTiers.find((t) => t.tierId === tierId);
              if (tier) {
                Object.assign(tier, updates);
                state.isDirty = true;
              }
            }
          }),

        deletePricingTier: (tierId) =>
          set((state) => {
            if (state.currentVenue) {
              state.currentVenue.pricingTiers = state.currentVenue.pricingTiers.filter((t) => t.tierId !== tierId);
              state.isDirty = true;
            }
          }),

        // Node movement
        moveNodes: (nodeIds, deltaX, deltaY) => {
          set((state) => {
            if (state.currentVenue) {
              nodeIds.forEach((nodeId) => {
                const seat = state.currentVenue!.seats[nodeId];
                if (seat) {
                  seat.x += deltaX;
                  seat.y += deltaY;
                }
                const shape = state.currentVenue!.shapes[nodeId];
                if (shape) {
                  shape.x += deltaX;
                  shape.y += deltaY;
                }
                const label = state.currentVenue!.labels[nodeId];
                if (label) {
                  label.x += deltaX;
                  label.y += deltaY;
                }
              });
              state.isDirty = true;
            }
          });
        },

        rotateNodes: (nodeIds, angle) => {
          set((state) => {
            if (state.currentVenue) {
              nodeIds.forEach((nodeId) => {
                const seat = state.currentVenue!.seats[nodeId];
                if (seat) {
                  seat.rotation = (seat.rotation + angle) % 360;
                }
                const shape = state.currentVenue!.shapes[nodeId];
                if (shape) {
                  shape.rotation = (shape.rotation + angle) % 360;
                }
              });
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Rotate nodes');
        },

        scaleNodes: (nodeIds, scaleX, scaleY) => {
          set((state) => {
            if (state.currentVenue) {
              nodeIds.forEach((nodeId) => {
                const seat = state.currentVenue!.seats[nodeId];
                if (seat) {
                  seat.width *= scaleX;
                  seat.height *= scaleY;
                }
                const shape = state.currentVenue!.shapes[nodeId];
                if (shape) {
                  shape.width *= scaleX;
                  shape.height *= scaleY;
                }
              });
              state.isDirty = true;
            }
          });
          get().pushSnapshot('Scale nodes');
        },

        // Import/Export
        exportLayout: () => {
          return get().currentVenue;
        },

        importLayout: (layout) => {
          set((state) => {
            state.currentVenue = layout;
            state.activeFloorId = layout.floors[0]?.floorId || null;
            state.activeLayerId = layout.layers[0]?.layerId || null;
            state.isDirty = true;
            // Update venues list
            const existingIdx = state.venues.findIndex((v) => v.venueId === layout.meta.venueId);
            const summary: VenueSummary = {
              venueId: layout.meta.venueId,
              name: layout.meta.name,
              businessType: layout.meta.businessType,
              seatCount: Object.keys(layout.seats).length,
              floorCount: layout.floors.length,
              lastModified: layout.meta.updatedAt,
            };
            if (existingIdx >= 0) {
              state.venues[existingIdx] = summary;
            } else {
              state.venues.push(summary);
            }
          });
          get().clearHistory();
          get().pushSnapshot('Import layout');
        },

        // History Slice State
        pastStates: [],
        futureStates: [],
        historyIndex: -1,
        maxHistoryLength: 50,

        // History Slice Actions
        pushSnapshot: (action) =>
          set((state) => {
            if (state.currentVenue) {
              const snapshot = JSON.parse(JSON.stringify(state.currentVenue));
              state.pastStates.push(snapshot);
              if (state.pastStates.length > state.maxHistoryLength) {
                state.pastStates.shift();
              }
              state.futureStates = [];
            }
          }),

        undo: () => {
          const { pastStates, currentVenue } = get();
          if (pastStates.length > 1 && currentVenue) {
            set((state) => {
              const current = state.pastStates.pop()!;
              state.futureStates.push(JSON.parse(JSON.stringify(state.currentVenue)));
              const previous = state.pastStates[state.pastStates.length - 1];
              if (previous) {
                state.currentVenue = JSON.parse(JSON.stringify(previous));
              }
              state.isDirty = true;
            });
          }
        },

        redo: () => {
          const { futureStates } = get();
          if (futureStates.length > 0) {
            set((state) => {
              const next = state.futureStates.pop()!;
              state.pastStates.push(JSON.parse(JSON.stringify(state.currentVenue)));
              state.currentVenue = next;
              state.isDirty = true;
            });
          }
        },

        clearHistory: () =>
          set((state) => {
            state.pastStates = [];
            state.futureStates = [];
            if (state.currentVenue) {
              state.pastStates.push(JSON.parse(JSON.stringify(state.currentVenue)));
            }
          }),

        canUndo: () => get().pastStates.length > 1,
        canRedo: () => get().futureStates.length > 0,

        // UI Slice State
        rightPanelTab: 'properties',
        leftPanelOpen: true,
        rightPanelOpen: true,
        contextMenu: null,
        modalStack: [],
        toastQueue: [],
        dragState: {
          isDragging: false,
          nodeIds: [],
          startPos: { x: 0, y: 0 },
          currentPos: { x: 0, y: 0 },
        },

        // UI Slice Actions
        setRightPanelTab: (tab) =>
          set((state) => {
            state.rightPanelTab = tab;
          }),

        setLeftPanelOpen: (open) =>
          set((state) => {
            state.leftPanelOpen = open;
          }),

        setRightPanelOpen: (open) =>
          set((state) => {
            state.rightPanelOpen = open;
          }),

        showContextMenu: (x, y, items) =>
          set((state) => {
            state.contextMenu = { x, y, items };
          }),

        hideContextMenu: () =>
          set((state) => {
            state.contextMenu = null;
          }),

        pushModal: (modal) =>
          set((state) => {
            state.modalStack.push(modal);
          }),

        popModal: () =>
          set((state) => {
            state.modalStack.pop();
          }),

        addToast: (toast) =>
          set((state) => {
            state.toastQueue.push({
              ...toast,
              id: uuidv4(),
            });
          }),

        removeToast: (id) =>
          set((state) => {
            state.toastQueue = state.toastQueue.filter((t) => t.id !== id);
          }),

        setDragState: (dragState) =>
          set((state) => {
            Object.assign(state.dragState, dragState);
          }),

        // Template Slice State
        templates: [],

        // Template Slice Actions
        loadTemplates: () => {
          const stored = localStorage.getItem('seatforge:templates');
          if (stored) {
            try {
              const templates = superjson.parse<Template[]>(stored);
              set((state) => {
                state.templates = templates;
              });
            } catch (e) {
              console.error('Failed to load templates:', e);
            }
          }
        },

        saveTemplate: (name, description, layout) => {
          const templateId = uuidv4();
          set((state) => {
            const template: Template = {
              templateId,
              name,
              description,
              businessType: layout.meta.businessType,
              layout: JSON.parse(JSON.stringify(layout)),
              isSystem: false,
              createdAt: new Date().toISOString(),
            };
            state.templates.push(template);
            localStorage.setItem('seatforge:templates', superjson.stringify(state.templates));
          });
          return templateId;
        },

        deleteTemplate: (templateId) =>
          set((state) => {
            state.templates = state.templates.filter((t) => t.templateId !== templateId);
            localStorage.setItem('seatforge:templates', superjson.stringify(state.templates));
          }),

        applyTemplate: (templateId) => {
          const { templates } = get();
          const template = templates.find((t) => t.templateId === templateId);
          if (template) {
            const layout = JSON.parse(JSON.stringify(template.layout));
            layout.meta.venueId = uuidv4();
            layout.meta.createdAt = new Date().toISOString();
            layout.meta.updatedAt = new Date().toISOString();
            // Generate new IDs for all nodes
            const idMap: Record<string, string> = {};
            layout.floors.forEach((floor: FloorNode) => {
              const newFloorId = uuidv4();
              idMap[floor.floorId] = newFloorId;
              floor.floorId = newFloorId;
            });
            layout.layers.forEach((layer: Layer) => {
              const newLayerId = uuidv4();
              layer.layerId = newLayerId;
              layer.floorId = idMap[layer.floorId] || layer.floorId;
            });
            get().importLayout(layout);
          }
        },
      })),
      {
        name: 'seatforge:store',
        storage: customStorage as any,
        partialize: (state) => ({
          venues: state.venues,
          templates: state.templates,
        }),
      }
    )
  )
);

// Utility selectors
export const useCurrentVenue = () => useStore((state) => state.currentVenue);
export const useSelectedNodes = () => useStore((state) => state.selectedNodeIds);
export const useActiveTool = () => useStore((state) => state.activeTool);
export const useZoom = () => useStore((state) => state.zoom);
export const useActiveFloor = () => useStore((state) => {
  const { currentVenue, activeFloorId } = state;
  return currentVenue?.floors.find((f) => f.floorId === activeFloorId) || null;
});
export const useActiveLayer = () => useStore((state) => {
  const { currentVenue, activeLayerId } = state;
  return currentVenue?.layers.find((l) => l.layerId === activeLayerId) || null;
});
