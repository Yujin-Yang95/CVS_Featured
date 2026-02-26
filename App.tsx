import React, { useState, useCallback, useEffect } from 'react';
import { Calendar } from './components/Calendar';
import { ExcludedGameCodesPanel } from './components/ExcludedGameCodesPanel';
import { parseAsanaCsv } from './services/dataProcessor';
import { CalendarEvent } from './types';

function App() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  
  // Initialize from localStorage if available
  const [excludedGameCodes, setExcludedGameCodes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('excludedGameCodes');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Failed to load excluded game codes from storage', error);
      return [];
    }
  });

  // Save to localStorage whenever excludedGameCodes changes
  useEffect(() => {
    localStorage.setItem('excludedGameCodes', JSON.stringify(excludedGameCodes));
  }, [excludedGameCodes]);

  // Asana Import
  const handleAsanaImport = useCallback((content: string) => {
    const newEvents = parseAsanaCsv(content);
    // Replace existing events with new ones (refresh session)
    setEvents(newEvents);
  }, []);

  const handleAddExcluded = useCallback((code: string) => {
    setExcludedGameCodes(prev => {
      if (prev.includes(code)) return prev;
      return [...prev, code];
    });
  }, []);

  const handleRemoveExcluded = useCallback((code: string) => {
    setExcludedGameCodes(prev => prev.filter(c => c !== code));
  }, []);

  const handleSetExcludedCodes = useCallback((codes: string[]) => {
    setExcludedGameCodes(codes);
  }, []);

  return (
    <div className="flex w-full h-screen overflow-hidden">
      {/* Calendar Area */}
      <div className="flex-1 h-full overflow-hidden">
        <Calendar 
          events={events} 
          onImportAsana={handleAsanaImport}
          excludedGameCodes={excludedGameCodes}
        />
      </div>

      {/* Right Sidebar for Exclusion List */}
      <ExcludedGameCodesPanel 
        excludedCodes={excludedGameCodes}
        onAdd={handleAddExcluded}
        onRemove={handleRemoveExcluded}
        onSetAll={handleSetExcludedCodes}
      />
    </div>
  );
}

export default App;