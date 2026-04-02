import { Link2, LayoutDashboard, Database, Download, Upload } from 'lucide-react';
import { useRef } from 'react';

export default function Header({ activeTab, setActiveTab, historyCount, onExportBackup, onImportBackup }) {
  const fileRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onImportBackup(ev.target.result);
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <header className="app-header">
      <div className="logo-area">
        <Link2 className="logo-icon" size={28} strokeWidth={2.5} />
        <h1>UTM Generator</h1>
      </div>

      <nav className="main-tabs">
        <button
          className={`tab-btn${activeTab === 'builder' ? ' active' : ''}`}
          onClick={() => setActiveTab('builder')}
        >
          <LayoutDashboard size={14} />
          Конструктор
        </button>
        <button
          className={`tab-btn${activeTab === 'history' ? ' active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <Database size={14} />
          История{' '}
          <span className="badge" id="historyCountBadge">
            {historyCount}
          </span>
        </button>
      </nav>

      <div className="header-actions">
        <div className="backup-actions">
          <button className="btn btn-outline btn-sm" onClick={onExportBackup} title="Скачать JSON-бэкап">
            <Download size={14} />
            <span className="btn-text">Бэкап</span>
          </button>
          <label className="btn btn-outline btn-sm" title="Восстановить из JSON" style={{ cursor: 'pointer' }}>
            <Upload size={14} />
            <span className="btn-text">Восстановить</span>
            <input
              ref={fileRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </div>
      </div>
    </header>
  );
}
