import React, { useMemo, useState } from 'react';
import { CalendarEvent } from '../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DailySummaryModal } from './DailySummaryModal';

interface CalendarProps {
  events: CalendarEvent[];
  onImportAsana: (content: string) => void;
  excludedGameCodes: string[];
}

export const Calendar: React.FC<CalendarProps> = ({ events, onImportAsana, excludedGameCodes }) => {
  const [currentDate, setCurrentDate] = useState(new Date()); // Default to today
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  // Helper to generate the week days
  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is sunday
    startOfWeek.setDate(diff); // Set to Monday of the week
    
    const sunStart = new Date(currentDate);
    sunStart.setDate(currentDate.getDate() - currentDate.getDay());

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunStart);
      d.setDate(sunStart.getDate() + i);
      days.push(d);
    }
    return days;
  }, [currentDate]);

  const handlePrevWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const handleAsanaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (typeof evt.target?.result === 'string') {
          onImportAsana(evt.target.result);
        }
      };
      reader.readAsText(file);
    }
    // Clear input so same file can be selected again
    if (e.target) {
        e.target.value = '';
    }
  };

  const formatDateKey = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <DailySummaryModal 
        isOpen={!!selectedDateKey} 
        onClose={() => setSelectedDateKey(null)} 
        date={selectedDateKey}
        events={events}
        excludedGameCodes={excludedGameCodes}
      />

      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Weekly Calendar</h2>
          <div className="flex gap-2">
             <input 
                type="file" 
                accept=".csv" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleAsanaUpload}
             />
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-blue-100 hover:bg-blue-200 text-black px-4 py-2 rounded-md font-medium text-sm border border-blue-200 shadow-sm"
             >
               Import Asana.csv
             </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <button onClick={handlePrevWeek} className="p-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft />
          </button>
          <span className="font-semibold text-lg">
            {weekDays[0].toLocaleDateString()} - {weekDays[6].toLocaleDateString()}
          </span>
          <button onClick={handleNextWeek} className="p-2 hover:bg-gray-100 rounded-full">
            <ChevronRight />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="grid grid-cols-7 gap-2 min-h-full">
          {weekDays.map((day) => {
            const dateKey = formatDateKey(day);
            const dayEvents = events.filter(e => e.date === dateKey);

            return (
              <div key={dateKey} className="flex flex-col min-h-[400px] border border-gray-100 rounded-lg bg-gray-50/50">
                <div 
                    className="text-center p-2 border-b border-gray-200 font-medium bg-gray-100 cursor-pointer hover:bg-gray-200 transition-colors"
                    onClick={() => setSelectedDateKey(dateKey)}
                >
                  <div className="text-xs text-gray-500">{day.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                  <div>{day.getDate()}</div>
                </div>
                <div className="flex-1 p-1 space-y-2 overflow-y-auto max-h-[calc(100vh-200px)]">
                  {dayEvents.map(event => {
                    let bgClass = 'bg-white border-gray-200'; // Default
                    
                    if (event.tag?.includes('Super Bonus')) {
                        bgClass = 'bg-pink-100 border-pink-200';
                    } else if (event.tag?.includes('Instant Bonus')) {
                        bgClass = 'bg-green-100 border-green-200';
                    } else if (event.tag?.includes('Spin deal')) {
                        bgClass = 'bg-sky-100 border-sky-200';
                    } else if (event.tag?.includes('Buy A Bonus')) {
                        bgClass = 'bg-orange-100 border-orange-200';
                    } else if (event.tag === 'Scratcher deal') {
                        bgClass = 'bg-white border-gray-200';
                    }

                    return (
                      <div 
                        key={event.id} 
                        className={`p-2 rounded text-xs border shadow-sm ${bgClass} break-words cursor-pointer hover:shadow-md transition-shadow`}
                        title={`Game Code: ${event.gameCode || 'N/A'}\nTag: ${event.tag || 'N/A'}`}
                      >
                         <div className="font-bold flex justify-between">
                            <span>[{event.gameCode}]</span>
                         </div>
                         <div className="text-gray-700">{event.tag || event.originalName}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};