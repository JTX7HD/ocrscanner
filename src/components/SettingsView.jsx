import React from 'react';
import { Sun, Moon, Type, Sparkles, Trash2, ShieldCheck, HelpCircle, Cpu, Target } from 'lucide-react';

export default function SettingsView({ 
  settings, 
  setSettings, 
  clearHistory 
}) {

  const handleThemeChange = (theme) => {
    setSettings(prev => ({ ...prev, theme }));
  };

  const handleFontChange = (fontSize) => {
    setSettings(prev => ({ ...prev, fontSize }));
  };

  const handleAnimationsToggle = (animations) => {
    setSettings(prev => ({ ...prev, animations }));
  };

  const handleAccuracyChange = (accuracyMode) => {
    setSettings(prev => ({ ...prev, accuracyMode }));
  };

  const handlePageSegChange = (pagesegMode) => {
    setSettings(prev => ({ ...prev, pagesegMode }));
  };

  const fontOptions = [
    { id: 'sm', label: 'Fine', sizeText: '11px' },
    { id: 'md', label: 'Medium', sizeText: '13px' },
    { id: 'lg', label: 'Bold', sizeText: '15px' },
  ];

  const accuracyOptions = [
    { id: 'fast', label: 'Fast Scan', desc: '4MB Standard OCR language packs. Runs quickly.' },
    { id: 'best', label: 'Ultra Focus', desc: '15MB LSTM high-accuracy models. Best characters extraction.' },
  ];

  const pagesegOptions = [
    { id: '3', label: 'Automatic Layout Analysis (Default)', desc: 'Automatic block detection (Best for standard pages)' },
    { id: '4', label: 'Single Column (Books & Newspapers)', desc: 'Reads single column (Best for books/newspapers)' },
    { id: '6', label: 'Single Uniform text block', desc: 'Treats image as single uniform block of text' },
    { id: '7', label: 'Single Horizontal Line', desc: 'Best for single horizontal lines/receipt values' },
    { id: '11', label: 'Sparse Text (Receipts & Labels)', desc: 'Scattered words in no particular order (Best for receipts)' },
  ];

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in text-left">
      
      {/* Header */}
      <div className="border-b border-[#222834] pb-4">
        <h2 className="font-display font-extrabold text-sm tracking-widest text-[#E2E8F0] uppercase">Instrument Calibration</h2>
        <p className="text-[10px] text-[#707E94] uppercase tracking-wide mt-1">Configure optical scan variables and system settings.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Main Settings (Span 8) */}
        <div className="md:col-span-8 flex flex-col gap-6">
          
          {/* Theme Option */}
          <div className="glass-panel p-6 border-[#222834] bg-[#13161C] flex flex-col gap-4">
            <h3 className="font-display font-bold text-xs tracking-wider uppercase text-laser">Display Optics</h3>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#E2E8F0] uppercase tracking-wider">Calibration Backdrop Mode</p>
                <p className="text-[10px] text-[#707E94] mt-0.5 uppercase tracking-wide">Toggle between darkroom console and high-contrast light platen.</p>
              </div>
              <div className="flex gap-2 bg-[#0C0E12] border border-[#222834] p-1 rounded-lg w-full sm:w-auto">
                <button
                  onClick={() => handleThemeChange('light')}
                  className={`flex-1 sm:flex-initial px-4 py-2.5 rounded text-[9px] font-extrabold uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    settings.theme === 'light'
                      ? 'bg-laser text-[#0C0E12] shadow-sm'
                      : 'text-[#707E94] hover:text-[#E2E8F0]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light Platen</span>
                </button>
                <button
                  onClick={() => handleThemeChange('dark')}
                  className={`flex-1 sm:flex-initial px-4 py-2.5 rounded text-[9px] font-extrabold uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    settings.theme === 'dark'
                      ? 'bg-laser text-[#0C0E12] shadow-sm'
                      : 'text-[#707E94] hover:text-[#E2E8F0]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark Console</span>
                </button>
              </div>
            </div>
          </div>

          {/* Typography Option */}
          <div className="glass-panel p-6 border-[#222834] bg-[#13161C] flex flex-col gap-4">
            <h3 className="font-display font-bold text-xs tracking-wider uppercase text-laser">Output Typography</h3>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#E2E8F0] uppercase tracking-wider">Monospace Character Scale</p>
                <p className="text-[10px] text-[#707E94] mt-0.5 uppercase tracking-wide">Adjust monospaced output font scale for verification.</p>
              </div>
              <div className="flex gap-1.5 bg-[#0C0E12] border border-[#222834] p-1 rounded-lg w-full sm:w-auto">
                {fontOptions.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => handleFontChange(opt.id)}
                    className={`flex-1 sm:flex-initial px-3.5 py-2 rounded text-[9px] font-extrabold uppercase tracking-widest transition-all cursor-pointer ${
                      settings.fontSize === opt.id
                        ? 'bg-laser text-[#0C0E12] shadow-sm'
                        : 'text-[#707E94] hover:text-[#E2E8F0]'
                    }`}
                  >
                    {opt.label} ({opt.sizeText})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* OCR Engine configurations */}
          <div className="glass-panel p-6 border-[#222834] bg-[#13161C] flex flex-col gap-4">
            <h3 className="font-display font-bold text-xs tracking-wider uppercase text-laser">OCR Calibration</h3>
            
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border-b border-[#222834]/50 pb-4">
              <div>
                <p className="text-xs font-semibold text-[#E2E8F0] uppercase tracking-wider">Aperture Logic Weights</p>
                <p className="text-[10px] text-[#707E94] mt-0.5 uppercase tracking-wide">Ultra focus downloads best LSTM networks for maximum character extraction.</p>
              </div>
              <div className="flex gap-1.5 bg-[#0C0E12] border border-[#222834] p-1 rounded-lg w-full sm:w-auto">
                {accuracyOptions.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => handleAccuracyChange(opt.id)}
                    className={`flex-1 sm:flex-initial px-3.5 py-2.5 rounded text-[9px] font-extrabold uppercase tracking-widest transition-all cursor-pointer ${
                      (settings.accuracyMode || 'best') === opt.id
                        ? 'bg-laser text-[#0C0E12] shadow-sm'
                        : 'text-[#707E94] hover:text-[#E2E8F0]'
                    }`}
                    title={opt.desc}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#E2E8F0] uppercase tracking-wider">Layout Matrix Segments (PSM)</p>
                <p className="text-[10px] text-[#707E94] mt-0.5 uppercase tracking-wide">Configure layout scanning paths based on alignment grids.</p>
              </div>
              <select
                value={settings.pagesegMode || '3'}
                onChange={(e) => handlePageSegChange(e.target.value)}
                className="w-full sm:w-64 px-3 py-2.5 rounded border border-[#222834] bg-[#0C0E12] text-[#E2E8F0] focus:outline-none focus:border-laser text-[10px] font-mono tracking-wider uppercase font-semibold"
              >
                {pagesegOptions.map(opt => (
                  <option key={opt.id} value={opt.id} className="bg-[#0C0E12] text-[#E2E8F0]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Performance & Animation */}
          <div className="glass-panel p-6 border-[#222834] bg-[#13161C] flex flex-col gap-4">
            <h3 className="font-display font-bold text-xs tracking-wider uppercase text-laser">Optics Performance</h3>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#E2E8F0] uppercase tracking-wider">Enable Laser sweep motions</p>
                <p className="text-[10px] text-[#707E94] mt-0.5 uppercase tracking-wide">Runs custom slide shears. Turn off to decrease GPU draw on older CPU platforms.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={settings.animations !== false}
                  onChange={(e) => handleAnimationsToggle(e.target.checked)}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-[#0C0E12] border border-[#222834] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-laser"></div>
              </label>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="glass-panel p-6 border-danger/25 bg-danger/5 flex flex-col gap-4 rounded-lg">
            <h3 className="font-display font-bold text-xs tracking-wider uppercase text-danger">Directory Reset</h3>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#E2E8F0] uppercase tracking-wider">Wipe Instrument Logs</p>
                <p className="text-[10px] text-[#707E94] mt-0.5 uppercase tracking-wide">Permanently deletes local index cache logs and platen thumbnails.</p>
              </div>
              <button
                onClick={clearHistory}
                className="w-full sm:w-auto px-4 py-2.5 rounded bg-danger hover:bg-danger/95 text-white text-[9px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-danger/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Wipe Database</span>
              </button>
            </div>
          </div>

        </div>

        {/* Right Info Panels (Span 4) */}
        <div className="md:col-span-4 flex flex-col gap-6">
          <div className="glass-panel p-5 border-[#222834] bg-[#13161C] flex flex-col gap-4 text-left">
            <div className="flex items-center gap-2 border-b border-[#222834]/50 pb-3">
              <Target className="w-4.5 h-4.5 text-laser animate-pulse" />
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#E2E8F0]">Focal Reticle calibration</h4>
            </div>
            <p className="text-[10px] text-[#707E94] uppercase tracking-wide leading-relaxed">
              Opti-Reticle operates completely client-side in sandboxed IndexedDB clusters. No image buffers are leaked to network ports.
            </p>
          </div>

          <div className="glass-panel p-5 border-[#222834] bg-[#13161C] flex flex-col gap-4 text-left">
            <div className="flex items-center gap-2 border-b border-[#222834]/50 pb-3">
              <Cpu className="w-4.5 h-4.5 text-[#FF6B00]" />
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#E2E8F0]">Local Neural Weights</h4>
            </div>
            <p className="text-[10px] text-[#707E94] uppercase tracking-wide leading-relaxed">
              Once calibrated, models are stored in local system cache. You can run full character captures with zero Wi-Fi or cellular networks.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
