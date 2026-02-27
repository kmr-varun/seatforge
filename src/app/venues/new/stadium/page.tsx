'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/store';
import { ArrowLeft, ArrowRight, Circle, Square, RectangleHorizontal, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GroundShape, StadiumShape, StadiumConfig, PartitionConfig } from '@/types';
import { generateConfigurableStadiumLayout, STADIUM_PRESETS } from '@/lib/stadium-templates';

const shapeOptions: { value: GroundShape | StadiumShape; label: string; icon: React.ReactNode; description: string }[] = [
  { value: 'rectangle', label: 'Rectangle', icon: <RectangleHorizontal size={32} />, description: 'Standard rectangular shape' },
  { value: 'square', label: 'Square', icon: <Square size={32} />, description: 'Equal width and height' },
  { value: 'circle', label: 'Circle', icon: <Circle size={32} />, description: 'Perfectly round shape' },
  { value: 'oval', label: 'Oval', icon: <Circle size={32} className="scale-x-150" />, description: 'Elliptical shape' },
];

const defaultPartitionColors = {
  north: '#3B82F6',
  south: '#EF4444',
  east: '#10B981',
  west: '#F59E0B',
};

const STAND_NAMES = ['Lower', 'Middle', 'Upper', 'Top'];

export default function StadiumWizardPage() {
  const router = useRouter();
  const { addToast, importLayout, saveVenue } = useStore();

  const [step, setStep] = useState(1);
  const [groundShape, setGroundShape] = useState<GroundShape>('rectangle');
  const [stadiumShape, setStadiumShape] = useState<StadiumShape>('oval');
  const [venueName, setVenueName] = useState('');

  // Partitions = horizontal divisions around the field
  const [partitions, setPartitions] = useState({
    north: { name: 'North', sections: 3, color: defaultPartitionColors.north },
    south: { name: 'South', sections: 3, color: defaultPartitionColors.south },
    east: { name: 'East', sections: 2, color: defaultPartitionColors.east },
    west: { name: 'West', sections: 2, color: defaultPartitionColors.west },
  });
  const [corners, setCorners] = useState(true);

  // Stands = vertical tiers (Lower, Upper, etc.)
  const [stands, setStands] = useState(2);
  const [rowsPerStand, setRowsPerStand] = useState(8);

  const [isGenerating, setIsGenerating] = useState(false);

  const updatePartition = (key: keyof typeof partitions, field: keyof PartitionConfig, value: string | number) => {
    setPartitions(prev => ({
      ...prev,
      [key]: { ...prev[key], [field]: value }
    }));
  };

  const handleCreate = async () => {
    if (!venueName.trim()) {
      addToast({ message: 'Please enter a venue name', type: 'error' });
      return;
    }

    setIsGenerating(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 100));

      const config: StadiumConfig = {
        groundShape,
        stadiumShape,
        partitions,
        corners,
        stands,
        groundWidth: groundShape === 'square' || groundShape === 'circle' ? 300 : 420,
        groundHeight: groundShape === 'square' || groundShape === 'circle' ? 300 : 260,
        rowsPerStand,
        seatSize: 20,
      };

      const layout = generateConfigurableStadiumLayout(config, venueName);
      importLayout(layout);
      saveVenue();

      const sectionCount = Object.keys(layout.sections).length + Object.values(layout.shapes).filter(s => s.shapeType === 'polygon').length;
      addToast({ message: `${venueName} created with ${sectionCount} sections`, type: 'success' });
      router.push(`/venues/${layout.meta.venueId}/builder`);
    } catch (error) {
      console.error('Failed to generate stadium:', error);
      addToast({ message: 'Failed to generate stadium layout', type: 'error' });
      setIsGenerating(false);
    }
  };

  const handlePresetSelect = async (presetKey: string) => {
    const preset = STADIUM_PRESETS[presetKey];
    if (!preset) return;

    setIsGenerating(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 100));

      const layout = generateConfigurableStadiumLayout(preset.config, preset.name);
      importLayout(layout);
      saveVenue();

      addToast({ message: `${preset.name} created successfully`, type: 'success' });
      router.push(`/venues/${layout.meta.venueId}/builder`);
    } catch (error) {
      console.error('Failed to generate preset:', error);
      addToast({ message: 'Failed to generate preset', type: 'error' });
      setIsGenerating(false);
    }
  };

  const totalSections = (partitions.north.sections + partitions.south.sections +
    partitions.east.sections + partitions.west.sections + (corners ? 4 : 0)) * stands;

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white">
      {/* Header */}
      <header className="bg-[#16213E] border-b border-[#0F3460]">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/venues/new"
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-xl font-bold">Stadium Builder</h1>
              <p className="text-sm text-gray-400">Step {step} of 4</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Quick Presets */}
        <div className="mb-10">
          <h2 className="text-lg font-semibold mb-4">Quick Start Presets</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(STADIUM_PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => handlePresetSelect(key)}
                disabled={isGenerating}
                className="p-4 bg-[#16213E] border border-[#0F3460] rounded-xl hover:border-blue-500/50 transition-colors text-left disabled:opacity-50"
              >
                <div className="text-2xl mb-2">{preset.icon}</div>
                <p className="font-medium text-sm">{preset.name}</p>
                <p className="text-xs text-gray-400 mt-1">{preset.description}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-[#0F3460] pt-8 mb-6">
          <h2 className="text-lg font-semibold mb-2">Custom Configuration</h2>
          <p className="text-sm text-gray-400 mb-6">Or build your own stadium layout step by step</p>
        </div>

        {/* Step 1: Ground Shape */}
        {step === 1 && (
          <>
            <h2 className="text-2xl font-bold mb-2">Select Ground/Field Shape</h2>
            <p className="text-gray-400 mb-8">
              Choose the shape of the playing field or central area.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {shapeOptions.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    'flex flex-col items-center p-6 rounded-xl border-2 cursor-pointer transition-all',
                    groundShape === option.value
                      ? 'bg-green-600/10 border-green-500'
                      : 'bg-[#16213E] border-[#0F3460] hover:border-gray-500'
                  )}
                  onClick={() => setGroundShape(option.value)}
                >
                  <div
                    className={cn(
                      'p-4 rounded-xl mb-3',
                      groundShape === option.value ? 'bg-green-600/20 text-green-400' : 'bg-gray-700 text-gray-400'
                    )}
                  >
                    {option.icon}
                  </div>
                  <h3 className="font-semibold">{option.label}</h3>
                  <p className="text-xs text-gray-400 text-center mt-1">{option.description}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <span>Continue</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}

        {/* Step 2: Stadium Shape */}
        {step === 2 && (
          <>
            <h2 className="text-2xl font-bold mb-2">Select Stadium Shape</h2>
            <p className="text-gray-400 mb-8">
              Choose the overall shape of the stadium seating arrangement.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {shapeOptions.map((option) => (
                <div
                  key={option.value}
                  className={cn(
                    'flex flex-col items-center p-6 rounded-xl border-2 cursor-pointer transition-all',
                    stadiumShape === option.value
                      ? 'bg-blue-600/10 border-blue-500'
                      : 'bg-[#16213E] border-[#0F3460] hover:border-gray-500'
                  )}
                  onClick={() => setStadiumShape(option.value)}
                >
                  <div
                    className={cn(
                      'p-4 rounded-xl mb-3',
                      stadiumShape === option.value ? 'bg-blue-600/20 text-blue-400' : 'bg-gray-700 text-gray-400'
                    )}
                  >
                    {option.icon}
                  </div>
                  <h3 className="font-semibold">{option.label}</h3>
                  <p className="text-xs text-gray-400 text-center mt-1">{option.description}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                <ArrowLeft size={18} />
                <span>Back</span>
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <span>Continue</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}

        {/* Step 3: Partitions & Stands Configuration */}
        {step === 3 && (
          <>
            <h2 className="text-2xl font-bold mb-2">Configure Partitions & Stands</h2>
            <p className="text-gray-400 mb-8">
              <strong>Partitions</strong> = Horizontal areas around the field (North, South, East, West)<br/>
              <strong>Stands</strong> = Vertical tiers within each partition (Lower, Upper, etc.)
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Controls */}
              <div className="space-y-4">
                {/* Partitions */}
                <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-4">
                  <h3 className="font-semibold mb-4 text-blue-400">Partitions (Horizontal)</h3>
                  <div className="space-y-3">
                    {(['north', 'south', 'east', 'west'] as const).map((key) => (
                      <div key={key} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded"
                            style={{ backgroundColor: partitions[key].color }}
                          />
                          <input
                            type="text"
                            value={partitions[key].name}
                            onChange={(e) => updatePartition(key, 'name', e.target.value)}
                            className="bg-transparent border-b border-gray-600 focus:border-blue-500 outline-none px-1 py-0.5 text-sm w-24"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-400 mr-2">Sections:</span>
                          <button
                            onClick={() => updatePartition(key, 'sections', Math.max(1, partitions[key].sections - 1))}
                            className="w-7 h-7 bg-gray-700 hover:bg-gray-600 rounded text-sm"
                          >
                            -
                          </button>
                          <span className="w-6 text-center text-sm">{partitions[key].sections}</span>
                          <button
                            onClick={() => updatePartition(key, 'sections', Math.min(8, partitions[key].sections + 1))}
                            className="w-7 h-7 bg-gray-700 hover:bg-gray-600 rounded text-sm"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Corners */}
                <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-purple-500" />
                      <span className="font-medium">Corner Partitions</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={corners}
                        onChange={(e) => setCorners(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                </div>

                {/* Stands (Vertical Tiers) */}
                <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-4">
                  <h3 className="font-semibold mb-4 text-green-400">Stands (Vertical Tiers)</h3>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm">Number of tiers</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setStands(s => Math.max(1, s - 1))}
                        className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">{stands}</span>
                      <button
                        onClick={() => setStands(s => Math.min(4, s + 1))}
                        className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    Tiers: {STAND_NAMES.slice(0, stands).join(' → ')}
                  </div>
                </div>

                {/* Rows per stand */}
                <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Rows per Stand</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setRowsPerStand(r => Math.max(3, r - 1))}
                        className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">{rowsPerStand}</span>
                      <button
                        onClick={() => setRowsPerStand(r => Math.min(20, r + 1))}
                        className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
                <h3 className="font-semibold mb-4">Preview</h3>
                <div className="flex items-center justify-center h-80 bg-[#1A1A2E] rounded-lg">
                  <svg viewBox="0 0 300 300" className="w-full h-full p-2">
                    {/* Stadium shape with multiple stand tiers */}
                    {(stadiumShape === 'oval' || stadiumShape === 'circle') ? (
                      // Oval/Circle stadium
                      <>
                        {/* Draw stand tiers from outer to inner */}
                        {Array.from({ length: stands }).map((_, tierIdx) => {
                          const tierNum = stands - 1 - tierIdx; // Draw outer first
                          const baseRadius = stadiumShape === 'circle' ? 60 : 55;
                          const tierDepth = 20;
                          const innerR = baseRadius + tierNum * (tierDepth + 3);
                          const outerR = innerR + tierDepth;
                          const radiusY = stadiumShape === 'circle' ? 1 : 0.8;

                          return (
                            <g key={tierIdx}>
                              {/* North partition arc */}
                              <path
                                d={describeArc(150, 150, innerR, outerR, 225, 315, radiusY)}
                                fill={partitions.north.color} fillOpacity={0.4 + tierNum * 0.15}
                                stroke={partitions.north.color} strokeWidth="1"
                              />
                              {/* South partition arc */}
                              <path
                                d={describeArc(150, 150, innerR, outerR, 45, 135, radiusY)}
                                fill={partitions.south.color} fillOpacity={0.4 + tierNum * 0.15}
                                stroke={partitions.south.color} strokeWidth="1"
                              />
                              {/* East partition arc */}
                              <path
                                d={describeArc(150, 150, innerR, outerR, 315, 405, radiusY)}
                                fill={partitions.east.color} fillOpacity={0.4 + tierNum * 0.15}
                                stroke={partitions.east.color} strokeWidth="1"
                              />
                              {/* West partition arc */}
                              <path
                                d={describeArc(150, 150, innerR, outerR, 135, 225, radiusY)}
                                fill={partitions.west.color} fillOpacity={0.4 + tierNum * 0.15}
                                stroke={partitions.west.color} strokeWidth="1"
                              />
                              {/* Corners */}
                              {corners && (
                                <>
                                  <path d={describeArc(150, 150, innerR, outerR, 210, 240, radiusY)} fill="#8B5CF6" fillOpacity={0.4 + tierNum * 0.15} />
                                  <path d={describeArc(150, 150, innerR, outerR, 300, 330, radiusY)} fill="#8B5CF6" fillOpacity={0.4 + tierNum * 0.15} />
                                  <path d={describeArc(150, 150, innerR, outerR, 30, 60, radiusY)} fill="#8B5CF6" fillOpacity={0.4 + tierNum * 0.15} />
                                  <path d={describeArc(150, 150, innerR, outerR, 120, 150, radiusY)} fill="#8B5CF6" fillOpacity={0.4 + tierNum * 0.15} />
                                </>
                              )}
                            </g>
                          );
                        })}
                      </>
                    ) : (
                      // Rectangle/Square stadium
                      <>
                        {Array.from({ length: stands }).map((_, tierIdx) => {
                          const tierNum = stands - 1 - tierIdx;
                          const tierDepth = 18;
                          const gap = tierNum * (tierDepth + 4);
                          const opacity = 0.4 + tierNum * 0.15;

                          return (
                            <g key={tierIdx}>
                              {/* North */}
                              <rect x={45 + gap} y={45 - gap} width={210 - gap * 2} height={tierDepth} fill={partitions.north.color} fillOpacity={opacity} rx="2" />
                              {/* South */}
                              <rect x={45 + gap} y={255 - tierDepth + gap} width={210 - gap * 2} height={tierDepth} fill={partitions.south.color} fillOpacity={opacity} rx="2" />
                              {/* East */}
                              <rect x={255 - tierDepth + gap} y={65 + gap} width={tierDepth} height={170 - gap * 2} fill={partitions.east.color} fillOpacity={opacity} rx="2" />
                              {/* West */}
                              <rect x={45 - gap} y={65 + gap} width={tierDepth} height={170 - gap * 2} fill={partitions.west.color} fillOpacity={opacity} rx="2" />
                              {/* Corners */}
                              {corners && (
                                <>
                                  <rect x={45 - gap} y={45 - gap} width={tierDepth} height={tierDepth} fill="#8B5CF6" fillOpacity={opacity} rx="2" />
                                  <rect x={255 - tierDepth + gap} y={45 - gap} width={tierDepth} height={tierDepth} fill="#8B5CF6" fillOpacity={opacity} rx="2" />
                                  <rect x={45 - gap} y={255 - tierDepth + gap} width={tierDepth} height={tierDepth} fill="#8B5CF6" fillOpacity={opacity} rx="2" />
                                  <rect x={255 - tierDepth + gap} y={255 - tierDepth + gap} width={tierDepth} height={tierDepth} fill="#8B5CF6" fillOpacity={opacity} rx="2" />
                                </>
                              )}
                            </g>
                          );
                        })}
                      </>
                    )}

                    {/* Ground shape */}
                    {(groundShape === 'oval' || groundShape === 'circle') ? (
                      <ellipse
                        cx="150" cy="150"
                        rx={groundShape === 'circle' ? 45 : 55}
                        ry={groundShape === 'circle' ? 45 : 35}
                        fill="#166534" stroke="#22C55E" strokeWidth="2"
                      />
                    ) : (
                      <rect
                        x={groundShape === 'square' ? 105 : 90}
                        y={groundShape === 'square' ? 105 : 115}
                        width={groundShape === 'square' ? 90 : 120}
                        height={groundShape === 'square' ? 90 : 70}
                        fill="#166534" stroke="#22C55E" strokeWidth="2" rx="4"
                      />
                    )}

                    {/* Labels */}
                    <text x="150" y="30" textAnchor="middle" fill={partitions.north.color} fontSize="10" fontWeight="bold">{partitions.north.name}</text>
                    <text x="150" y="285" textAnchor="middle" fill={partitions.south.color} fontSize="10" fontWeight="bold">{partitions.south.name}</text>
                    <text x="285" y="155" textAnchor="middle" fill={partitions.east.color} fontSize="10" fontWeight="bold" transform="rotate(90, 285, 155)">{partitions.east.name}</text>
                    <text x="15" y="155" textAnchor="middle" fill={partitions.west.color} fontSize="10" fontWeight="bold" transform="rotate(-90, 15, 155)">{partitions.west.name}</text>
                  </svg>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-center text-sm">
                  <div className="bg-gray-800 rounded p-2">
                    <span className="text-gray-400">Partitions:</span>
                    <span className="ml-1 font-medium">{4 + (corners ? 4 : 0)}</span>
                  </div>
                  <div className="bg-gray-800 rounded p-2">
                    <span className="text-gray-400">Stand Tiers:</span>
                    <span className="ml-1 font-medium">{stands}</span>
                  </div>
                  <div className="bg-gray-800 rounded p-2 col-span-2">
                    <span className="text-gray-400">Total Sections:</span>
                    <span className="ml-1 font-medium">{totalSections}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                <ArrowLeft size={18} />
                <span>Back</span>
              </button>
              <button
                onClick={() => setStep(4)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <span>Continue</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}

        {/* Step 4: Name & Create */}
        {step === 4 && (
          <>
            <h2 className="text-2xl font-bold mb-2">Name Your Stadium</h2>
            <p className="text-gray-400 mb-8">
              Enter a name for your stadium and review your configuration.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Stadium Name *
                  </label>
                  <input
                    type="text"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    placeholder="e.g., National Stadium, City Arena"
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                    autoFocus
                  />
                </div>

                <h3 className="font-semibold mb-4">Configuration Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Ground Shape</span>
                    <span className="capitalize">{groundShape}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Stadium Shape</span>
                    <span className="capitalize">{stadiumShape}</span>
                  </div>
                  <div className="border-t border-gray-700 my-3" />
                  <div className="text-xs text-blue-400 font-medium mb-2">PARTITIONS (Horizontal)</div>
                  {(['north', 'south', 'east', 'west'] as const).map(key => (
                    <div key={key} className="flex justify-between">
                      <span className="text-gray-400">{partitions[key].name}</span>
                      <span>{partitions[key].sections} section{partitions[key].sections > 1 ? 's' : ''}</span>
                    </div>
                  ))}
                  {corners && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Corners</span>
                      <span>4 corners</span>
                    </div>
                  )}
                  <div className="border-t border-gray-700 my-3" />
                  <div className="text-xs text-green-400 font-medium mb-2">STANDS (Vertical Tiers)</div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Tiers</span>
                    <span>{STAND_NAMES.slice(0, stands).join(', ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Rows per tier</span>
                    <span>{rowsPerStand}</span>
                  </div>
                  <div className="border-t border-gray-700 my-3" />
                  <div className="flex justify-between font-medium">
                    <span className="text-gray-300">Total Sections</span>
                    <span>{totalSections}</span>
                  </div>
                </div>
              </div>

              {/* Final Preview */}
              <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
                <h3 className="font-semibold mb-4">Final Preview</h3>
                <div className="flex items-center justify-center h-64 bg-[#1A1A2E] rounded-lg">
                  <svg viewBox="0 0 300 300" className="w-full h-full p-4">
                    {/* Stadium outline */}
                    {(stadiumShape === 'oval' || stadiumShape === 'circle') ? (
                      <ellipse
                        cx="150" cy="150"
                        rx={stadiumShape === 'circle' ? 130 : 140}
                        ry={stadiumShape === 'circle' ? 130 : 110}
                        fill="#1F2937" stroke="#374151" strokeWidth="2"
                      />
                    ) : (
                      <rect x="15" y="40" width="270" height="220" fill="#1F2937" stroke="#374151" strokeWidth="2" rx="8" />
                    )}

                    {/* Ground */}
                    {(groundShape === 'oval' || groundShape === 'circle') ? (
                      <ellipse
                        cx="150" cy="150"
                        rx={groundShape === 'circle' ? 50 : 70}
                        ry={groundShape === 'circle' ? 50 : 45}
                        fill="#166534" stroke="#22C55E" strokeWidth="2"
                      />
                    ) : (
                      <rect
                        x={groundShape === 'square' ? 100 : 80}
                        y={groundShape === 'square' ? 100 : 105}
                        width={groundShape === 'square' ? 100 : 140}
                        height={groundShape === 'square' ? 100 : 90}
                        fill="#166534" stroke="#22C55E" strokeWidth="2" rx="4"
                      />
                    )}

                    {/* Stadium name */}
                    <text x="150" y="155" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">
                      {venueName || 'Stadium'}
                    </text>
                  </svg>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setStep(3)}
                className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                <ArrowLeft size={18} />
                <span>Back</span>
              </button>
              <button
                onClick={handleCreate}
                disabled={!venueName.trim() || isGenerating}
                className={cn(
                  'flex items-center gap-2 px-6 py-3 rounded-lg transition-colors',
                  venueName.trim() && !isGenerating
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                )}
              >
                {isGenerating ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <span>Create Stadium</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

// Helper function to describe an arc path for SVG
function describeArc(cx: number, cy: number, innerR: number, outerR: number, startAngle: number, endAngle: number, radiusYScale: number = 1): string {
  const innerRY = innerR * radiusYScale;
  const outerRY = outerR * radiusYScale;

  const start1 = polarToCartesian(cx, cy, outerR, outerRY, endAngle);
  const end1 = polarToCartesian(cx, cy, outerR, outerRY, startAngle);
  const start2 = polarToCartesian(cx, cy, innerR, innerRY, startAngle);
  const end2 = polarToCartesian(cx, cy, innerR, innerRY, endAngle);

  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;

  return [
    'M', start1.x, start1.y,
    'A', outerR, outerRY, 0, largeArcFlag, 0, end1.x, end1.y,
    'L', start2.x, start2.y,
    'A', innerR, innerRY, 0, largeArcFlag, 1, end2.x, end2.y,
    'Z'
  ].join(' ');
}

function polarToCartesian(cx: number, cy: number, rx: number, ry: number, angle: number) {
  const rad = (angle - 90) * Math.PI / 180;
  return {
    x: cx + rx * Math.cos(rad),
    y: cy + ry * Math.sin(rad)
  };
}
