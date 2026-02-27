'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/store';
import { Building, Bus, Theater, Grid3X3, ArrowLeft, ArrowRight } from 'lucide-react';
import { cn, getBusinessTypeDisplay } from '@/lib/utils';
import { BusinessType } from '@/types';

const businessTypes: {
  type: BusinessType;
  icon: React.ReactNode;
  description: string;
  features: string[];
  hasWizard?: boolean;
}[] = [
  {
    type: 'cinema',
    icon: <Building size={32} />,
    description: 'Movie theaters, multiplexes, and screening rooms',
    features: [
      'Screen direction indicator',
      'Row labels A-Z (skip I)',
      'Seat categories: Classic, Premium, VIP, Recliner',
      'Aisle gap auto-insertion',
      'Wheelchair accessibility rows',
    ],
  },
  {
    type: 'bus',
    icon: <Bus size={32} />,
    description: 'Single deck and double deck bus layouts',
    features: [
      'Bus silhouette frame overlay',
      'Single/double deck support',
      'Driver cabin non-seat zone',
      'Sleeper berth support',
      'Emergency exit row flagging',
    ],
  },
  {
    type: 'stadium',
    icon: <Theater size={32} />,
    description: 'Sports arenas, stadiums, and large venues',
    features: [
      'Custom ground & stadium shapes',
      'Configurable section partitions',
      'Curved/arc row generation',
      'Multiple preset templates',
      'Standing area blocks',
    ],
    hasWizard: true,
  },
  {
    type: 'auditorium',
    icon: <Theater size={32} />,
    description: 'Concert halls, theaters, and performance venues',
    features: [
      'Fan-shaped layouts',
      'Orchestra pit designation',
      'Balcony as separate floor',
      'Sight-line annotations',
      'Restricted-view seat flagging',
    ],
  },
  {
    type: 'custom',
    icon: <Grid3X3 size={32} />,
    description: 'Custom venues with no preset constraints',
    features: [
      'Blank canvas to start',
      'All primitives available',
      'Define your own conventions',
      'Save as new template',
      'Full flexibility',
    ],
  },
];

export default function NewVenuePage() {
  const router = useRouter();
  const { createVenue, addToast } = useStore();

  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState<BusinessType>('cinema');
  const [venueName, setVenueName] = useState('');

  const handleCreate = () => {
    if (!venueName.trim()) {
      addToast({ message: 'Please enter a venue name', type: 'error' });
      return;
    }

    const venueId = createVenue(venueName.trim(), selectedType);
    addToast({ message: `${venueName} created successfully`, type: 'success' });
    router.push(`/venues/${venueId}/builder`);
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white">
      {/* Header */}
      <header className="bg-[#16213E] border-b border-[#0F3460]">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/venues"
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-xl font-bold">Create New Venue</h1>
              <p className="text-sm text-gray-400">Step {step} of 2</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        {step === 1 ? (
          <>
            <h2 className="text-2xl font-bold mb-2">Select Business Type</h2>
            <p className="text-gray-400 mb-8">
              Choose the type of venue you want to create. This will pre-load sensible defaults, but you can customize everything later.
            </p>

            <div className="grid gap-4">
              {businessTypes.map((bt) => (
                <div
                  key={bt.type}
                  className={cn(
                    'flex items-start gap-6 p-6 rounded-xl border-2 cursor-pointer transition-all',
                    selectedType === bt.type
                      ? 'bg-blue-600/10 border-blue-500'
                      : 'bg-[#16213E] border-[#0F3460] hover:border-gray-500'
                  )}
                  onClick={() => setSelectedType(bt.type)}
                >
                  <div
                    className={cn(
                      'p-4 rounded-xl',
                      selectedType === bt.type ? 'bg-blue-600/20 text-blue-400' : 'bg-gray-700 text-gray-400'
                    )}
                  >
                    {bt.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-1">
                      {getBusinessTypeDisplay(bt.type)}
                    </h3>
                    <p className="text-gray-400 text-sm mb-3">{bt.description}</p>
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
                      {bt.features.map((feature, i) => (
                        <li key={i} className="text-sm text-gray-500 flex items-center gap-2">
                          <span className="text-green-500">✓</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                    {bt.hasWizard && (
                      <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-green-600/20 text-green-400 rounded-full text-xs">
                        <span>Custom Builder Available</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-gray-600">
                    {selectedType === bt.type && (
                      <div className="w-3 h-3 rounded-full bg-blue-500" />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end mt-8">
              {selectedType === 'stadium' ? (
                <Link
                  href="/venues/new/stadium"
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                >
                  <span>Open Stadium Builder</span>
                  <ArrowRight size={18} />
                </Link>
              ) : (
                <button
                  onClick={() => setStep(2)}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  <span>Continue</span>
                  <ArrowRight size={18} />
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold mb-2">Venue Details</h2>
            <p className="text-gray-400 mb-8">
              Enter the basic information for your {getBusinessTypeDisplay(selectedType).toLowerCase()} venue.
            </p>

            <div className="max-w-xl bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Venue Name *
                  </label>
                  <input
                    type="text"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    placeholder="e.g., Downtown Cinema, Express Bus 42, Main Stadium"
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                    autoFocus
                  />
                </div>

                <div className="p-4 bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-gray-600 rounded">
                      {businessTypes.find((bt) => bt.type === selectedType)?.icon}
                    </div>
                    <div>
                      <p className="font-medium">{getBusinessTypeDisplay(selectedType)}</p>
                      <p className="text-sm text-gray-400">
                        {businessTypes.find((bt) => bt.type === selectedType)?.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                <ArrowLeft size={18} />
                <span>Back</span>
              </button>
              <button
                onClick={handleCreate}
                disabled={!venueName.trim()}
                className={cn(
                  'flex items-center gap-2 px-6 py-3 rounded-lg transition-colors',
                  venueName.trim()
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                )}
              >
                <span>Create Venue</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
