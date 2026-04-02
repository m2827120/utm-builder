import { useState, useRef } from 'react';
import { Search, FileText, Link, Plus, Copy, Upload, Trash2, ExternalLink } from 'lucide-react';

export default function HistoryView({ history, onDeleteItem, onLoadItem, onShortenItem, onCopy, onExportCsv }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = searchTerm
    ? history.filter(
        (h) =>
          h.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
          h.client.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : history;

  // Group by date
  const grouped = {};
  filtered.forEach((item) => {
    let datePart = 'Неизвестная дата';
    let timePart = '';
    if (item.date && item.date.includes(',')) {
      const parts = item.date.split(',');
      datePart = parts[0].trim();
      timePart = parts[1]?.trim() || '';
    } else {
      datePart = item.date;
    }
    if (!grouped[datePart]) grouped[datePart] = [];
    grouped[datePart].push({ ...item, timePart });
  });

  return (
    <div id="historyTableView" className="view" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="panel full-panel" style={{ display: 'flex', flexDirection: 'column' }}>
        {/* Toolbar */}
        <div className="table-toolbar">
          <div className="input-wrapper search-wrapper">
            <Search size={16} className="input-icon" />
            <input
              type="text"
              id="historySearch"
              placeholder="Поиск по URL, кампании, клиенту..."
              style={{ width: 300, paddingLeft: 36 }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-outline btn-sm" id="exportCsvBtn" onClick={onExportCsv}>
            <FileText size={14} /> Экспорт CSV
          </button>
        </div>

        {/* Table */}
        <div className="table-container scroll-y" id="historyTableData" style={{ flexGrow: 1 }}>
          {filtered.length === 0 ? (
            <div id="emptyHistory" className="empty-state">
              <Link size={32} className="empty-icon" />
              <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                Нет сохранённых ссылок
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
                Создайте первую UTM-ссылку в конструкторе
              </p>
            </div>
          ) : (
            Object.keys(grouped).map((dateStr) => (
              <div key={dateStr} className="date-group">
                <div className="date-header">{dateStr}</div>
                <table className="history-table">
                  <thead>
                    <tr>
                      <th className="col-time">Время</th>
                      <th className="col-client">Проект</th>
                      <th className="col-link">Сгенерированная ссылка</th>
                      <th className="col-sharekz">Share.kz</th>
                      <th className="col-actions">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grouped[dateStr].map((item) => (
                      <HistoryRow
                        key={item.id}
                        item={item}
                        onDelete={() => onDeleteItem(item.id)}
                        onLoad={() => onLoadItem(item)}
                        onShorten={() => onShortenItem(item.id, item.url)}
                        onCopy={(url) => onCopy(url)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function HistoryRow({ item, onDelete, onLoad, onShorten, onCopy }) {
  // Build URL params preview for tooltip
  let previewStr = '';
  try {
    const u = item.url.startsWith('http') ? new URL(item.url) : new URL(`http://f/${item.url}`);
    const arr = [];
    u.searchParams.forEach((v, k) => arr.push(`${k}: ${v}`));
    previewStr = arr.join('\n') || 'Нет UTM параметров';
  } catch {
    previewStr = 'Невалидный URL';
  }

  return (
    <tr>
      <td className="col-time">{item.timePart || item.date}</td>
      <td className="col-client">
        <span className="history-client">{item.client}</span>
      </td>
      <td className="col-link">
        <div className="link-string" title={previewStr}>
          {item.url}
        </div>
      </td>
      <td className="col-sharekz">
        {item.statsUrl ? (
          <div className="share-links-box">
            <div className="share-item">
              <div className="share-label">Короткая</div>
              <div className="share-value">
                <a href={item.statsUrl.split('+')[0]} target="_blank" rel="noreferrer">
                  {item.statsUrl.split('+')[0]}
                </a>{' '}
                <Copy
                  size={12}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onCopy(item.statsUrl.split('+')[0])}
                />
              </div>
            </div>
            <div className="share-item">
              <div className="share-label">Статистика</div>
              <div className="share-value">
                <a href={item.statsUrl} target="_blank" rel="noreferrer">
                  {item.statsUrl}
                </a>{' '}
                <Copy size={12} style={{ cursor: 'pointer' }} onClick={() => onCopy(item.statsUrl)} />
              </div>
            </div>
            {item.statsPass && (
              <div className="share-item" style={{ background: 'transparent', borderColor: 'var(--border)' }}>
                <div className="share-label" style={{ color: 'var(--text-muted)' }}>
                  Пароль: {item.statsPass}
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            className="btn btn-outline btn-sm"
            onClick={onShorten}
            style={{ padding: '4px 10px', fontSize: 10, width: '100%', borderColor: 'var(--border)' }}
          >
            <ExternalLink size={12} /> ↗ Сократить
          </button>
        )}
      </td>
      <td className="col-actions">
        <div className="action-stack">
          <button className="btn btn-secondary btn-sm copy-sm" onClick={() => onCopy(item.url)}>
            <Copy size={12} /> Копировать
          </button>
          <button className="btn btn-secondary btn-sm load-sm" onClick={onLoad}>
            <Upload size={12} /> Загрузить
          </button>
          <button
            className="btn btn-outline btn-sm del-sm"
            style={{ color: 'var(--danger)', borderColor: 'transparent' }}
            onClick={onDelete}
          >
            <Trash2 size={12} />
          </button>
        </div>
      </td>
    </tr>
  );
}
