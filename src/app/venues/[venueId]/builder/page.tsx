'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useStore } from '@/store';
import { Toolbar, ObjectTree, PropertiesPanel, FloorTabs, StatusBar, ToastContainer, ContextMenu, GeneratorPanel } from '@/components/ui';

// Dynamically import Canvas to avoid SSR issues with Konva
const Canvas = dynamic(
  () => import('@/components/canvas/Canvas').then((mod) => mod.Canvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full bg-[#1A1A2E]">
        <div className="text-gray-400">Loading canvas...</div>
      </div>
    )
  }
);

export default function BuilderPage() {
  const params = useParams();
  const router = useRouter();
  const venueId = params.venueId as string;
  const [generatorOpen, setGeneratorOpen] = useState(false);

  const {
    currentVenue,
    loadVenue,
    setActiveTool,
    selectNodes,
    deselectAll,
    deleteSeats,
    selectedNodeIds,
    undo,
    redo,
    canUndo,
    canRedo,
    zoom,
    setZoom,
    saveVenue,
    addToast,
    leftPanelOpen,
    rightPanelOpen,
    setLeftPanelOpen,
    setRightPanelOpen,
    activeFloorId,
    setActiveFloor,
  } = useStore();

  // Load venue on mount (only if not already loaded)
  useEffect(() => {
    if (venueId && (!currentVenue || currentVenue.meta.venueId !== venueId)) {
      loadVenue(venueId);
    }
  }, [venueId, loadVenue, currentVenue]);

  // Ensure activeFloorId is set when venue is loaded
  useEffect(() => {
    if (currentVenue && !activeFloorId && currentVenue.floors.length > 0) {
      setActiveFloor(currentVenue.floors[0].floorId);
    }
  }, [currentVenue, activeFloorId, setActiveFloor]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const isCtrl = e.ctrlKey || e.metaKey;

      // Tool shortcuts
      if (!isCtrl) {
        switch (e.key.toLowerCase()) {
          case 'v':
            setActiveTool('select');
            break;
          case 'l':
            setActiveTool('lasso');
            break;
          case 's':
            setActiveTool('seatStamp');
            break;
          case 'r':
            setActiveTool('rowGenerator');
            break;
          case 'a':
            setActiveTool('arcGenerator');
            break;
          case 'g':
            setGeneratorOpen(true);
            break;
          case 'f':
            setActiveTool('sectionFrame');
            break;
          case 't':
            setActiveTool('textLabel');
            break;
          case 'o':
            setActiveTool('shapeTool');
            break;
          case 'escape':
            deselectAll();
            break;
          case 'delete':
          case 'backspace':
            if (selectedNodeIds.length > 0) {
              deleteSeats(selectedNodeIds);
            }
            break;
        }
      }

      // Ctrl shortcuts
      if (isCtrl) {
        switch (e.key.toLowerCase()) {
          case 'z':
            e.preventDefault();
            if (e.shiftKey) {
              if (canRedo()) redo();
            } else {
              if (canUndo()) undo();
            }
            break;
          case 'y':
            e.preventDefault();
            if (canRedo()) redo();
            break;
          case 'a':
            e.preventDefault();
            if (currentVenue) {
              selectNodes(Object.keys(currentVenue.seats));
            }
            break;
          case 's':
            e.preventDefault();
            saveVenue();
            addToast({ message: 'Venue saved', type: 'success' });
            break;
          case '=':
          case '+':
            e.preventDefault();
            setZoom(zoom * 1.2);
            break;
          case '-':
            e.preventDefault();
            setZoom(zoom / 1.2);
            break;
          case '0':
            e.preventDefault();
            setZoom(1);
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentVenue,
    selectedNodeIds,
    zoom,
    setActiveTool,
    selectNodes,
    deselectAll,
    deleteSeats,
    undo,
    redo,
    canUndo,
    canRedo,
    setZoom,
    saveVenue,
    addToast,
  ]);

  // Auto-save on unload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (useStore.getState().isDirty) {
        saveVenue();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [saveVenue]);

  if (!currentVenue) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#1A1A2E]">
        <div className="text-center">
          <div className="text-gray-400 mb-4">Loading venue...</div>
          <button
            onClick={() => router.push('/venues')}
            className="text-blue-500 hover:text-blue-400"
          >
            Back to Venues
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#1A1A2E] overflow-hidden">
      {/* Top Toolbar */}
      <Toolbar />

      {/* Floor Tabs */}
      <FloorTabs />

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Object Tree */}
        <div
          className={`${
            leftPanelOpen ? 'w-64' : 'w-0'
          } bg-[#16213E] border-r border-[#0F3460] transition-all overflow-hidden flex flex-col`}
        >
          <div className="flex items-center justify-between px-3 py-2 border-b border-[#0F3460]">
            <span className="text-sm font-semibold text-white">Object Tree</span>
            <button
              className="text-gray-400 hover:text-white"
              onClick={() => setLeftPanelOpen(false)}
            >
              ×
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <ObjectTree />
          </div>
        </div>

        {/* Toggle Left Panel Button */}
        {!leftPanelOpen && (
          <button
            className="w-6 bg-[#16213E] border-r border-[#0F3460] text-gray-400 hover:text-white flex items-center justify-center"
            onClick={() => setLeftPanelOpen(true)}
          >
            ›
          </button>
        )}

        {/* Canvas Area */}
        <div className="flex-1 relative overflow-hidden">
          <Canvas />
        </div>

        {/* Toggle Right Panel Button */}
        {!rightPanelOpen && (
          <button
            className="w-6 bg-[#16213E] border-l border-[#0F3460] text-gray-400 hover:text-white flex items-center justify-center"
            onClick={() => setRightPanelOpen(true)}
          >
            ‹
          </button>
        )}

        {/* Right Panel - Properties Inspector */}
        <div
          className={`${
            rightPanelOpen ? 'w-72' : 'w-0'
          } bg-[#16213E] border-l border-[#0F3460] transition-all overflow-hidden flex flex-col`}
        >
          <div className="flex items-center justify-between px-3 py-2 border-b border-[#0F3460]">
            <span className="text-sm font-semibold text-white">Properties</span>
            <button
              className="text-gray-400 hover:text-white"
              onClick={() => setRightPanelOpen(false)}
            >
              ×
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <PropertiesPanel />
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <StatusBar />

      {/* Floating UI */}
      <ToastContainer />
      <ContextMenu />
      <GeneratorPanel open={generatorOpen} onOpenChange={setGeneratorOpen} />
    </div>
  );
}
