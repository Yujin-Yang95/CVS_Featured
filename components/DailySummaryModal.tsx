import React, { useMemo } from 'react';
import { CalendarEvent } from '../types';
import { X } from 'lucide-react';

interface DailySummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  date: string | null;
  events: CalendarEvent[];
  excludedGameCodes: string[];
}

// Order mapping for sorting
const TAG_ORDER: Record<string, number> = {
  'Spin deal': 1,
  'Super Bonus': 2,
  'Instant Bonus': 3,
  'Buy A Bonus': 4
};

// Helper to normalize "Instant Bonus Open" -> "Instant Bonus" for logic purposes
const normalizeTagForPopup = (tag: string | null): string | null => {
    if (!tag) return null;
    if (tag.endsWith(' Open')) {
        return tag.replace(' Open', '');
    }
    return tag;
};

export const DailySummaryModal: React.FC<DailySummaryModalProps> = ({ isOpen, onClose, date, events, excludedGameCodes }) => {
  if (!isOpen || !date) return null;

  // Filter events for the specific date and apply logic
  const displayEvents = useMemo(() => {
    const dayEvents = events.filter(e => e.date === date);

    // 1. Identify "High Tier" Game Codes (Super Bonus, Instant Bonus, Buy A Bonus) on this day
    const highTierGameCodes = new Set<string>();
    dayEvents.forEach(e => {
        const normalizedTag = normalizeTagForPopup(e.tag);
        if (e.gameCode && (normalizedTag === 'Super Bonus' || normalizedTag === 'Instant Bonus' || normalizedTag === 'Buy A Bonus')) {
            highTierGameCodes.add(e.gameCode);
        }
    });

    // 2. Filter list
    const filtered = dayEvents.filter(e => {
        // Exclude globally excluded game codes
        if (e.gameCode && excludedGameCodes.includes(e.gameCode)) return false;

        const normalizedTag = normalizeTagForPopup(e.tag);

        // Exclude Scratcher Deal
        if (normalizedTag === 'Scratcher deal') return false;

        // Exclude Spin Deal if same GameCode exists in High Tier
        if (normalizedTag === 'Spin deal' && e.gameCode && highTierGameCodes.has(e.gameCode)) {
            return false;
        }

        // Only include known tags involved in the popup
        if (!normalizedTag || !TAG_ORDER[normalizedTag]) return false;

        return true;
    });

    // 3. Deduplicate based on GameCode + NormalizedTag
    const uniqueEvents: CalendarEvent[] = [];
    const seenKeys = new Set<string>();

    filtered.forEach(e => {
        const normalizedTag = normalizeTagForPopup(e.tag);
        // Create unique key based on GameCode and Normalized Tag
        const key = `${e.gameCode}|${normalizedTag}`;
        
        if (!seenKeys.has(key)) {
            seenKeys.add(key);
            uniqueEvents.push(e);
        }
    });

    // 4. Sort
    return uniqueEvents.sort((a, b) => {
        const tagA = normalizeTagForPopup(a.tag);
        const tagB = normalizeTagForPopup(b.tag);
        
        // Sort by defined order
        const orderA = TAG_ORDER[tagA!] || 99;
        const orderB = TAG_ORDER[tagB!] || 99;
        return orderA - orderB;
    });

  }, [events, date, excludedGameCodes]);

  const getCardColor = (tag: string | null) => {
    const normalized = normalizeTagForPopup(tag);
    switch(normalized) {
        case 'Spin deal': return 'bg-sky-100 border-sky-300 text-sky-900';
        case 'Super Bonus': return 'bg-pink-100 border-pink-300 text-pink-900';
        case 'Instant Bonus': return 'bg-green-100 border-green-300 text-green-900';
        case 'Buy A Bonus': return 'bg-orange-100 border-orange-300 text-orange-900';
        default: return 'bg-gray-100 border-gray-300';
    }
  };

  const getDisplayTagName = (tag: string | null) => {
      const normalized = normalizeTagForPopup(tag);
      switch(normalized) {
          case 'Spin deal': return 'SPIN_DEAL';
          case 'Super Bonus': return 'SUPER_BONUS';
          case 'Instant Bonus': return 'INSTANT_BONUS';
          case 'Buy A Bonus': return 'BUY_A_BONUS';
          return normalized;
      }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
            <div>
                <h3 className="text-lg font-bold text-gray-800">
                    {new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </h3>
            </div>
            <button 
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
                <X className="w-6 h-6 text-gray-500" />
            </button>
        </div>

        <div className="p-6">
             {displayEvents.length === 0 ? (
                 <div className="text-center text-gray-500 py-10">
                     No eligible events for this date (or all filtered).
                 </div>
             ) : (
                <div className="grid grid-rows-2 grid-flow-col gap-4 overflow-x-auto pb-4">
                    {displayEvents.map(event => (
                        <div 
                            key={event.id}
                            className={`w-36 h-36 flex flex-col items-center justify-center border-2 rounded-lg p-2 shadow-sm flex-shrink-0 ${getCardColor(event.tag)}`}
                        >
                            <div className="text-xl font-black mb-1">
                                {event.gameCode}
                            </div>
                            <div className="text-[10px] font-bold tracking-wide uppercase mb-2 text-center leading-tight">
                                {getDisplayTagName(event.tag)}
                            </div>
                            <div className="mt-auto text-[10px] font-semibold opacity-60">
                                SMALL
                            </div>
                        </div>
                    ))}
                </div>
             )}
        </div>
      </div>
    </div>
  );
};