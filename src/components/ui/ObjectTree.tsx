'use client';

import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Layers,
  Square,
  Circle,
  Type as TypeIcon,
  Grid3X3,
  Users,
} from 'lucide-react';
import { useStore } from '@/store';
import { cn } from '@/lib/utils';
import * as ScrollArea from '@radix-ui/react-scroll-area';

interface TreeNodeProps {
  id: string;
  name: string;
  type: 'floor' | 'layer' | 'section' | 'row' | 'seat' | 'shape' | 'label';
  icon: React.ReactNode;
  isExpanded?: boolean;
  isSelected?: boolean;
  isVisible?: boolean;
  isLocked?: boolean;
  depth: number;
  childCount?: number;
  onToggle?: () => void;
  onClick?: () => void;
  onVisibilityToggle?: () => void;
  onLockToggle?: () => void;
  children?: React.ReactNode;
}

function TreeNode({
  id,
  name,
  type,
  icon,
  isExpanded,
  isSelected,
  isVisible = true,
  isLocked = false,
  depth,
  childCount,
  onToggle,
  onClick,
  onVisibilityToggle,
  onLockToggle,
  children,
}: TreeNodeProps) {
  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-1 px-2 py-1 cursor-pointer group hover:bg-gray-700/50 rounded',
          isSelected && 'bg-blue-600/30 border border-blue-500'
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={onClick}
      >
        {/* Expand/Collapse */}
        {children ? (
          <button
            className="p-0.5 hover:bg-gray-600 rounded"
            onClick={(e) => {
              e.stopPropagation();
              onToggle?.();
            }}
          >
            {isExpanded ? (
              <ChevronDown size={14} className="text-gray-400" />
            ) : (
              <ChevronRight size={14} className="text-gray-400" />
            )}
          </button>
        ) : (
          <span className="w-5" />
        )}

        {/* Icon */}
        <span className="text-gray-400">{icon}</span>

        {/* Name */}
        <span className={cn('flex-1 text-sm truncate', isSelected ? 'text-white' : 'text-gray-300')}>
          {name}
        </span>

        {/* Child count badge */}
        {childCount !== undefined && childCount > 0 && (
          <span className="text-xs text-gray-500 bg-gray-700 px-1.5 rounded">
            {childCount}
          </span>
        )}

        {/* Visibility toggle */}
        <button
          className="p-0.5 opacity-0 group-hover:opacity-100 hover:bg-gray-600 rounded transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            onVisibilityToggle?.();
          }}
        >
          {isVisible ? (
            <Eye size={14} className="text-gray-400" />
          ) : (
            <EyeOff size={14} className="text-gray-500" />
          )}
        </button>

        {/* Lock toggle */}
        <button
          className="p-0.5 opacity-0 group-hover:opacity-100 hover:bg-gray-600 rounded transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            onLockToggle?.();
          }}
        >
          {isLocked ? (
            <Lock size={14} className="text-yellow-500" />
          ) : (
            <Unlock size={14} className="text-gray-400" />
          )}
        </button>
      </div>

      {/* Children */}
      {isExpanded && children}
    </div>
  );
}

