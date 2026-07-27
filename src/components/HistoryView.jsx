import React from 'react';
import { FileText, Trash2, Calendar, Award, AlertCircle, ArrowUpRight } from 'lucide-react';

export default function HistoryView({ 
  history, 
  setHistory, 
  searchQuery, 
  onReopen 
}) {
  
  const handleDelete = (id, e) => {
    e.stopPropagation();
    const updated = history.filter(item => item.id !== id);
    setHistory(updated);
    localStorage.setItem('optiscan_history', JSON.stringify(updated));
  };

  const handleClearAll = () => {
    setHistory([]);
    localStorage.setItem('optiscan_history', JSON.stringify([]));
  };

  const filteredHistory = history.filter(item => {
    const term = searchQuery.toLowerCase();
    return (
      item.filename.toLowerCase().includes(term) ||
      item.text.toLowerCase().includes(term)
    );
  });

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in text-left">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#222834] pb-4">
        <div>
          <h2 className="font-display font-extrabold text-sm tracking-widest text-[#E2E8F0] uppercase">Calibration Archive</h2>
          <p className="text-[10px] text-[#707E94] uppercase tracking-wide mt-1">Logs of the last 5 scanned document plates.</p>
        </div>
        {history.length > 0 && (
          <button
            onClick={handleClearAll}
            className="px-3 py-2 rounded border border-danger/25 bg-danger/5 hover:bg-danger/10 text-[9px] font-bold uppercase tracking-widest text-danger transition-all cursor-pointer"
          >
            Wipe Directory
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="border border-dashed border-[#222834] rounded-xl p-12 flex flex-col items-center justify-center text-center bg-black/10">
          <div className="w-12 h-12 rounded-lg bg-[#181C25] border border-[#222834] flex items-center justify-center text-[#707E94] mb-4">
            <FileText className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-xs uppercase tracking-widest text-[#E2E8F0]">Archive Directory Empty</h3>
          <p className="text-[10px] text-[#707E94] mt-2 max-w-sm leading-relaxed uppercase">
            Run standard or ultra scans on the Scanner Bed to log document histories locally.
          </p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="border border-dashed border-[#222834] rounded-xl p-12 flex flex-col items-center justify-center text-center bg-black/10">
          <div className="w-12 h-12 rounded bg-warning/5 border border-warning/20 flex items-center justify-center text-warning mb-4">
            <AlertCircle className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-xs uppercase tracking-widest text-[#E2E8F0]">No Index Matches</h3>
          <p className="text-[10px] text-[#707E94] mt-2 max-w-sm leading-relaxed uppercase">
            No logged scans matched the filter keyword "{searchQuery}".
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              onClick={() => onReopen(item)}
              className="border border-[#222834] bg-[#13161C] hover:border-laser p-5 flex flex-col justify-between gap-4 cursor-pointer group rounded-lg transition-all"
            >
              {/* Header Details */}
              <div className="flex gap-4 items-start">
                <div className="w-14 h-14 rounded border border-[#222834] bg-[#090A0F] overflow-hidden shrink-0 relative">
                  <img
                    src={item.thumbnail}
                    alt={item.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                
                <div className="flex-1 min-w-0 text-left">
                  <h4 className="font-display font-bold text-xs text-[#E2E8F0] truncate group-hover:text-laser transition-colors uppercase tracking-wider" title={item.filename}>
                    {item.filename}
                  </h4>
                  <div className="flex items-center gap-1.5 text-[#707E94] mt-1.5 font-mono text-[9px]">
                    <Calendar className="w-3 h-3 text-[#707E94]" />
                    <span>{item.date}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] font-mono text-[#707E94] mt-1">
                    <span>{(item.size / 1024).toFixed(1)} KB</span>
                    <span>•</span>
                    <span>{item.words} words</span>
                  </div>
                </div>
              </div>

              {/* Text Snippet and Score */}
              <div className="flex flex-col gap-3">
                <p className="text-left font-mono text-[10px] text-[#707E94] line-clamp-2 leading-relaxed bg-[#090A0F] p-2.5 rounded border border-[#222834]">
                  "{item.text.slice(0, 100)}..."
                </p>
                
                <div className="flex items-center justify-between border-t border-[#222834]/80 pt-3 mt-1">
                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-laser uppercase tracking-wider">
                    <Award className="w-3.5 h-3.5 text-success" />
                    <span>{item.confidence}% MATCH</span>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      onClick={(e) => handleDelete(item.id, e)}
                      className="p-1.5 rounded border border-[#222834] hover:border-danger hover:text-danger text-[#707E94] transition-colors cursor-pointer bg-[#090A0F]"
                      title="Purge scan log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onReopen(item)}
                      className="p-1.5 rounded bg-laser/10 border border-laser/20 text-laser hover:bg-laser/20 transition-all flex items-center justify-center cursor-pointer"
                      title="Load plate"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
