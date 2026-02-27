'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/store';
import { Plus, Trash2, Edit3, ArrowLeft, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SeatType, SeatShape, DEFAULT_SEAT_TYPES } from '@/types';
import * as Dialog from '@radix-ui/react-dialog';

export default function SeatTypesPage() {
  const { currentVenue, addSeatType, updateSeatType, deleteSeatType, addToast } = useStore();
  const [editingType, setEditingType] = useState<SeatType | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const seatTypes = currentVenue?.seatTypes || DEFAULT_SEAT_TYPES;

  const [formData, setFormData] = useState<Partial<SeatType>>({
    name: '',
    icon: '🪑',
    defaultColor: '#22C55E',
    defaultShape: 'ROUNDED',
    defaultWidth: 30,
    defaultHeight: 30,
    defaultBasePrice: 10,
    defaultCurrency: 'USD',
    tags: [],
  });

  const handleCreate = () => {
    setEditingType(null);
    setFormData({
      name: '',
      icon: '🪑',
      defaultColor: '#22C55E',
      defaultShape: 'ROUNDED',
      defaultWidth: 30,
      defaultHeight: 30,
      defaultBasePrice: 10,
      defaultCurrency: 'USD',
      tags: [],
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (type: SeatType) => {
    setEditingType(type);
    setFormData(type);
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!formData.name?.trim()) {
      addToast({ message: 'Please enter a type name', type: 'error' });
      return;
    }

    if (editingType) {
      updateSeatType(editingType.typeId, formData);
      addToast({ message: 'Seat type updated', type: 'success' });
    } else {
      addSeatType(formData as Omit<SeatType, 'typeId'>);
      addToast({ message: 'Seat type created', type: 'success' });
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (typeId: string, name: string) => {
    if (confirm(`Delete "${name}" seat type?`)) {
      deleteSeatType(typeId);
      addToast({ message: 'Seat type deleted', type: 'success' });
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white">
      {/* Header */}
      <header className="bg-[#16213E] border-b border-[#0F3460]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
                <ArrowLeft size={20} />
              </Link>
              <div>
                <h1 className="text-xl font-bold">Seat Types</h1>
                <p className="text-sm text-gray-400">Manage seat type catalog</p>
              </div>
            </div>
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <Plus size={18} />
              <span>Add Type</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {!currentVenue ? (
          <div className="text-center py-20 bg-[#16213E] rounded-xl border border-[#0F3460]">
            <p className="text-gray-400 mb-4">Create or open a venue to manage seat types</p>
            <Link
              href="/venues/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <Plus size={16} />
              <span>Create Venue</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {seatTypes.map((type) => (
              <div
                key={type.typeId}
                className="bg-[#16213E] rounded-xl border border-[#0F3460] p-4 hover:border-gray-500 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                      style={{ backgroundColor: type.defaultColor + '30' }}
                    >
                      {type.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold">{type.name}</h3>
                      <p className="text-sm text-gray-400">{type.defaultShape}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(type)}
                      className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <Edit3 size={16} className="text-gray-400" />
                    </button>
                    <button
                      onClick={() => handleDelete(type.typeId, type.name)}
                      className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} className="text-red-400" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Default Color</span>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: type.defaultColor }}
                      />
                      <span className="text-gray-300">{type.defaultColor}</span>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Size</span>
                    <span className="text-gray-300">{type.defaultWidth} × {type.defaultHeight}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Base Price</span>
                    <span className="text-green-400">${type.defaultBasePrice}</span>
                  </div>
                </div>

                {type.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {type.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Edit/Create Dialog */}
      <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800 border border-gray-600 rounded-xl shadow-xl w-[450px] z-50">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
              <Dialog.Title className="text-lg font-semibold text-white">
                {editingType ? 'Edit Seat Type' : 'Create Seat Type'}
              </Dialog.Title>
              <Dialog.Close className="text-gray-400 hover:text-white">×</Dialog.Close>
            </div>

            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Name</label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Icon</label>
                  <input
                    type="text"
                    value={formData.icon || ''}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Default Color</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={formData.defaultColor || '#22C55E'}
                      onChange={(e) => setFormData({ ...formData, defaultColor: e.target.value })}
                      className="w-10 h-10 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.defaultColor || ''}
                      onChange={(e) => setFormData({ ...formData, defaultColor: e.target.value })}
                      className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Shape</label>
                  <select
                    value={formData.defaultShape || 'ROUNDED'}
                    onChange={(e) => setFormData({ ...formData, defaultShape: e.target.value as SeatShape })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  >
                    <option value="SQUARE">Square</option>
                    <option value="ROUNDED">Rounded</option>
                    <option value="CIRCLE">Circle</option>
                    <option value="DIAMOND">Diamond</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Width</label>
                  <input
                    type="number"
                    value={formData.defaultWidth || 30}
                    onChange={(e) => setFormData({ ...formData, defaultWidth: parseInt(e.target.value) || 30 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Height</label>
                  <input
                    type="number"
                    value={formData.defaultHeight || 30}
                    onChange={(e) => setFormData({ ...formData, defaultHeight: parseInt(e.target.value) || 30 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Base Price</label>
                  <input
                    type="number"
                    value={formData.defaultBasePrice || 10}
                    onChange={(e) => setFormData({ ...formData, defaultBasePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 px-4 py-3 border-t border-gray-700">
              <Dialog.Close className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors">
                Cancel
              </Dialog.Close>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                {editingType ? 'Save Changes' : 'Create Type'}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