export function ObjectTree() {
  const {
    currentVenue,
    activeFloorId,
    selectedNodeIds,
    setActiveFloor,
    selectNodes,
    updateFloor,
    updateLayer,
    updateSection,
    updateSeat,
  } = useStore();

  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['floors']));

  const toggleExpand = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  if (!currentVenue) {
    return (
      <div className="p-4 text-gray-500 text-sm">
        No venue loaded
      </div>
    );
  }

  const getIconForType = (type: string) => {
    switch (type) {
      case 'floor':
        return <Layers size={14} />;
      case 'section':
        return <Grid3X3 size={14} />;
      case 'row':
        return <Users size={14} />;
      case 'seat':
        return <Circle size={14} />;
      case 'shape':
        return <Square size={14} />;
      case 'label':
        return <TypeIcon size={14} />;
      default:
        return <Square size={14} />;
    }
  };

  return (
    <ScrollArea.Root className="h-full">
      <ScrollArea.Viewport className="h-full">
        <div className="p-2">
          {/* Venue name */}
          <div className="text-sm font-semibold text-white mb-2 px-2">
            {currentVenue.meta.name}
          </div>

          {/* Floors */}
          <TreeNode
            id="floors"
            name="Floors"
            type="floor"
            icon={<Layers size={14} />}
            isExpanded={expandedNodes.has('floors')}
            depth={0}
            childCount={currentVenue.floors.length}
            onToggle={() => toggleExpand('floors')}
          >
            {currentVenue.floors.map((floor) => (
              <TreeNode
                key={floor.floorId}
                id={floor.floorId}
                name={floor.displayName}
                type="floor"
                icon={<Layers size={14} />}
                isExpanded={expandedNodes.has(floor.floorId)}
                isSelected={activeFloorId === floor.floorId}
                isVisible={floor.visible}
                depth={1}
                childCount={floor.sectionIds.length}
                onToggle={() => toggleExpand(floor.floorId)}
                onClick={() => setActiveFloor(floor.floorId)}
                onVisibilityToggle={() =>
                  updateFloor(floor.floorId, { visible: !floor.visible })
                }
              >
                {/* Layers for this floor */}
                {currentVenue.layers
                  .filter((l) => l.floorId === floor.floorId)
                  .sort((a, b) => a.order - b.order)
                  .map((layer) => (
                    <TreeNode
                      key={layer.layerId}
                      id={layer.layerId}
                      name={layer.name}
                      type="layer"
                      icon={<Square size={14} />}
                      isExpanded={expandedNodes.has(layer.layerId)}
                      isVisible={layer.visible}
                      isLocked={layer.locked}
                      depth={2}
                      childCount={layer.nodeIds.length}
                      onToggle={() => toggleExpand(layer.layerId)}
                      onVisibilityToggle={() =>
                        updateLayer(layer.layerId, { visible: !layer.visible })
                      }
                      onLockToggle={() =>
                        updateLayer(layer.layerId, { locked: !layer.locked })
                      }
                    >
                      {/* Sections for this floor */}
                      {floor.sectionIds.map((sectionId) => {
                        const section = currentVenue.sections[sectionId];
                        if (!section) return null;
                        return (
                          <TreeNode
                            key={section.nodeId}
                            id={section.nodeId}
                            name={section.displayName}
                            type="section"
                            icon={<Grid3X3 size={14} />}
                            isExpanded={expandedNodes.has(section.nodeId)}
                            isSelected={selectedNodeIds.includes(section.nodeId)}
                            isVisible={section.visible}
                            isLocked={section.locked}
                            depth={3}
                            childCount={section.rowIds.length}
                            onToggle={() => toggleExpand(section.nodeId)}
                            onClick={() => selectNodes([section.nodeId])}
                            onVisibilityToggle={() =>
                              useStore.getState().updateSection(section.nodeId, { visible: !section.visible })
                            }
                          >
                            {/* Rows in this section */}
                            {section.rowIds.map((rowId) => {
                              const row = currentVenue.rows[rowId];
                              if (!row) return null;
                              return (
                                <TreeNode
                                  key={row.nodeId}
                                  id={row.nodeId}
                                  name={`Row ${row.displayLabel}`}
                                  type="row"
                                  icon={<Users size={14} />}
                                  isExpanded={expandedNodes.has(row.nodeId)}
                                  isVisible={row.visible}
                                  isLocked={row.locked}
                                  depth={4}
                                  childCount={row.seatIds.length}
                                  onToggle={() => toggleExpand(row.nodeId)}
                                  onClick={() => {
                                    // Select all seats in the row
                                    selectNodes(row.seatIds);
                                  }}
                                >
                                  {/* Seats in this row */}
                                  {expandedNodes.has(row.nodeId) &&
                                    row.seatIds.slice(0, 50).map((seatId) => {
                                      const seat = currentVenue.seats[seatId];
                                      if (!seat) return null;
                                      return (
                                        <TreeNode
                                          key={seat.nodeId}
                                          id={seat.nodeId}
                                          name={`${seat.displayRow}${seat.displayNumber}`}
                                          type="seat"
                                          icon={<Circle size={14} />}
                                          isSelected={selectedNodeIds.includes(seat.nodeId)}
                                          isVisible={seat.visible}
                                          isLocked={seat.locked}
                                          depth={5}
                                          onClick={() => selectNodes([seat.nodeId])}
                                          onVisibilityToggle={() =>
                                            updateSeat(seat.nodeId, { visible: !seat.visible })
                                          }
                                          onLockToggle={() =>
                                            updateSeat(seat.nodeId, { locked: !seat.locked })
                                          }
                                        />
                                      );
                                    })}
                                  {row.seatIds.length > 50 && (
                                    <div className="text-xs text-gray-500 pl-20 py-1">
                                      + {row.seatIds.length - 50} more seats
                                    </div>
                                  )}
                                </TreeNode>
                              );
                            })}
                          </TreeNode>
                        );
                      })}
                    </TreeNode>
                  ))}
              </TreeNode>
            ))}
          </TreeNode>

          {/* Shapes */}
          {Object.keys(currentVenue.shapes).length > 0 && (
            <TreeNode
              id="shapes"
              name="Shapes"
              type="shape"
              icon={<Square size={14} />}
              isExpanded={expandedNodes.has('shapes')}
              depth={0}
              childCount={Object.keys(currentVenue.shapes).length}
              onToggle={() => toggleExpand('shapes')}
            >
              {Object.values(currentVenue.shapes).map((shape) => (
                <TreeNode
                  key={shape.nodeId}
                  id={shape.nodeId}
                  name={shape.name || shape.shapeType}
                  type="shape"
                  icon={<Square size={14} />}
                  isSelected={selectedNodeIds.includes(shape.nodeId)}
                  isVisible={shape.visible}
                  isLocked={shape.locked}
                  depth={1}
                  onClick={() => selectNodes([shape.nodeId])}
                  onVisibilityToggle={() =>
                    useStore.getState().updateShape(shape.nodeId, { visible: !shape.visible })
                  }
                  onLockToggle={() =>
                    useStore.getState().updateShape(shape.nodeId, { locked: !shape.locked })
                  }
                />
              ))}
            </TreeNode>
          )}

          {/* Labels */}
          {Object.keys(currentVenue.labels).length > 0 && (
            <TreeNode
              id="labels"
              name="Labels"
              type="label"
              icon={<TypeIcon size={14} />}
              isExpanded={expandedNodes.has('labels')}
              depth={0}
              childCount={Object.keys(currentVenue.labels).length}
              onToggle={() => toggleExpand('labels')}
            >
              {Object.values(currentVenue.labels).map((label) => (
                <TreeNode
                  key={label.nodeId}
                  id={label.nodeId}
                  name={label.text.substring(0, 20) || 'Label'}
                  type="label"
                  icon={<TypeIcon size={14} />}
                  isSelected={selectedNodeIds.includes(label.nodeId)}
                  isVisible={label.visible}
                  isLocked={label.locked}
                  depth={1}
                  onClick={() => selectNodes([label.nodeId])}
                  onVisibilityToggle={() =>
                    useStore.getState().updateLabel(label.nodeId, { visible: !label.visible })
                  }
                  onLockToggle={() =>
                    useStore.getState().updateLabel(label.nodeId, { locked: !label.locked })
                  }
                />
              ))}
            </TreeNode>
          )}
        </div>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar
        className="flex select-none touch-none p-0.5 bg-gray-800 transition-colors hover:bg-gray-700 w-2"
        orientation="vertical"
      >
        <ScrollArea.Thumb className="flex-1 bg-gray-600 rounded-full relative" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
