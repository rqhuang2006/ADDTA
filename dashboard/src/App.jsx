import { useState, useEffect } from 'react';
import NavBar from './components/NavBar';
import StatusPanel from './components/StatusPanel';
import TrustManager from './components/TrustManager';
import LogViewer from './components/LogViewer';
import ToastContainer from './components/feedback/Toast';
import { connectSSE } from './services/api';

function App() {
  const [activeTab, setActiveTab] = useState('status');
  const [newLog, setNewLog] = useState(null);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const cleanup = connectSSE((data) => {
      if (data.type === 'log') {
        setNewLog({ type: data.log_type, entry: data.entry });
      }
    });
    return cleanup;
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="min-h-screen bg-black text-white">
      <NavBar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Offline indicator */}
      {!isOnline && (
        <div className="bg-yellow-500/10 border-b border-yellow-500/20 py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-yellow-400 text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            当前离线。部分功能可能无法正常使用。
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto">
        <div className="fade-in">
          {activeTab === 'status' && <StatusPanel />}
          {activeTab === 'trust' && <TrustManager />}
          {activeTab === 'logs' && <LogViewer onNewLog={newLog} />}
        </div>
      </main>

      <ToastContainer />
    </div>
  );
}

export default App;
