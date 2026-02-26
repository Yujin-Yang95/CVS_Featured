import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';

interface ExcludedGameCodesPanelProps {
  excludedCodes: string[];
  onAdd: (code: string) => void;
  onRemove: (code: string) => void;
  onSetAll: (codes: string[]) => void;
}

const CVS_CODES = [
  'PTC', 'MYG', 'DSR', 'ROR', 'IMT', 'BGL', 'OLG', 'CAH', 'WIW', 'MDG', 'VGS', 'PXE', 
  'FZB', 'MBG', 'KGB', 'TXP', 'BCB', 'PRL', 'TQD', 'HWW', 'UCF', 'WTD', 'WPD', 'CBB', 
  'DJS', 'CBR', 'SYC', 'WHN', 'TLB', 'TRR', 'SFE', 'BTR', 'TGP', 'GDB', 'WHR', 'CBP'
];

const CBN_CODES = [
  'PTC', 'MYG', 'DSR', 'ROR', 'IMT', 'BGL', 'OLG', 'CAH', 'WIW', 'MDG', 'VGS', 'PXE', 
  'FZB', 'MBG', 'KGB', 'TXP', 'BCB', 'PRL', 'TQD', 'HWW', 'UCF', 'WTD', 'WPD', 'BIF', 
  'FTT', 'WHB', 'GDD', 'PSK', 'RTR', 'CLE', 'TRL', 'DLB', 'WHS', 'SYK', 'WDL', 'TFB'
];

const JPM_CODES = [
  'CBB', 'DJS', 'CBR', 'SYC', 'WHN', 'TLB', 'TRR', 'SFE', 'BTR', 'TGP', 'GDB', 'WHR', 'CBP'
];

export const ExcludedGameCodesPanel: React.FC<ExcludedGameCodesPanelProps> = ({ excludedCodes, onAdd, onRemove, onSetAll }) => {
  const [inputValue, setInputValue] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<'CVS' | 'CBN' | 'JPM' | null>(null);

  const handleAdd = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (inputValue.trim()) {
      onAdd(inputValue.trim().toUpperCase());
      setInputValue('');
      setSelectedPreset(null); // Clear preset selection when manual editing occurs
    }
  };

  const handlePresetChange = (preset: 'CVS' | 'CBN' | 'JPM') => {
    setSelectedPreset(preset);
    if (preset === 'CVS') onSetAll(CVS_CODES);
    if (preset === 'CBN') onSetAll(CBN_CODES);
    if (preset === 'JPM') onSetAll(JPM_CODES);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 border-l border-gray-200 text-black w-80 shadow-inner">
      <div className="p-4 border-b border-gray-200 bg-white shadow-sm">
        <h3 className="font-bold text-lg mb-1">Excluded Game Codes</h3>
        <p className="text-xs text-gray-500 mb-3">These codes will not appear in the daily popup.</p>
        
        {/* Preset Radio Buttons */}
        <div className="flex gap-4 text-sm font-medium">
            <label className="flex items-center gap-1 cursor-pointer">
                <input 
                    type="radio" 
                    name="preset" 
                    checked={selectedPreset === 'CVS'} 
                    onChange={() => handlePresetChange('CVS')}
                    className="cursor-pointer"
                />
                CVS
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
                <input 
                    type="radio" 
                    name="preset" 
                    checked={selectedPreset === 'CBN'} 
                    onChange={() => handlePresetChange('CBN')}
                    className="cursor-pointer"
                />
                CBN
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
                <input 
                    type="radio" 
                    name="preset" 
                    checked={selectedPreset === 'JPM'} 
                    onChange={() => handlePresetChange('JPM')}
                    className="cursor-pointer"
                />
                JPM
            </label>
        </div>
      </div>

      <div className="p-4 bg-gray-50 flex-1 flex flex-col min-h-0">
        <form onSubmit={handleAdd} className="flex gap-2 mb-4 shrink-0">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Enter Game Code (e.g. THS)"
            className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-400 placeholder-gray-400"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="bg-gray-200 hover:bg-gray-300 text-black p-2 rounded border border-gray-300 disabled:opacity-50 transition-colors"
          >
            <Plus size={16} />
          </button>
        </form>

        <div className="space-y-2 overflow-y-auto pr-1 flex-1">
          {excludedCodes.length === 0 ? (
            <div className="text-center text-gray-400 text-xs italic py-4">
              No codes excluded.
            </div>
          ) : (
            excludedCodes.map(code => (
              <div key={code} className="flex items-center justify-between bg-white px-3 py-2 rounded border border-gray-200 shadow-sm text-sm shrink-0">
                <span className="font-mono font-medium">{code}</span>
                <button
                  onClick={() => {
                      onRemove(code);
                      setSelectedPreset(null);
                  }}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};