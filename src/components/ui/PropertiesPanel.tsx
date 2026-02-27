'use client';

import React, { useMemo } from 'react';
import { useStore } from '@/store';
import { cn, formatCurrency, getStatusDisplay } from '@/lib/utils';
import * as Accordion from '@radix-ui/react-accordion';
import * as Select from '@radix-ui/react-select';
import * as Checkbox from '@radix-ui/react-checkbox';
import * as ScrollArea from '@radix-ui/react-scroll-area';
import { ChevronDown, Check, AlertCircle } from 'lucide-react';
import { SeatStatus, SeatShape, AccessibilityFlag } from '@/types';

interface InputFieldProps {
  label: string;
  value: string | number;
  type?: 'text' | 'number';
  onChange: (value: string) => void;
  disabled?: boolean;
}

function InputField({ label, value, type = 'text', onChange, disabled }: InputFieldProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-gray-400">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={cn(
          'w-full px-2 py-1.5 rounded bg-gray-700 border border-gray-600 text-sm text-white',
          'focus:outline-none focus:border-blue-500',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      />
    </div>
  );
}

interface SelectFieldProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  disabled?: boolean;
}

function SelectField({ label, value, options, onChange, disabled }: SelectFieldProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-gray-400">{label}</label>
      <Select.Root value={value} onValueChange={onChange} disabled={disabled}>
        <Select.Trigger
          className={cn(
            'w-full flex items-center justify-between px-2 py-1.5 rounded',
            'bg-gray-700 border border-gray-600 text-sm text-white',
            'focus:outline-none focus:border-blue-500',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <Select.Value />
          <Select.Icon>
            <ChevronDown size={14} />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content className="bg-gray-800 border border-gray-600 rounded shadow-lg z-50">
            <Select.Viewport className="p-1">
              {options.map((option) => (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  className={cn(
                    'flex items-center gap-2 px-2 py-1.5 rounded text-sm text-white',
                    'cursor-pointer hover:bg-gray-700 focus:bg-gray-700 focus:outline-none'
                  )}
                >
                  <Select.ItemIndicator>
                    <Check size={14} />
                  </Select.ItemIndicator>
                  <Select.ItemText>{option.label}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorField({ label, value, onChange }: ColorFieldProps) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-gray-400">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            'flex-1 px-2 py-1.5 rounded bg-gray-700 border border-gray-600 text-sm text-white',
            'focus:outline-none focus:border-blue-500'
          )}
        />
      </div>
    </div>
  );
}

export function PropertiesPanel() {
  const {
    currentVenue,
    selectedNodeIds,
    updateSeat,
    updateSeats,
    updateVenueMeta,
    updateCanvasSettings,
    deleteSeats,
    pushSnapshot,
  } = useStore();

  // Get selected seats
  const selectedSeats = useMemo(() => {
    if (!currentVenue) return [];
    return selectedNodeIds
      .map((id) => currentVenue.seats[id])
      .filter(Boolean);
  }, [currentVenue, selectedNodeIds]);

  // Nothing selected - show venue properties
  if (selectedSeats.length === 0) {
    if (!currentVenue) {
      return (
        <div className="p-4 text-gray-500 text-sm">
          No venue loaded
        </div>
      );
    }

    return (
      <ScrollArea.Root className="h-full">
        <ScrollArea.Viewport className="h-full p-4">
          <h2 className="text-sm font-semibold text-white mb-4">Venue Properties</h2>

          <Accordion.Root type="multiple" defaultValue={['meta', 'canvas']} className="space-y-2">
            {/* Meta Section */}
            <Accordion.Item value="meta" className="bg-gray-800 rounded-lg overflow-hidden">
              <Accordion.Trigger className="flex items-center justify-between w-full px-3 py-2 text-sm text-white hover:bg-gray-700">
                <span>Venue Info</span>
                <ChevronDown size={14} className="transform transition-transform data-[state=open]:rotate-180" />
              </Accordion.Trigger>
              <Accordion.Content className="px-3 py-2 space-y-3">
                <InputField
                  label="Name"
                  value={currentVenue.meta.name}
                  onChange={(value) => updateVenueMeta({ name: value })}
                />
                <SelectField
                  label="Business Type"
                  value={currentVenue.meta.businessType}
                  options={[
                    { value: 'cinema', label: 'Cinema / Multiplex' },
                    { value: 'bus', label: 'Bus / Coach' },
                    { value: 'stadium', label: 'Stadium / Arena' },
                    { value: 'auditorium', label: 'Auditorium / Concert Hall' },
                    { value: 'custom', label: 'Custom Venue' },
                  ]}
                  onChange={(value) => updateVenueMeta({ businessType: value as any })}
                />
                <SelectField
                  label="Currency"
                  value={currentVenue.meta.currency}
                  options={[
                    { value: 'USD', label: 'USD ($)' },
                    { value: 'EUR', label: 'EUR (€)' },
                    { value: 'GBP', label: 'GBP (£)' },
                    { value: 'INR', label: 'INR (₹)' },
                    { value: 'JPY', label: 'JPY (¥)' },
                  ]}
                  onChange={(value) => updateVenueMeta({ currency: value })}
                />
              </Accordion.Content>
            </Accordion.Item>

            {/* Canvas Settings Section */}
            <Accordion.Item value="canvas" className="bg-gray-800 rounded-lg overflow-hidden">
              <Accordion.Trigger className="flex items-center justify-between w-full px-3 py-2 text-sm text-white hover:bg-gray-700">
                <span>Canvas Settings</span>
                <ChevronDown size={14} className="transform transition-transform data-[state=open]:rotate-180" />
              </Accordion.Trigger>
              <Accordion.Content className="px-3 py-2 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <InputField
                    label="Width"
                    value={currentVenue.canvasSettings.width}
                    type="number"
                    onChange={(value) => updateCanvasSettings({ width: parseInt(value) || 1000 })}
                  />
                  <InputField
                    label="Height"
                    value={currentVenue.canvasSettings.height}
                    type="number"
                    onChange={(value) => updateCanvasSettings({ height: parseInt(value) || 1000 })}
                  />
                </div>
                <ColorField
                  label="Background Color"
                  value={currentVenue.canvasSettings.backgroundColor}
                  onChange={(value) => updateCanvasSettings({ backgroundColor: value })}
                />
                <div className="grid grid-cols-2 gap-2">
                  <InputField
                    label="Grid Size"
                    value={currentVenue.canvasSettings.gridSize}
                    type="number"
                    onChange={(value) => updateCanvasSettings({ gridSize: parseInt(value) || 20 })}
                  />
                  <InputField
                    label="Snap Size"
                    value={currentVenue.canvasSettings.snapSize}
                    type="number"
                    onChange={(value) => updateCanvasSettings({ snapSize: parseInt(value) || 10 })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <Checkbox.Root
                      checked={currentVenue.canvasSettings.showGrid}
                      onCheckedChange={(checked) => updateCanvasSettings({ showGrid: !!checked })}
                      className="w-4 h-4 bg-gray-700 border border-gray-600 rounded flex items-center justify-center"
                    >
                      <Checkbox.Indicator>
                        <Check size={12} className="text-blue-500" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <span className="text-sm text-gray-300">Show Grid</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <Checkbox.Root
                      checked={currentVenue.canvasSettings.snapEnabled}
                      onCheckedChange={(checked) => updateCanvasSettings({ snapEnabled: !!checked })}
                      className="w-4 h-4 bg-gray-700 border border-gray-600 rounded flex items-center justify-center"
                    >
                      <Checkbox.Indicator>
                        <Check size={12} className="text-blue-500" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <span className="text-sm text-gray-300">Snap to Grid</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <Checkbox.Root
                      checked={currentVenue.canvasSettings.showRulers}
                      onCheckedChange={(checked) => updateCanvasSettings({ showRulers: !!checked })}
                      className="w-4 h-4 bg-gray-700 border border-gray-600 rounded flex items-center justify-center"
                    >
                      <Checkbox.Indicator>
                        <Check size={12} className="text-blue-500" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <span className="text-sm text-gray-300">Show Rulers</span>
                  </label>
                </div>
              </Accordion.Content>
            </Accordion.Item>

            {/* Statistics Section */}
            <Accordion.Item value="stats" className="bg-gray-800 rounded-lg overflow-hidden">
              <Accordion.Trigger className="flex items-center justify-between w-full px-3 py-2 text-sm text-white hover:bg-gray-700">
                <span>Statistics</span>
                <ChevronDown size={14} className="transform transition-transform data-[state=open]:rotate-180" />
              </Accordion.Trigger>
              <Accordion.Content className="px-3 py-2 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Total Seats</span>
                  <span className="text-white">{Object.keys(currentVenue.seats).length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Floors</span>
                  <span className="text-white">{currentVenue.floors.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Sections</span>
                  <span className="text-white">{Object.keys(currentVenue.sections).length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Rows</span>
                  <span className="text-white">{Object.keys(currentVenue.rows).length}</span>
                </div>
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar
          className="flex select-none touch-none p-0.5 bg-gray-800 w-2"
          orientation="vertical"
        >
          <ScrollArea.Thumb className="flex-1 bg-gray-600 rounded-full" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    );
  }

  // Single seat selected
  if (selectedSeats.length === 1) {
    const seat = selectedSeats[0];

    return (
      <ScrollArea.Root className="h-full">
        <ScrollArea.Viewport className="h-full p-4">
          <h2 className="text-sm font-semibold text-white mb-4">Seat Properties</h2>

          <Accordion.Root type="multiple" defaultValue={['identity', 'type', 'pricing', 'position']} className="space-y-2">
            {/* Identity Section */}
            <Accordion.Item value="identity" className="bg-gray-800 rounded-lg overflow-hidden">
              <Accordion.Trigger className="flex items-center justify-between w-full px-3 py-2 text-sm text-white hover:bg-gray-700">
                <span>Identity</span>
                <ChevronDown size={14} className="transform transition-transform data-[state=open]:rotate-180" />
              </Accordion.Trigger>
              <Accordion.Content className="px-3 py-2 space-y-3">
                <InputField
                  label="Row Label"
                  value={seat.displayRow}
                  onChange={(value) => {
                    updateSeat(seat.nodeId, { displayRow: value });
                    pushSnapshot('Update seat row');
                  }}
                />
                <InputField
                  label="Seat Number"
                  value={seat.displayNumber}
                  onChange={(value) => {
                    updateSeat(seat.nodeId, { displayNumber: value });
                    pushSnapshot('Update seat number');
                  }}
                />
                <InputField
                  label="Internal Code"
                  value={seat.internalCode || ''}
                  onChange={(value) => {
                    updateSeat(seat.nodeId, { internalCode: value || undefined });
                    pushSnapshot('Update internal code');
                  }}
                />
                <div className="text-xs text-gray-500 truncate">
                  ID: {seat.nodeId}
                </div>
              </Accordion.Content>
            </Accordion.Item>

            {/* Type & Category Section */}
            <Accordion.Item value="type" className="bg-gray-800 rounded-lg overflow-hidden">
              <Accordion.Trigger className="flex items-center justify-between w-full px-3 py-2 text-sm text-white hover:bg-gray-700">
                <span>Type & Category</span>
                <ChevronDown size={14} className="transform transition-transform data-[state=open]:rotate-180" />
              </Accordion.Trigger>
              <Accordion.Content className="px-3 py-2 space-y-3">
                <SelectField
                  label="Seat Type"
                  value={seat.seatTypeId}
                  options={currentVenue!.seatTypes.map((t) => ({
                    value: t.typeId,
                    label: `${t.icon} ${t.name}`,
                  }))}
                  onChange={(value) => {
                    const seatType = currentVenue!.seatTypes.find((t) => t.typeId === value);
                    updateSeat(seat.nodeId, {
                      seatTypeId: value,
                      basePrice: seatType?.defaultBasePrice || seat.basePrice,
                      shape: seatType?.defaultShape || seat.shape,
                    });
                    pushSnapshot('Update seat type');
                  }}
                />
                <SelectField
                  label="Status"
                  value={seat.status}
                  options={[
                    { value: 'ACTIVE', label: 'Active' },
                    { value: 'INACTIVE', label: 'Inactive' },
                    { value: 'BLOCKED', label: 'Blocked' },
                    { value: 'UNDER_MAINTENANCE', label: 'Under Maintenance' },
                  ]}
                  onChange={(value) => {
                    updateSeat(seat.nodeId, { status: value as SeatStatus });
                    pushSnapshot('Update seat status');
                  }}
                />
                <SelectField
                  label="Shape"
                  value={seat.shape}
                  options={[
                    { value: 'SQUARE', label: 'Square' },
                    { value: 'ROUNDED', label: 'Rounded' },
                    { value: 'CIRCLE', label: 'Circle' },
                    { value: 'DIAMOND', label: 'Diamond' },
                  ]}
                  onChange={(value) => {
                    updateSeat(seat.nodeId, { shape: value as SeatShape });
                    pushSnapshot('Update seat shape');
                  }}
                />
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Accessibility Flags</label>
                  {(['WHEELCHAIR', 'COMPANION', 'AISLE', 'RESTRICTED_VIEW', 'EXIT_ROW'] as AccessibilityFlag[]).map((flag) => (
                    <label key={flag} className="flex items-center gap-2">
                      <Checkbox.Root
                        checked={seat.accessibilityFlags.includes(flag)}
                        onCheckedChange={(checked) => {
                          const newFlags = checked
                            ? [...seat.accessibilityFlags, flag]
                            : seat.accessibilityFlags.filter((f) => f !== flag);
                          updateSeat(seat.nodeId, { accessibilityFlags: newFlags });
                          pushSnapshot('Update accessibility flags');
                        }}
                        className="w-4 h-4 bg-gray-700 border border-gray-600 rounded flex items-center justify-center"
                      >
                        <Checkbox.Indicator>
                          <Check size={12} className="text-blue-500" />
                        </Checkbox.Indicator>
                      </Checkbox.Root>
                      <span className="text-sm text-gray-300">{flag.replace('_', ' ')}</span>
                    </label>
                  ))}
                </div>
              </Accordion.Content>
            </Accordion.Item>

            {/* Pricing Section */}
            <Accordion.Item value="pricing" className="bg-gray-800 rounded-lg overflow-hidden">
              <Accordion.Trigger className="flex items-center justify-between w-full px-3 py-2 text-sm text-white hover:bg-gray-700">
                <span>Pricing</span>
                <ChevronDown size={14} className="transform transition-transform data-[state=open]:rotate-180" />
              </Accordion.Trigger>
              <Accordion.Content className="px-3 py-2 space-y-3">
                <InputField
                  label="Base Price"
                  value={seat.basePrice}
                  type="number"
                  onChange={(value) => {
                    updateSeat(seat.nodeId, { basePrice: parseFloat(value) || 0 });
                    pushSnapshot('Update base price');
                  }}
                />
                <SelectField
                  label="Currency"
                  value={seat.currency}
                  options={[
                    { value: 'USD', label: 'USD ($)' },
                    { value: 'EUR', label: 'EUR (€)' },
                    { value: 'GBP', label: 'GBP (£)' },
                    { value: 'INR', label: 'INR (₹)' },
                  ]}
                  onChange={(value) => {
                    updateSeat(seat.nodeId, { currency: value });
                    pushSnapshot('Update currency');
                  }}
                />
              </Accordion.Content>
            </Accordion.Item>

            {/* Position Section */}
            <Accordion.Item value="position" className="bg-gray-800 rounded-lg overflow-hidden">
              <Accordion.Trigger className="flex items-center justify-between w-full px-3 py-2 text-sm text-white hover:bg-gray-700">
                <span>Position & Size</span>
                <ChevronDown size={14} className="transform transition-transform data-[state=open]:rotate-180" />
              </Accordion.Trigger>
              <Accordion.Content className="px-3 py-2 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <InputField
                    label="X"
                    value={Math.round(seat.x)}
                    type="number"
                    onChange={(value) => {
                      updateSeat(seat.nodeId, { x: parseFloat(value) || 0 });
                      pushSnapshot('Update position');
                    }}
                  />
                  <InputField
                    label="Y"
                    value={Math.round(seat.y)}
                    type="number"
                    onChange={(value) => {
                      updateSeat(seat.nodeId, { y: parseFloat(value) || 0 });
                      pushSnapshot('Update position');
                    }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <InputField
                    label="Width"
                    value={seat.width}
                    type="number"
                    onChange={(value) => {
                      updateSeat(seat.nodeId, { width: parseFloat(value) || 30 });
                      pushSnapshot('Update size');
                    }}
                  />
                  <InputField
                    label="Height"
                    value={seat.height}
                    type="number"
                    onChange={(value) => {
                      updateSeat(seat.nodeId, { height: parseFloat(value) || 30 });
                      pushSnapshot('Update size');
                    }}
                  />
                </div>
                <InputField
                  label="Rotation"
                  value={seat.rotation}
                  type="number"
                  onChange={(value) => {
                    updateSeat(seat.nodeId, { rotation: parseFloat(value) || 0 });
                    pushSnapshot('Update rotation');
                  }}
                />
                <ColorField
                  label="Color Override"
                  value={seat.colorOverride || '#22C55E'}
                  onChange={(value) => {
                    updateSeat(seat.nodeId, { colorOverride: value });
                    pushSnapshot('Update color');
                  }}
                />
              </Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>

          {/* Delete button */}
          <button
            className="w-full mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors"
            onClick={() => {
              deleteSeats([seat.nodeId]);
            }}
          >
            Delete Seat
          </button>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar
          className="flex select-none touch-none p-0.5 bg-gray-800 w-2"
          orientation="vertical"
        >
          <ScrollArea.Thumb className="flex-1 bg-gray-600 rounded-full" />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    );
  }

  // Multiple seats selected
  return (
    <ScrollArea.Root className="h-full">
      <ScrollArea.Viewport className="h-full p-4">
        <h2 className="text-sm font-semibold text-white mb-2">
          {selectedSeats.length} Seats Selected
        </h2>

        <div className="bg-gray-800 rounded-lg p-3 mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">Price Range</span>
            <span className="text-white">
              {formatCurrency(Math.min(...selectedSeats.map((s) => s.basePrice)), currentVenue!.meta.currency)} -{' '}
              {formatCurrency(Math.max(...selectedSeats.map((s) => s.basePrice)), currentVenue!.meta.currency)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Types</span>
            <span className="text-white">
              {Array.from(new Set(selectedSeats.map((s) => s.seatTypeId))).length} different
            </span>
          </div>
        </div>

        <Accordion.Root type="multiple" defaultValue={['bulk']} className="space-y-2">
          <Accordion.Item value="bulk" className="bg-gray-800 rounded-lg overflow-hidden">
            <Accordion.Trigger className="flex items-center justify-between w-full px-3 py-2 text-sm text-white hover:bg-gray-700">
              <span>Bulk Edit</span>
              <ChevronDown size={14} className="transform transition-transform data-[state=open]:rotate-180" />
            </Accordion.Trigger>
            <Accordion.Content className="px-3 py-2 space-y-3">
              <SelectField
                label="Set Seat Type"
                value=""
                options={[
                  { value: '', label: 'Choose type...' },
                  ...currentVenue!.seatTypes.map((t) => ({
                    value: t.typeId,
                    label: `${t.icon} ${t.name}`,
                  })),
                ]}
                onChange={(value) => {
                  if (value) {
                    const seatType = currentVenue!.seatTypes.find((t) => t.typeId === value);
                    updateSeats(
                      selectedSeats.map((s) => s.nodeId),
                      {
                        seatTypeId: value,
                        basePrice: seatType?.defaultBasePrice,
                        shape: seatType?.defaultShape,
                      }
                    );
                  }
                }}
              />
              <SelectField
                label="Set Status"
                value=""
                options={[
                  { value: '', label: 'Choose status...' },
                  { value: 'ACTIVE', label: 'Active' },
                  { value: 'INACTIVE', label: 'Inactive' },
                  { value: 'BLOCKED', label: 'Blocked' },
                  { value: 'UNDER_MAINTENANCE', label: 'Under Maintenance' },
                ]}
                onChange={(value) => {
                  if (value) {
                    updateSeats(
                      selectedSeats.map((s) => s.nodeId),
                      { status: value as SeatStatus }
                    );
                  }
                }}
              />
              <InputField
                label="Set Base Price"
                value=""
                type="number"
                onChange={(value) => {
                  const price = parseFloat(value);
                  if (!isNaN(price)) {
                    updateSeats(
                      selectedSeats.map((s) => s.nodeId),
                      { basePrice: price }
                    );
                  }
                }}
              />
            </Accordion.Content>
          </Accordion.Item>
        </Accordion.Root>

        {/* Delete button */}
        <button
          className="w-full mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm transition-colors"
          onClick={() => {
            deleteSeats(selectedSeats.map((s) => s.nodeId));
          }}
        >
          Delete {selectedSeats.length} Seats
        </button>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar
        className="flex select-none touch-none p-0.5 bg-gray-800 w-2"
        orientation="vertical"
      >
        <ScrollArea.Thumb className="flex-1 bg-gray-600 rounded-full" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
