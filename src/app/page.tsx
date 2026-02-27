'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { Plus, Building, Bus, Theater, Grid3X3, Clock, Layers, Settings, BookTemplate } from 'lucide-react';
import { getBusinessTypeDisplay } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const { venues, loadTemplates, templates } = useStore();

  // Load templates on mount
  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const recentVenues = [...venues]
    .sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime())
    .slice(0, 5);

  const totalSeats = venues.reduce((sum, v) => sum + v.seatCount, 0);

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white">
      {/* Header */}
      <header className="bg-[#16213E] border-b border-[#0F3460]">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">SeatForge</h1>
              <p className="text-sm text-gray-400 mt-1">Universal Venue Layout Builder</p>
            </div>
            <nav className="flex items-center gap-6">
              <Link href="/venues" className="text-gray-400 hover:text-white transition-colors">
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
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl p-8 mb-8 border border-blue-500/20">
          <h2 className="text-3xl font-bold mb-2">Welcome to SeatForge</h2>
          <p className="text-gray-300 mb-6 max-w-2xl">
            Design, configure, and publish richly-structured venue layouts for cinemas, buses, stadiums,
            auditoriums, and more. Export to JSON for seamless integration with any booking system.
          </p>
          <div className="flex gap-4">
            <Link
              href="/venues/new"
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Plus size={20} />
              <span>Create New Venue</span>
            </Link>
            {recentVenues.length > 0 && (
              <Link
                href={`/venues/${recentVenues[0].venueId}/builder`}
                className="flex items-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                <Clock size={20} />
                <span>Continue Last Venue</span>
              </Link>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#16213E] rounded-xl p-6 border border-[#0F3460]">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-600/20 rounded-lg">
                <Building className="text-blue-400" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold">{venues.length}</p>
                <p className="text-sm text-gray-400">Total Venues</p>
              </div>
            </div>
          </div>
          <div className="bg-[#16213E] rounded-xl p-6 border border-[#0F3460]">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-600/20 rounded-lg">
                <Layers className="text-green-400" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalSeats.toLocaleString()}</p>
                <p className="text-sm text-gray-400">Total Seats</p>
              </div>
            </div>
          </div>
          <div className="bg-[#16213E] rounded-xl p-6 border border-[#0F3460]">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-600/20 rounded-lg">
                <BookTemplate className="text-purple-400" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold">{templates.length}</p>
                <p className="text-sm text-gray-400">Templates</p>
              </div>
            </div>
          </div>
          <div className="bg-[#16213E] rounded-xl p-6 border border-[#0F3460]">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-600/20 rounded-lg">
                <Grid3X3 className="text-orange-400" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold">5</p>
                <p className="text-sm text-gray-400">Business Types</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Venues */}
          <div className="lg:col-span-2 bg-[#16213E] rounded-xl border border-[#0F3460]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#0F3460]">
              <h3 className="text-lg font-semibold">Recent Venues</h3>
              <Link href="/venues" className="text-sm text-blue-400 hover:text-blue-300">
                View All →
              </Link>
            </div>
            {recentVenues.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-gray-400 mb-4">No venues created yet</p>
                <Link
                  href="/venues/new"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  <Plus size={16} />
                  <span>Create Your First Venue</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#0F3460]">
                {recentVenues.map((venue) => (
                  <Link
                    key={venue.venueId}
                    href={`/venues/${venue.venueId}/builder`}
                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-700/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-gray-700 rounded-lg">
                        {venue.businessType === 'cinema' && <Building size={20} className="text-purple-400" />}
                        {venue.businessType === 'bus' && <Bus size={20} className="text-blue-400" />}
                        {venue.businessType === 'stadium' && <Theater size={20} className="text-green-400" />}
                        {venue.businessType === 'auditorium' && <Theater size={20} className="text-orange-400" />}
                        {venue.businessType === 'custom' && <Grid3X3 size={20} className="text-gray-400" />}
                      </div>
                      <div>
                        <p className="font-medium">{venue.name}</p>
                        <p className="text-sm text-gray-400">
                          {getBusinessTypeDisplay(venue.businessType)} • {venue.seatCount} seats
                        </p>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(venue.lastModified).toLocaleDateString()}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
              <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Link
                  href="/venues/new"
                  className="flex items-center gap-3 p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <Plus size={20} className="text-blue-400" />
                  <span>Create New Venue</span>
                </Link>
                <Link
                  href="/templates"
                  className="flex items-center gap-3 p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <BookTemplate size={20} className="text-purple-400" />
                  <span>Browse Templates</span>
                </Link>
                <Link
                  href="/seat-types"
                  className="flex items-center gap-3 p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <Layers size={20} className="text-green-400" />
                  <span>Manage Seat Types</span>
                </Link>
                <Link
                  href="/settings"
                  className="flex items-center gap-3 p-3 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <Settings size={20} className="text-gray-400" />
                  <span>Settings</span>
                </Link>
              </div>
            </div>

            {/* Business Types */}
            <div className="bg-[#16213E] rounded-xl border border-[#0F3460] p-6">
              <h3 className="text-lg font-semibold mb-4">Supported Business Types</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-2">
                  <Building size={18} className="text-purple-400" />
                  <span className="text-sm">Cinema / Multiplex</span>
                </div>
                <div className="flex items-center gap-3 p-2">
                  <Bus size={18} className="text-blue-400" />
                  <span className="text-sm">Bus / Coach</span>
                </div>
                <div className="flex items-center gap-3 p-2">
                  <Theater size={18} className="text-green-400" />
                  <span className="text-sm">Stadium / Arena</span>
                </div>
                <div className="flex items-center gap-3 p-2">
                  <Theater size={18} className="text-orange-400" />
                  <span className="text-sm">Auditorium / Concert Hall</span>
                </div>
                <div className="flex items-center gap-3 p-2">
                  <Grid3X3 size={18} className="text-gray-400" />
                  <span className="text-sm">Custom Venues</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 py-8 border-t border-[#0F3460]">
        <div className="max-w-7xl mx-auto px-6 text-center text-gray-500 text-sm">
          <p>SeatForge v1.0 — Universal Venue Layout Builder</p>
          <p className="mt-1">Next.js • Zustand • Konva • Tailwind • TypeScript</p>
        </div>
      </footer>
    </div>
  );
}
