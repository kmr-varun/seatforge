'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, Upload, Trash2, RefreshCcw } from 'lucide-react';
import { useStore } from '@/store';
import * as Switch from '@radix-ui/react-switch';

export default function SettingsPage() {
  const { venues, addToast, currentVenue, updateCanvasSettings } = useStore();
  const [exportFormat, setExportFormat] = useState<'pretty' | 'minified'>('pretty');

  const handleExportAll = () => {
    const data = {
      venues: venues,
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
    };
    const json = JSON.stringify(data, null, exportFormat === 'pretty' ? 2 : 0);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `seatforge-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast({ message: 'Backup exported successfully', type: 'success' });
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear ALL data? This cannot be undone.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white">
      {/* Header */}
      <header className="bg-[#16213E] border-b border-[#0F3460]">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-xl font-bold">Settings</h1>
              <p className="text-sm text-gray-400">Configure SeatForge preferences</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Export Settings */}
        <section className="bg-[#16213E] rounded-xl border border-[#0F3460] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#0F3460]">
            <h2 className="text-lg font-semibold">Export & Backup</h2>
            <p className="text-sm text-gray-400 mt-1">Manage your venue data exports</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">JSON Format</p>
                <p className="text-sm text-gray-400">Choose export format style</p>
              </div>
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as 'pretty' | 'minified')}
                className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              >
                <option value="pretty">Pretty Print</option>
                <option value="minified">Minified</option>
              </select>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                onClick={handleExportAll}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Download size={18} />
                <span>Export All Venues</span>
              </button>
            </div>

            <p className="text-xs text-gray-500 pt-2">
              Exports {venues.length} venue(s) and all associated data.
            </p>
          </div>
        </section>

        {/* Canvas Defaults */}
        {currentVenue && (
          <section className="bg-[#16213E] rounded-xl border border-[#0F3460] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#0F3460]">
              <h2 className="text-lg font-semibold">Canvas Defaults</h2>
              <p className="text-sm text-gray-400 mt-1">Default settings for the layout canvas</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Show Grid</p>
                  <p className="text-sm text-gray-400">Display grid lines on the canvas</p>
                </div>
                <Switch.Root
                  checked={currentVenue.canvasSettings.showGrid}
                  onCheckedChange={(checked) => updateCanvasSettings({ showGrid: checked })}
                  className="w-11 h-6 bg-gray-700 rounded-full relative data-[state=checked]:bg-blue-600 transition-colors"
                >
                  <Switch.Thumb className="block w-5 h-5 bg-white rounded-full transition-transform translate-x-0.5 data-[state=checked]:translate-x-[22px]" />
                </Switch.Root>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Snap to Grid</p>
                  <p className="text-sm text-gray-400">Align objects to grid when dragging</p>
                </div>
                <Switch.Root
                  checked={currentVenue.canvasSettings.snapEnabled}
                  onCheckedChange={(checked) => updateCanvasSettings({ snapEnabled: checked })}
                  className="w-11 h-6 bg-gray-700 rounded-full relative data-[state=checked]:bg-blue-600 transition-colors"
                >
                  <Switch.Thumb className="block w-5 h-5 bg-white rounded-full transition-transform translate-x-0.5 data-[state=checked]:translate-x-[22px]" />
                </Switch.Root>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Show Rulers</p>
                  <p className="text-sm text-gray-400">Display measurement rulers</p>
                </div>
                <Switch.Root
                  checked={currentVenue.canvasSettings.showRulers}
                  onCheckedChange={(checked) => updateCanvasSettings({ showRulers: checked })}
                  className="w-11 h-6 bg-gray-700 rounded-full relative data-[state=checked]:bg-blue-600 transition-colors"
                >
                  <Switch.Thumb className="block w-5 h-5 bg-white rounded-full transition-transform translate-x-0.5 data-[state=checked]:translate-x-[22px]" />
                </Switch.Root>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Grid Size (px)</label>
                  <input
                    type="number"
                    value={currentVenue.canvasSettings.gridSize}
                    onChange={(e) => updateCanvasSettings({ gridSize: parseInt(e.target.value) || 20 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Snap Size (px)</label>
                  <input
                    type="number"
                    value={currentVenue.canvasSettings.snapSize}
                    onChange={(e) => updateCanvasSettings({ snapSize: parseInt(e.target.value) || 10 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Keyboard Shortcuts */}
        <section className="bg-[#16213E] rounded-xl border border-[#0F3460] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#0F3460]">
            <h2 className="text-lg font-semibold">Keyboard Shortcuts</h2>
            <p className="text-sm text-gray-400 mt-1">Quick reference for canvas tools</p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
              {[
                { key: 'V', action: 'Select Tool' },
                { key: 'L', action: 'Lasso Select' },
                { key: 'S', action: 'Seat Stamp' },
                { key: 'R', action: 'Row Generator' },
                { key: 'A', action: 'Arc Generator' },
                { key: 'G', action: 'Grid Generator' },
                { key: 'F', action: 'Section Frame' },
                { key: 'T', action: 'Text Label' },
                { key: 'O', action: 'Shape Tool' },
                { key: 'Space + Drag', action: 'Pan Canvas' },
                { key: 'Ctrl + Z', action: 'Undo' },
                { key: 'Ctrl + Y', action: 'Redo' },
                { key: 'Ctrl + A', action: 'Select All' },
                { key: 'Ctrl + S', action: 'Save Venue' },
                { key: 'Ctrl + +/-', action: 'Zoom In/Out' },
                { key: 'Ctrl + 0', action: 'Reset Zoom' },
                { key: 'Delete', action: 'Delete Selected' },
                { key: 'Escape', action: 'Deselect All' },
              ].map(({ key, action }) => (
                <div key={key} className="flex justify-between py-1">
                  <span className="text-gray-400">{action}</span>
                  <kbd className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Danger Zone */}
        <section className="bg-[#16213E] rounded-xl border border-red-500/30 overflow-hidden">
          <div className="px-6 py-4 border-b border-red-500/30">
            <h2 className="text-lg font-semibold text-red-400">Danger Zone</h2>
            <p className="text-sm text-gray-400 mt-1">Irreversible actions</p>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Clear All Data</p>
                <p className="text-sm text-gray-400">Delete all venues, templates, and settings</p>
              </div>
              <button
                onClick={handleClearData}
                className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors border border-red-500/30"
              >
                <Trash2 size={18} />
                <span>Clear Data</span>
              </button>
            </div>
          </div>
        </section>

        {/* About */}
        <section className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6 text-center">
          <h2 className="text-xl font-bold mb-2">SeatForge v1.0</h2>
          <p className="text-gray-400 mb-4">Universal Venue Layout Builder</p>
          <div className="flex justify-center gap-4 text-sm text-gray-500">
            <span>Next.js</span>
            <span>•</span>
            <span>Zustand</span>
            <span>•</span>
            <span>Konva</span>
            <span>•</span>
            <span>Tailwind</span>
            <span>•</span>
            <span>TypeScript</span>
          </div>
        </section>
      </main>
    </div>
  );
}
