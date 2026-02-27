import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Position, SeatNode, SeatType } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Generate row labels (A-Z, AA-AZ, etc.)
export function generateRowLabel(index: number, skipI: boolean = true): string {
  const alphabet = 'ABCDEFGHJKLMNOPQRSTUVWXYZ'; // Skip I by default
  const fullAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const chars = skipI ? alphabet : fullAlphabet;
  const base = chars.length;

  if (index < base) {
    return chars[index];
  }

  let result = '';
  let remaining = index;
  while (remaining >= 0) {
    result = chars[remaining % base] + result;
    remaining = Math.floor(remaining / base) - 1;
    if (remaining < 0) break;
  }
  return result;
}

// Generate seat number
export function generateSeatNumber(index: number, prefix: string = ''): string {
  return `${prefix}${index + 1}`;
}

// Calculate seat positions for a straight row
export function calculateStraightRowPositions(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  seatCount: number,
  seatWidth: number,
  seatHeight: number,
  gap: number
): Position[] {
  const positions: Position[] = [];
  const totalLength = Math.sqrt((endX - startX) ** 2 + (endY - startY) ** 2);
  const spacing = seatCount > 1 ? totalLength / (seatCount - 1) : 0;
  const angle = Math.atan2(endY - startY, endX - startX);

  for (let i = 0; i < seatCount; i++) {
    const distance = i * spacing;
    positions.push({
      x: startX + distance * Math.cos(angle),
      y: startY + distance * Math.sin(angle),
    });
  }

  return positions;
}

// Calculate seat positions for an arc row
export function calculateArcRowPositions(
  centerX: number,
  centerY: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  seatCount: number
): { position: Position; rotation: number }[] {
  const positions: { position: Position; rotation: number }[] = [];
  const startRad = (startAngle * Math.PI) / 180;
  const endRad = (endAngle * Math.PI) / 180;
  const angleSpan = endRad - startRad;
  const angleStep = seatCount > 1 ? angleSpan / (seatCount - 1) : 0;

  for (let i = 0; i < seatCount; i++) {
    const angle = startRad + i * angleStep;
    positions.push({
      position: {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      },
      rotation: (angle * 180) / Math.PI + 90,
    });
  }

  return positions;
}

// Calculate grid positions
export function calculateGridPositions(
  startX: number,
  startY: number,
  rows: number,
  cols: number,
  seatWidth: number,
  seatHeight: number,
  hGap: number,
  vGap: number
): Position[][] {
  const grid: Position[][] = [];

  for (let row = 0; row < rows; row++) {
    const rowPositions: Position[] = [];
    for (let col = 0; col < cols; col++) {
      rowPositions.push({
        x: startX + col * (seatWidth + hGap),
        y: startY + row * (seatHeight + vGap),
      });
    }
    grid.push(rowPositions);
  }

  return grid;
}

// Snap position to grid
export function snapToGrid(position: Position, gridSize: number): Position {
  return {
    x: Math.round(position.x / gridSize) * gridSize,
    y: Math.round(position.y / gridSize) * gridSize,
  };
}

// Check if a point is inside a rectangle
export function pointInRect(
  point: Position,
  rect: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

// Calculate bounding box of multiple positions
export function calculateBoundingBox(positions: Position[]): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  if (positions.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  positions.forEach((pos) => {
    minX = Math.min(minX, pos.x);
    minY = Math.min(minY, pos.y);
    maxX = Math.max(maxX, pos.x);
    maxY = Math.max(maxY, pos.y);
  });

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

// Get seat color based on type and status
export function getSeatColor(
  seat: SeatNode,
  seatTypes: SeatType[],
  isSelected: boolean
): string {
  if (isSelected) {
    return '#FACC15'; // Yellow for selected
  }

  if (seat.colorOverride) {
    return seat.colorOverride;
  }

  if (seat.status === 'BLOCKED' || seat.status === 'INACTIVE') {
    return '#6B7280'; // Gray for blocked/inactive
  }

  if (seat.status === 'UNDER_MAINTENANCE') {
    return '#F97316'; // Orange for maintenance
  }

  const seatType = seatTypes.find((t) => t.typeId === seat.seatTypeId);
  return seatType?.defaultColor || '#22C55E';
}

// Format currency
export function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

// Generate unique display code
export function generateDisplayCode(row: string, number: string): string {
  return `${row}${number}`;
}

// Download JSON file
export function downloadJson(data: object, filename: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Download CSV file
export function downloadCsv(data: string, filename: string): void {
  const blob = new Blob([data], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Convert seats to CSV
export function seatsToCSV(seats: SeatNode[]): string {
  const headers = [
    'nodeId',
    'displayRow',
    'displayNumber',
    'seatTypeId',
    'status',
    'basePrice',
    'currency',
    'x',
    'y',
    'accessibilityFlags',
  ];
  const rows = seats.map((seat) => [
    seat.nodeId,
    seat.displayRow,
    seat.displayNumber,
    seat.seatTypeId,
    seat.status,
    seat.basePrice,
    seat.currency,
    seat.x,
    seat.y,
    seat.accessibilityFlags.join(';'),
  ]);
  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

// Debounce function
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Throttle function
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Deep clone object
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Check if rectangles intersect
export function rectsIntersect(
  rect1: { x: number; y: number; width: number; height: number },
  rect2: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

// Get business type display name
export function getBusinessTypeDisplay(type: string): string {
  const displayNames: Record<string, string> = {
    cinema: 'Cinema / Multiplex',
    bus: 'Bus / Coach',
    stadium: 'Stadium / Arena',
    auditorium: 'Auditorium / Concert Hall',
    custom: 'Custom Venue',
  };
  return displayNames[type] || type;
}

// Get status display name
export function getStatusDisplay(status: string): string {
  const displayNames: Record<string, string> = {
    ACTIVE: 'Active',
    INACTIVE: 'Inactive',
    BLOCKED: 'Blocked',
    UNDER_MAINTENANCE: 'Under Maintenance',
  };
  return displayNames[status] || status;
}

// Keyboard shortcut helper
export function getKeyboardShortcut(key: string, modifiers: string[] = []): string {
  const isMac = typeof navigator !== 'undefined' && navigator.platform.includes('Mac');
  const modifierMap: Record<string, string> = isMac
    ? { ctrl: '⌘', shift: '⇧', alt: '⌥' }
    : { ctrl: 'Ctrl', shift: 'Shift', alt: 'Alt' };

  const formattedModifiers = modifiers.map((m) => modifierMap[m.toLowerCase()] || m);
  return [...formattedModifiers, key.toUpperCase()].join(isMac ? '' : '+');
}
