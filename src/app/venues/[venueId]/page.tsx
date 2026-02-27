'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { ArrowLeft, Edit3, Download, Trash2, Building, Bus, Theater, Grid3X3, Save } from 'lucide-react';
import { getBusinessTypeDisplay, formatCurrency, downloadJson, seatsToCSV, downloadCsv } from '@/lib/utils';

export default function VenueDetailPage() {
  const params = useParams();
  const router = useRouter();
  const venueId = params.venueId as string;

  const { currentVenue, loadVenue, deleteVenue, exportLayout, saveVenue, addToast } = useStore();

  useEffect(() => {
    if (venueId) {
      loadVenue(venueId);
    }
  }, [venueId, loadVenue]);

  if (!currentVenue) {
    return (
      <div className="min-h-screen bg-[#1A1A2E] text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Loading venue...</p>
          <Link href="/venues" className="text-blue-400 hover:text-blue-300">
            Back to Venues
          </Link>
        </div>
      </div>
    );
  }

  const handleExportJson = () => {
    const layout = exportLayout();
    if (layout) {
      downloadJson(layout, `${currentVenue.meta.name.toLowerCase().replace(/\s+/g, '-')}-layout.json`);
      addToast({ message: 'Layout exported as JSON', type: 'success' });
    }
  };

  const handleExportCsv = () => {
    const seats = Object.values(currentVenue.seats);
    const csv = seatsToCSV(seats);
    downloadCsv(csv, `${currentVenue.meta.name.toLowerCase().replace(/\s+/g, '-')}-seats.csv`);
    addToast({ message: 'Seats exported as CSV', type: 'success' });
  };

  const handleDelete = () => {
    if (confirm(`Delete "${currentVenue.meta.name}"? This action cannot be undone.`)) {
      deleteVenue(venueId);
      addToast({ message: 'Venue deleted', type: 'success' });
      router.push('/venues');
    }
  };

  const getBusinessTypeIcon = () => {
    switch (currentVenue.meta.businessType) {
      case 'cinema':
        return <Building size={32} className="text-purple-400" />;
      case 'bus':
        return <Bus size={32} className="text-blue-400" />;
      case 'stadium':
        return <Theater size={32} className="text-green-400" />;
      case 'auditorium':
        return <Theater size={32} className="text-orange-400" />;
      default:
        return <Grid3X3 size={32} className="text-gray-400" />;
    }
  };

  const seatCount = Object.keys(currentVenue.seats).length;
  const activeSeats = Object.values(currentVenue.seats).filter(s => s.status === 'ACTIVE').length;
  const totalCapacity = activeSeats;
  const avgPrice = seatCount > 0
    ? Object.values(currentVenue.seats).reduce((sum, s) => sum + s.basePrice, 0) / seatCount
    : 0;

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white">
      {/* Header */}
      <header className="bg-[#16213E] border-b border-[#0F3460]">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/venues" className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <div className="flex-1">
              <h1 className="text-xl font-bold">{currentVenue.meta.name}</h1>
              <p className="text-sm text-gray-400">{getBusinessTypeDisplay(currentVenue.meta.businessType)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-red-600/20 rounded-lg transition-colors"
              >
                <Trash2 size={18} />
                <span>Delete</span>
              </button>
              <Link
                href={`/venues/${venueId}/builder`}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Edit3 size={18} />
                <span>Edit Layout</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Venue Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview Card */}
            <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-4 bg-gray-700/50 rounded-xl">
                  {getBusinessTypeIcon()}
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{currentVenue.meta.name}</h2>
                  <p className="text-gray-400">{getBusinessTypeDisplay(currentVenue.meta.businessType)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-700/30 rounded-lg p-4">
                  <p className="text-2xl font-bold text-white">{seatCount}</p>
                  <p className="text-sm text-gray-400">Total Seats</p>
                </div>
                <div className="bg-gray-700/30 rounded-lg p-4">
                  <p className="text-2xl font-bold text-green-400">{activeSeats}</p>
                  <p className="text-sm text-gray-400">Active Seats</p>
                </div>
                <div className="bg-gray-700/30 rounded-lg p-4">
                  <p className="text-2xl font-bold text-white">{currentVenue.floors.length}</p>
                  <p className="text-sm text-gray-400">Floors</p>
                </div>
                <div className="bg-gray-700/30 rounded-lg p-4">
                  <p className="text-2xl font-bold text-white">{Object.keys(currentVenue.sections).length}</p>
                  <p className="text-sm text-gray-400">Sections</p>
                </div>
              </div>
            </div>

            {/* Floors */}
            <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
              <h3 className="text-lg font-semibold mb-4">Floors</h3>
              <div className="space-y-3">
                {currentVenue.floors.map((floor) => {
                  const floorSections = Object.values(currentVenue.sections).filter(s => s.floorId === floor.floorId);
                  const floorSeats = Object.values(currentVenue.seats).filter(s => {
                    const section = currentVenue.sections[s.sectionId];
                    return section?.floorId === floor.floorId;
                  });

                  return (
                    <div
                      key={floor.floorId}
                      className="flex items-center justify-between p-4 bg-gray-700/30 rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{floor.displayName}</p>
                        <p className="text-sm text-gray-400">
                          {floorSections.length} section(s) • {floorSeats.length} seats
                        </p>
                      </div>
                      <div className={`px-3 py-1 rounded text-sm ${floor.visible ? 'bg-green-600/20 text-green-400' : 'bg-gray-600/20 text-gray-400'}`}>
                        {floor.visible ? 'Visible' : 'Hidden'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Seat Types Distribution */}
            <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
              <h3 className="text-lg font-semibold mb-4">Seat Types Distribution</h3>
              <div className="space-y-3">
                {currentVenue.seatTypes.map((type) => {
                  const count = Object.values(currentVenue.seats).filter(s => s.seatTypeId === type.typeId).length;
                  const percentage = seatCount > 0 ? (count / seatCount) * 100 : 0;

                  if (count === 0) return null;

                  return (
                    <div key={type.typeId} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <span>{type.icon}</span>
                          <span>{type.name}</span>
                        </span>
                        <span className="text-gray-400">{count} ({percentage.toFixed(1)}%)</span>
                      </div>
                      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: type.defaultColor,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  href={`/venues/${venueId}/builder`}
                  className="flex items-center gap-3 p-3 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded-lg transition-colors"
                >
                  <Edit3 size={18} />
                  <span>Edit Layout</span>
                </Link>
                <button
                  onClick={handleExportJson}
                  className="w-full flex items-center gap-3 p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <Download size={18} />
                  <span>Export JSON</span>
                </button>
                <button
                  onClick={handleExportCsv}
                  className="w-full flex items-center gap-3 p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <Download size={18} />
                  <span>Export CSV</span>
                </button>
                <button
                  onClick={() => {
                    saveVenue();
                    addToast({ message: 'Venue saved', type: 'success' });
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <Save size={18} />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>

            {/* Venue Details */}
            <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
              <h3 className="text-lg font-semibold mb-4">Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Currency</span>
                  <span>{currentVenue.meta.currency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Timezone</span>
                  <span>{currentVenue.meta.timezone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Avg. Price</span>
                  <span className="text-green-400">{formatCurrency(avgPrice, currentVenue.meta.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Canvas Size</span>
                  <span>{currentVenue.canvasSettings.width} × {currentVenue.canvasSettings.height}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Created</span>
                  <span>{new Date(currentVenue.meta.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Last Modified</span>
                  <span>{new Date(currentVenue.meta.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Venue ID */}
            <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
              <h3 className="text-lg font-semibold mb-4">Venue ID</h3>
              <code className="block bg-gray-700/50 rounded p-3 text-xs text-gray-400 break-all">
                {currentVenue.meta.venueId}
              </code>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
