import React, { useState } from 'react';
import { Sun, Moon, Search, Menu, X, Target, LayoutDashboard, History, Settings, Scan } from 'lucide-react';

export default function TopNav({
  theme,
  setTheme,
  searchQuery,
  setSearchQuery,
  activeTab,
  setActiveTab
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const pageTitles = {
    dashboard: 'OCR Capture Terminal',
    history: 'Processed Scans Archive',
    settings: 'Instrument Calibration'
  };

  const menuItems = [
    { id: 'dashboard', label: 'OCR Terminal', icon: LayoutDashboard },
    { id: 'ocr-reader', label: 'Scanner Bed', icon: Scan },
    { id: 'history', label: 'Scanned Archives', icon: History },
    { id: 'settings', label: 'Calibration', icon: Settings },
  ];

  const handleMobileNav = (id) => {
    if (id === 'ocr-reader') {
      setActiveTab('dashboard');
    } else {
      setActiveTab(id);
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-10 w-full border-b border-[#222834] bg-[#0C0E12] px-6 py-4 flex items-center justify-between gap-4 transition-all duration-300">
      
      {/* Page Title & Mobile Trigger */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 md:hidden rounded-lg hover:bg-[#181C25] text-[#707E94] hover:text-[#E2E8F0] transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        
        {/* Mobile Logo */}
        <div className="flex md:hidden items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#181C25] border border-[#222834] flex items-center justify-center">
            <Target className="w-4 h-4 text-laser" />
          </div>
        </div>

        <h2 className="font-display font-extrabold text-sm tracking-widest text-[#E2E8F0] uppercase hidden sm:block m-0">
          {pageTitles[activeTab] || 'OCR Terminal'}
        </h2>
      </div>

      {/* Main Bar Center - Dark Search Bar */}
      <div className="flex-1 max-w-md mx-4 relative group">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707E94] transition-colors group-focus-within:text-laser" />
        <input
          type="text"
          placeholder={activeTab === 'dashboard' ? "Query matched words..." : "Filter catalog scans..."}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-lg text-xs font-mono border border-[#222834] bg-[#13161C] text-[#E2E8F0] placeholder-[#707E94] focus:outline-none focus:border-laser transition-all duration-300"
        />
      </div>

      {/* Controls & Calibration */}
      <div className="flex items-center gap-4">
        {/* Lens-styled Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle Optics Mode"
          className="p-2 rounded-lg border border-[#222834] bg-[#13161C] hover:border-laser hover:text-laser text-[#707E94] transition-all duration-300 cursor-pointer shadow-sm relative overflow-hidden"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-laser" />
          ) : (
            <Moon className="w-4 h-4 text-[#FF6B00]" />
          )}
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-[#222834]"></div>

        {/* Operator Profile */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:block text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#E2E8F0]">Operator 01</p>
            <p className="text-[9px] font-semibold text-laser uppercase tracking-wide">Optical Tech</p>
          </div>
          <div className="w-8 h-8 rounded-lg border border-laser/20 bg-laser/5 flex items-center justify-center text-laser text-[10px] font-bold font-mono">
            OP01
          </div>
        </div>
      </div>

      {/* Mobile Drawer Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-[65px] z-50 md:hidden bg-slate-950/70 backdrop-blur-sm transition-all duration-300">
          <div className="absolute left-0 top-0 w-72 h-full bg-[#0C0E12] border-r border-[#222834] p-6 shadow-2xl animate-fade-in">
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-3 border-b border-[#222834] pb-4">
                <div className="w-8 h-8 rounded bg-[#181C25] border border-[#222834] flex items-center justify-center">
                  <Target className="w-4 h-4 text-laser" />
                </div>
                <div className="text-left">
                  <h3 className="font-display font-bold text-[#E2E8F0] text-xs tracking-wider uppercase">OPTI-RETICLE</h3>
                  <p className="text-[9px] text-laser uppercase font-bold tracking-wide">Calibration Active</p>
                </div>
              </div>

              <nav className="flex flex-col gap-1.5">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === 'ocr-reader' ? activeTab === 'dashboard' : activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleMobileNav(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                        isActive
                          ? 'bg-laser/10 border-l-2 border-laser text-laser'
                          : 'text-[#707E94] hover:text-[#E2E8F0]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
