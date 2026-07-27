import React from 'react';
import { LayoutDashboard, Scan, History, Settings, Target } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: 'dashboard', label: 'OCR Terminal', icon: LayoutDashboard },
    { id: 'ocr-reader', label: 'Scanner Bed', icon: Scan },
    { id: 'history', label: 'Scanned Archives', icon: History },
    { id: 'settings', label: 'Calibration', icon: Settings },
  ];

  const handleNav = (id) => {
    if (id === 'ocr-reader') {
      setActiveTab('dashboard');
    } else {
      setActiveTab(id);
    }
  };

  const getActiveState = (id) => {
    if (id === 'ocr-reader') {
      return activeTab === 'dashboard';
    }
    return activeTab === id;
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-20 w-64 border-r border-[#222834] bg-[#0E1015] hidden md:flex flex-col justify-between p-6 transition-all duration-300">
      <div className="flex flex-col gap-10">
        
        {/* Optical/Scanner Logo Section */}
        <div className="flex items-center gap-3.5 px-1">
          <div className="relative w-9 h-9 rounded-lg bg-[#181C25] border border-[#2D3648] flex items-center justify-center shadow-lg group overflow-hidden">
            {/* Focal guide corner markers */}
            <div className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-laser/70"></div>
            <div className="absolute top-1 right-1 w-1.5 h-1.5 border-t border-r border-laser/70"></div>
            <div className="absolute bottom-1 left-1 w-1.5 h-1.5 border-b border-l border-laser/70"></div>
            <div className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r border-laser/70"></div>
            
            <Target className="w-5 h-5 text-laser transition-transform duration-500 group-hover:rotate-90" />
          </div>
          <div className="text-left">
            <h1 className="font-display font-extrabold text-sm tracking-widest text-[#E2E8F0] uppercase m-0 p-0">
              OPTI-RETICLE
            </h1>
            <p className="text-[10px] text-laser font-bold uppercase tracking-wider mt-0.5">Focus: Calibrated</p>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="flex flex-col gap-2">
          <p className="text-[9px] font-bold text-[#707E94] uppercase tracking-widest px-3 mb-2 opacity-50">Device Controls</p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = getActiveState(item.id);
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-laser/10 to-transparent border-l-2 border-laser text-laser shadow-[0_0_15px_rgba(0,255,209,0.03)]'
                    : 'text-[#707E94] hover:text-[#E2E8F0] hover:bg-[#181C25]/50 border-l-2 border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-105 text-laser' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="border-t border-[#222834] pt-4 px-1">
        <div className="rounded-lg p-3 bg-[#13161C] border border-[#222834] flex flex-col gap-1 text-left">
          <p className="text-[10px] font-bold text-[#E2E8F0] uppercase tracking-wider">Device Mode</p>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-2 h-2 rounded-full bg-laser animate-pulse"></div>
            <p className="text-[10px] font-mono text-laser font-semibold tracking-wide uppercase">Local Processing</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
