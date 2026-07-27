import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import DashboardView from './components/DashboardView';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentDoc, setCurrentDoc] = useState(null);

  // Load Settings from LocalStorage
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('optiscan_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
    return {
      theme: 'dark',
      fontSize: 'md',
      animations: true,
      accuracyMode: 'best'
    };
  });

  // Load History from LocalStorage (max 5 items)
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('optiscan_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
    return [];
  });

  // Sync settings changes to local storage & dark class
  useEffect(() => {
    localStorage.setItem('optiscan_settings', JSON.stringify(settings));
    
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  // Sync theme changes back to settings
  const setTheme = (theme) => {
    setSettings((prev) => ({ ...prev, theme }));
  };

  const addHistoryItem = (item) => {
    const newItem = {
      id: Date.now().toString(),
      ...item
    };
    
    setHistory((prev) => {
      // Remove any document with exact same filename to avoid duplicates
      const filtered = prev.filter(doc => doc.filename !== item.filename);
      // Prepend and slice to exactly the last 5 documents
      const updated = [newItem, ...filtered].slice(0, 5);
      localStorage.setItem('optiscan_history', JSON.stringify(updated));
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.setItem('optiscan_history', JSON.stringify([]));
    setCurrentDoc(null);
  };

  const handleReopenDoc = (doc) => {
    setCurrentDoc(doc);
    setActiveTab('dashboard');
  };

  // Reset search query when switching views
  useEffect(() => {
    setSearchQuery('');
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-grid-overlay flex transition-all duration-300">
      
      {/* 1. Sidebar Nav (Visible on Desktop) */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      {/* 2. Main Content Wrapper */}
      <div className="flex-1 flex flex-col md:pl-64 min-h-screen transition-all duration-300">
        
        {/* Top Header Section */}
        <TopNav
          theme={settings.theme}
          setTheme={setTheme}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Content Area container */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              currentDoc={currentDoc}
              setCurrentDoc={setCurrentDoc}
              addHistoryItem={addHistoryItem}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              settings={settings}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              history={history}
              setHistory={setHistory}
              searchQuery={searchQuery}
              onReopen={handleReopenDoc}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              setSettings={setSettings}
              clearHistory={clearHistory}
            />
          )}
        </main>
      </div>
    </div>
  );
}
