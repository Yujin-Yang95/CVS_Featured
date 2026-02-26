import React from 'react';
import { ProcessedCampaign } from '../types';
import { X } from 'lucide-react';

interface ListModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ProcessedCampaign[];
}

export const ListModal: React.FC<ListModalProps> = ({ isOpen, onClose, data }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-[85vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Campaign Data List</h2>
            <p className="text-sm text-gray-500">Comparison of Prod Data vs Preview Data</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>
        
        <div className="flex-1 overflow-auto p-4">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-gray-100 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="p-3 border-b font-bold text-gray-600">Game Code</th>
                <th className="p-3 border-b font-bold text-gray-600">Tag</th>
                <th className="p-3 border-b font-bold text-gray-600 border-r border-gray-300">Prod Name</th>
                <th className="p-3 border-b font-bold text-gray-600 border-r border-gray-300">Prod Start</th>
                <th className="p-3 border-b font-bold text-gray-600">Preview Title</th>
                <th className="p-3 border-b font-bold text-gray-600">Preview Start</th>
                <th className="p-3 border-b font-bold text-gray-600">Template</th>
                <th className="p-3 border-b font-bold text-gray-600 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-500 text-base">
                    No data processed. Please load CSV strings and click "List".
                  </td>
                </tr>
              ) : (
                data.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50 border-b border-gray-100">
                    <td className="p-2 font-mono font-medium text-blue-600">{row.gameCode}</td>
                    <td className="p-2">{row.tag}</td>
                    <td className="p-2 max-w-[200px] truncate border-r border-gray-200" title={row.prodName}>
                        {row.prodName}
                    </td>
                    <td className="p-2 whitespace-nowrap font-mono border-r border-gray-200">
                        {row.prodStart}
                    </td>
                    <td className="p-2 max-w-[200px] truncate" title={row.previewTitle || ''}>
                        {row.previewTitle || <span className="text-gray-300">-</span>}
                    </td>
                    <td className="p-2 whitespace-nowrap font-mono">
                        {row.previewStart || <span className="text-gray-300">-</span>}
                    </td>
                    <td className="p-2 max-w-[150px] truncate font-mono text-gray-600" title={row.previewTemplate || ''}>
                        {row.previewTemplate || <span className="text-gray-300">-</span>}
                    </td>
                    <td className="p-2 text-center">
                        {row.status === 'MATCH' && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-700">
                                MATCH
                            </span>
                        )}
                        {row.status === 'MISMATCH_DATE' && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-orange-100 text-orange-700">
                                DATE MISMATCH
                            </span>
                        )}
                        {row.status === 'MISSING_PREVIEW' && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-700">
                                MISSING PREVIEW
                            </span>
                        )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-4 items-center">
            <div className="text-xs font-medium text-gray-500">
                Total: {data.length} | Matches: {data.filter(d => d.status === 'MATCH').length}
            </div>
            <button 
                onClick={onClose}
                className="px-6 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded shadow-sm text-sm font-medium transition-colors"
            >
                Close
            </button>
        </div>
      </div>
    </div>
  );
};
