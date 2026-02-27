'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store';
import { ArrowLeft, Plus, Trash2, Building, Bus, Theater, Grid3X3, Download, Loader2 } from 'lucide-react';
import { getBusinessTypeDisplay } from '@/lib/utils';
import { generateTemplateLayout, TEMPLATE_CONFIGS } from '@/lib/templates';
import { BusinessType } from '@/types';

export default function TemplatesPage() {
  const router = useRouter();
  const { templates, loadTemplates, applyTemplate, deleteTemplate, addToast, importLayout, saveVenue } = useStore();
  const [generatingType, setGeneratingType] = useState<string | null>(null);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const handleQuickStartTemplate = async (type: BusinessType) => {
    setGeneratingType(type);

    try {
      // Small delay to show loading state
      await new Promise(resolve => setTimeout(resolve, 50));

      const config = TEMPLATE_CONFIGS[type];
      const layout = generateTemplateLayout(type, config?.name || `New ${type} venue`);

      // Import the generated layout
      importLayout(layout);

      // Save to localStorage
      saveVenue();

      addToast({ message: `${config?.name || 'Venue'} created with pre-built layout`, type: 'success' });

      // Navigate to builder
      router.push(`/venues/${layout.meta.venueId}/builder`);
    } catch (error) {
      console.error('Failed to generate template:', error);
      addToast({ message: 'Failed to generate template', type: 'error' });
      setGeneratingType(null);
    }
  };

  const handleApply = (templateId: string, name: string) => {
    if (confirm(`Apply "${name}" template? This will create a new venue.`)) {
      applyTemplate(templateId);
      addToast({ message: `Template "${name}" applied`, type: 'success' });
      // Navigate to the new venue
      const { currentVenue } = useStore.getState();
      if (currentVenue) {
        router.push(`/venues/${currentVenue.meta.venueId}/builder`);
      }
    }
  };

  const handleDelete = (templateId: string, name: string) => {
    if (confirm(`Delete "${name}" template?`)) {
      deleteTemplate(templateId);
      addToast({ message: 'Template deleted', type: 'success' });
    }
  };

  const getBusinessTypeIcon = (type: string) => {
    switch (type) {
      case 'cinema':
        return <Building size={24} className="text-purple-400" />;
      case 'bus':
        return <Bus size={24} className="text-blue-400" />;
      case 'stadium':
        return <Theater size={24} className="text-green-400" />;
      case 'auditorium':
        return <Theater size={24} className="text-orange-400" />;
      default:
        return <Grid3X3 size={24} className="text-gray-400" />;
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
                <h1 className="text-xl font-bold">Templates</h1>
                <p className="text-sm text-gray-400">Pre-built venue layouts to get you started</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {templates.length === 0 ? (
          <div className="text-center py-20 bg-[#16213E] rounded-xl border border-[#0F3460]">
            <div className="text-4xl mb-4">📋</div>
            <h2 className="text-xl font-semibold mb-2">No Templates Yet</h2>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Templates will appear here once you save a venue layout as a template. Create a venue first, then save it as a template for reuse.
            </p>
            <Link
              href="/venues/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <Plus size={16} />
              <span>Create Venue</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <div
                key={template.templateId}
                className="bg-[#16213E] rounded-xl border border-[#0F3460] overflow-hidden hover:border-blue-500/50 transition-colors group"
              >
                {/* Preview */}
                <div className="h-32 bg-[#1A1A2E] flex items-center justify-center relative">
                  <div className="p-4 bg-gray-700/50 rounded-full">
                    {getBusinessTypeIcon(template.businessType)}
                  </div>
                  {template.isSystem && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 bg-blue-600 text-xs rounded">
                      System
                    </span>
                  )}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!template.isSystem && (
                      <button
                        onClick={() => handleDelete(template.templateId, template.name)}
                        className="p-2 bg-red-600/80 hover:bg-red-600 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-semibold mb-1">{template.name}</h3>
                  <p className="text-sm text-gray-400 mb-3">{template.description || 'No description'}</p>

                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                    <span>{getBusinessTypeDisplay(template.businessType)}</span>
                    <span>•</span>
                    <span>{Object.keys(template.layout.seats).length} seats</span>
                    <span>•</span>
                    <span>{template.layout.floors.length} floor(s)</span>
                  </div>

                  <button
                    onClick={() => handleApply(template.templateId, template.name)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    <Download size={16} />
                    <span>Use Template</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Built-in Templates Section */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-6">Quick Start Templates</h2>
          <p className="text-gray-400 mb-6">
            Start with a pre-configured layout for common venue types.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { type: 'cinema' as BusinessType, name: '100-Seat Cinema', seats: 100, desc: 'Classic theater layout with screen' },
              { type: 'bus' as BusinessType, name: '40-Seat Coach', seats: 40, desc: 'Standard bus layout with driver area' },
              { type: 'stadium' as BusinessType, name: 'Stadium Section', seats: 200, desc: 'Multi-section arena layout' },
              { type: 'auditorium' as BusinessType, name: 'Concert Hall', seats: 150, desc: 'Fan-shaped auditorium seating' },
            ].map((item) => (
              <div
                key={item.type}
                className="bg-[#16213E] rounded-xl border border-[#0F3460] p-4 hover:border-blue-500/50 transition-colors"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-gray-700 rounded-lg">
                    {getBusinessTypeIcon(item.type)}
                  </div>
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-xs text-gray-400">{item.seats} seats</p>
                  </div>
                </div>
                <p className="text-sm text-gray-400 mb-3">{item.desc}</p>
                <button
                  onClick={() => handleQuickStartTemplate(item.type)}
                  disabled={generatingType !== null}
                  className="w-full flex items-center justify-center gap-2 py-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-wait rounded-lg transition-colors"
                >
                  {generatingType === item.type ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Download size={14} />
                      <span>Use Template</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
