'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/store';
import { Plus, Trash2, Edit3, ArrowLeft } from 'lucide-react';
import { PricingTier, PricingCondition, PricingModifierType } from '@/types';
import * as Dialog from '@radix-ui/react-dialog';

export default function PricingPage() {
  const { currentVenue, addPricingTier, updatePricingTier, deletePricingTier, addToast } = useStore();
  const [editingTier, setEditingTier] = useState<PricingTier | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const pricingTiers = currentVenue?.pricingTiers || [];

  const [formData, setFormData] = useState<Partial<PricingTier>>({
    name: '',
    condition: 'ALWAYS',
    modifierType: 'ADD_AMOUNT',
    modifierValue: 0,
    priority: 1,
  });

  const handleCreate = () => {
    setEditingTier(null);
    setFormData({
      name: '',
      condition: 'ALWAYS',
      modifierType: 'ADD_AMOUNT',
      modifierValue: 0,
      priority: 1,
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (tier: PricingTier) => {
    setEditingTier(tier);
    setFormData(tier);
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!formData.name?.trim()) {
      addToast({ message: 'Please enter a tier name', type: 'error' });
      return;
    }

    if (editingTier) {
      updatePricingTier(editingTier.tierId, formData);
      addToast({ message: 'Pricing tier updated', type: 'success' });
    } else {
      addPricingTier(formData as Omit<PricingTier, 'tierId'>);
      addToast({ message: 'Pricing tier created', type: 'success' });
    }
    setIsDialogOpen(false);
  };

  const handleDelete = (tierId: string, name: string) => {
    if (confirm(`Delete "${name}" pricing tier?`)) {
      deletePricingTier(tierId);
      addToast({ message: 'Pricing tier deleted', type: 'success' });
    }
  };

  const getConditionLabel = (condition: PricingCondition) => {
    const labels: Record<PricingCondition, string> = {
      ALWAYS: 'Always Applied',
      WEEKEND: 'Weekends Only',
      WEEKDAY: 'Weekdays Only',
      DATE_RANGE: 'Date Range',
      CUSTOM: 'Custom Condition',
    };
    return labels[condition] || condition;
  };

  const getModifierLabel = (type: PricingModifierType, value: number) => {
    switch (type) {
      case 'FIXED_PRICE':
        return `Fixed: $${value}`;
      case 'ADD_AMOUNT':
        return `+$${value}`;
      case 'SUBTRACT_AMOUNT':
        return `-$${value}`;
      case 'MULTIPLY_FACTOR':
        return `×${value}`;
      default:
        return String(value);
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
                <h1 className="text-xl font-bold">Pricing Tiers</h1>
                <p className="text-sm text-gray-400">Manage pricing rules and modifiers</p>
              </div>
            </div>
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <Plus size={18} />
              <span>Add Tier</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {!currentVenue ? (
          <div className="text-center py-20 bg-[#16213E] rounded-xl border border-[#0F3460]">
            <p className="text-gray-400 mb-4">Create or open a venue to manage pricing tiers</p>
            <Link
              href="/venues/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <Plus size={16} />
              <span>Create Venue</span>
            </Link>
          </div>
        ) : pricingTiers.length === 0 ? (
          <div className="text-center py-20 bg-[#16213E] rounded-xl border border-[#0F3460]">
            <div className="text-4xl mb-4">💰</div>
            <h2 className="text-xl font-semibold mb-2">No Pricing Tiers</h2>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Create pricing tiers to apply surcharges or discounts based on conditions like weekends, special dates, or custom rules.
            </p>
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <Plus size={16} />
              <span>Create First Tier</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {pricingTiers
              .sort((a, b) => b.priority - a.priority)
              .map((tier) => (
                <div
                  key={tier.tierId}
                  className="bg-[#16213E] rounded-xl border border-[#0F3460] p-4 flex items-center justify-between hover:border-gray-500 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-600/20 rounded-lg flex items-center justify-center">
                      <span className="text-xl font-bold text-purple-400">P{tier.priority}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold">{tier.name}</h3>
                      <p className="text-sm text-gray-400">{getConditionLabel(tier.condition)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-lg font-semibold text-green-400">
                        {getModifierLabel(tier.modifierType, tier.modifierValue)}
                      </p>
                      <p className="text-xs text-gray-500">{tier.modifierType.replace('_', ' ')}</p>
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEdit(tier)}
                        className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <Edit3 size={16} className="text-gray-400" />
                      </button>
                      <button
                        onClick={() => handleDelete(tier.tierId, tier.name)}
                        className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} className="text-red-400" />
                      </button>
                    </div>
                  </div>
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
                {editingTier ? 'Edit Pricing Tier' : 'Create Pricing Tier'}
              </Dialog.Title>
              <Dialog.Close className="text-gray-400 hover:text-white">×</Dialog.Close>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="text-xs text-gray-400 block mb-1">Tier Name</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Weekend Premium, Early Bird"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Condition</label>
                  <select
                    value={formData.condition || 'ALWAYS'}
                    onChange={(e) => setFormData({ ...formData, condition: e.target.value as PricingCondition })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  >
                    <option value="ALWAYS">Always Applied</option>
                    <option value="WEEKEND">Weekends Only</option>
                    <option value="WEEKDAY">Weekdays Only</option>
                    <option value="DATE_RANGE">Date Range</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Priority</label>
                  <input
                    type="number"
                    value={formData.priority || 1}
                    onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Modifier Type</label>
                  <select
                    value={formData.modifierType || 'ADD_AMOUNT'}
                    onChange={(e) => setFormData({ ...formData, modifierType: e.target.value as PricingModifierType })}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  >
                    <option value="FIXED_PRICE">Fixed Price</option>
                    <option value="ADD_AMOUNT">Add Amount</option>
                    <option value="SUBTRACT_AMOUNT">Subtract Amount</option>
                    <option value="MULTIPLY_FACTOR">Multiply Factor</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Value</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.modifierValue || 0}
                    onChange={(e) => setFormData({ ...formData, modifierValue: parseFloat(e.target.value) || 0 })}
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
                {editingTier ? 'Save Changes' : 'Create Tier'}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
