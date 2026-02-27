'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { Plus, Trash2, Edit3, ExternalLink, Building, Bus, Theater, Grid3X3 } from 'lucide-react';
import { cn, getBusinessTypeDisplay } from '@/lib/utils';
import { BusinessType } from '@/types';

const businessTypeIcons: Record<BusinessType, React.ReactNode> = {
  cinema: <Building size={24} />,
  bus: <Bus size={24} />,
  stadium: <Theater size={24} />,
  auditorium: <Theater size={24} />,
  custom: <Grid3X3 size={24} />,
};

const businessTypeColors: Record<BusinessType, string> = {
  cinema: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  bus: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  stadium: 'bg-green-500/20 text-green-400 border-green-500/30',
  auditorium: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  custom: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

export default function VenuesPage() {
  const router = useRouter();
  const { venues, deleteVenue, addToast } = useStore();

  const handleDelete = (venueId: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      deleteVenue(venueId);
      addToast({ message: `${name} deleted`, type: 'success' });
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white">
      {/* Header */}
      <header className="bg-[#16213E] border-b border-[#0F3460]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/" className="text-2xl font-bold text-white hover:text-blue-400 transition-colors">
                SeatForge
              </Link>
              <p className="text-sm text-gray-400 mt-1">Universal Venue Layout Builder</p>
            </div>
            <nav className="flex items-center gap-6">
              <Link href="/venues" className="text-white font-medium">
                Venues
              </Link>
              <Link href="/seat-types" className="text-gray-400 hover:text-white transition-colors">
                Seat Types
              </Link>
              <Link href="/pricing" className="text-gray-400 hover:text-white transition-colors">
                Pricing
              </Link>
              <Link href="/templates" className="text-gray-400 hover:text-white transition-colors">
                Templates
              </Link>
              <Link href="/settings" className="text-gray-400 hover:text-white transition-colors">
                Settings
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Venues</h1>
            <p className="text-gray-400 mt-1">Manage and edit your venue layouts</p>
          </div>
          <Link
            href="/venues/new"
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <Plus size={20} />
            <span>Create Venue</span>
          </Link>
        </div>

        {venues.length === 0 ? (
          <div className="text-center py-20 bg-[#16213E] rounded-xl border border-[#0F3460]">
            <div className="text-6xl mb-4">🏟️</div>
            <h2 className="text-xl font-semibold mb-2">No Venues Yet</h2>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Create your first venue to start designing seat layouts for cinemas, buses, stadiums, and more.
            </p>
            <Link
              href="/venues/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Plus size={20} />
              <span>Create Your First Venue</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {venues.map((venue) => (
              <div
                key={venue.venueId}
                className="bg-[#16213E] rounded-xl border border-[#0F3460] overflow-hidden hover:border-blue-500/50 transition-colors group"
              >
                {/* Venue Preview */}
                <div className="h-40 bg-[#1A1A2E] flex items-center justify-center relative">
                  <div className={cn('p-4 rounded-full border', businessTypeColors[venue.businessType])}>
                    {businessTypeIcons[venue.businessType]}
                  </div>
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                    <button
                      onClick={() => handleDelete(venue.venueId, venue.name)}
                      className="p-2 bg-red-600/80 hover:bg-red-600 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Venue Info */}
                <div className="p-4">
                  <h3 className="text-lg font-semibold mb-1">{venue.name}</h3>
                  <p className="text-sm text-gray-400 mb-3">
                    {getBusinessTypeDisplay(venue.businessType)}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <span>{venue.seatCount} seats</span>
                    <span>•</span>
                    <span>{venue.floorCount} floor{venue.floorCount !== 1 ? 's' : ''}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/venues/${venue.venueId}/builder`}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                    >
                      <Edit3 size={16} />
                      <span>Edit Layout</span>
                    </Link>
                    <Link
                      href={`/venues/${venue.venueId}`}
                      className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                    >
                      <ExternalLink size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
