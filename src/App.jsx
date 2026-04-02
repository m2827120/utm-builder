import { useState, useEffect, useMemo, useCallback } from 'react';
import Header from './components/Header';
import ClientList from './components/ClientList';
import PresetGrid from './components/PresetGrid';
import UtmForm from './components/UtmForm';
import ResultCard from './components/ResultCard';
import HistoryView from './components/HistoryView';
import AddClientModal from './components/Modal/AddClientModal';
import AddPresetModal from './components/Modal/AddPresetModal';
import TokenHelper from './components/TokenHelper';
import Toast from './components/Toast';
import { DEFAULT_CLIENTS, DEFAULT_PRESETS } from './constants/data';
import { buildUrl, parseUrlToForm, exportToCsv } from './utils/utm';
import { shortenWithShareKz } from './utils/sharekz';

const STORAGE_KEY = 'utmBuilderDashboardData';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveState(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

const EMPTY_UTM = { utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', utm_term: '' };

export default function App() {
  const stored = useMemo(() => loadState(), []);

  // ── Persisted state ──────────────────────────────────────────────
  const [clients, setClients] = useState(stored?.clients ?? [...DEFAULT_CLIENTS]);
  const [presets, setPresets] = useState(stored?.presets ?? [...DEFAULT_PRESETS]);
  const [history, setHistory] = useState(stored?.history ?? []);
  const [currentClientId, setCurrentClientId] = useState(stored?.currentClientId ?? 'spaced');

  // ── Form state ───────────────────────────────────────────────────
  const [baseUrl, setBaseUrl] = useState(() => {
    const c = (stored?.clients ?? DEFAULT_CLIENTS).find((c) => c.id === (stored?.currentClientId ?? 'spaced'));
    return c?.baseUrl ?? '';
  });
  const [utmParams, setUtmParams] = useState(EMPTY_UTM);
  const [customParams, setCustomParams] = useState([]);
  const [isManualOverride, setIsManualOverride] = useState(false);
  const [manualUrl, setManualUrl] = useState('');

  // ── UI state ─────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('builder');
  // modal: null | { type: 'client'|'preset', editId: string }
  const [modal, setModal] = useState(null);
  // toast: null | { id, message, undoCallback }
  const [toastState, setToastState] = useState(null);
  // tokenHelper: null | { field: string, position: {top,left} }
  const [tokenHelper, setTokenHelper] = useState(null);

  // ── Persist on every meaningful change ───────────────────────────
  useEffect(() => {
    saveState({ clients, presets, history, currentClientId });
  }, [clients, presets, history, currentClientId]);

  // ── Computed URL ─────────────────────────────────────────────────
  const computedUrl = useMemo(
    () => buildUrl(baseUrl, utmParams, customParams),
    [baseUrl, utmParams, customParams]
  );
  const finalUrl = isManualOverride ? manualUrl : computedUrl;

  // Validation
  const { utm_source, utm_medium, utm_campaign } = utmParams;
  const filledCount = [utm_source, utm_medium, utm_campaign].filter(Boolean).length;
  const validStatus = isManualOverride
    ? 'ready'
    : filledCount === 3
    ? 'ready'
    : filledCount > 0
    ? 'partial'
    : 'empty';

  // ── Toast helper ─────────────────────────────────────────────────
  const showToast = useCallback((message, undoCallback = null) => {
    const id = Date.now();
    setToastState({ id, message, undoCallback });
    setTimeout(
      () => setToastState((prev) => (prev?.id === id ? null : prev)),
      undoCallback ? 5000 : 3000
    );
  }, []);

  // ── Client actions ────────────────────────────────────────────────
  const selectClient = useCallback(
    (client) => {
      setCurrentClientId(client.id);
      setBaseUrl(client.baseUrl || '');
      setIsManualOverride(false);
      setManualUrl('');
    },
    []
  );

  const deleteClient = useCallback(
    (client) => {
      const idx = clients.findIndex((c) => c.id === client.id);
      setClients((prev) => prev.filter((c) => c.id !== client.id));
      if (currentClientId === client.id) {
        setCurrentClientId(clients.find((c) => c.id !== client.id)?.id ?? null);
      }
      showToast(`Клиент «${client.name}» удалён`, () => {
        setClients((prev) => {
          const next = [...prev];
          next.splice(idx, 0, client);
          return next;
        });
        setCurrentClientId(client.id);
      });
    },
    [clients, currentClientId, showToast]
  );

  const saveClient = useCallback(
    (name, url, editId) => {
      if (editId) {
        setClients((prev) => prev.map((c) => (c.id === editId ? { ...c, name, baseUrl: url } : c)));
        showToast('Клиент обновлён');
      } else {
        setClients((prev) => [...prev, { id: `client_${Date.now()}`, name, baseUrl: url }]);
        showToast('Клиент добавлен');
      }
      setModal(null);
    },
    [showToast]
  );

  // ── Preset actions ────────────────────────────────────────────────
  const applyPreset = useCallback((preset) => {
    setIsManualOverride(false);
    setManualUrl('');
    setUtmParams((prev) => ({ ...prev, ...preset.data }));
  }, []);

  const deletePreset = useCallback(
    (preset) => {
      const idx = presets.findIndex((p) => p.id === preset.id);
      setPresets((prev) => prev.filter((p) => p.id !== preset.id));
      showToast(`Пресет «${preset.name}» удалён`, () => {
        setPresets((prev) => {
          const next = [...prev];
          next.splice(idx, 0, preset);
          return next;
        });
      });
    },
    [presets, showToast]
  );

  const savePreset = useCallback(
    (name, icon, data, editId) => {
      if (editId) {
        setPresets((prev) => prev.map((p) => (p.id === editId ? { ...p, name, icon, data } : p)));
        showToast('Пресет обновлён');
      } else {
        setPresets((prev) => [...prev, { id: `preset_${Date.now()}`, name, icon, data }]);
        showToast('Пресет добавлен');
      }
      setModal(null);
    },
    [showToast]
  );

  // ── UTM / custom param changes ────────────────────────────────────
  const handleUtmParamChange = useCallback((param, value) => {
    setIsManualOverride(false);
    setUtmParams((prev) => ({ ...prev, [param]: value }));
  }, []);

  const addCustomParam = useCallback(() => {
    setCustomParams((prev) => [...prev, { id: `cp_${Date.now()}`, key: '', value: '' }]);
  }, []);

  const updateCustomParam = useCallback((id, field, value) => {
    setIsManualOverride(false);
    setCustomParams((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  }, []);

  const removeCustomParam = useCallback((id) => {
    setCustomParams((prev) => prev.filter((p) => p.id !== id));
    setIsManualOverride(false);
  }, []);

  // ── Token helper ──────────────────────────────────────────────────
  const showTokenHelper = useCallback((field, inputEl) => {
    if (!inputEl) return;
    const rect = inputEl.getBoundingClientRect();
    const top = rect.bottom + window.scrollY + 5;
    const left = rect.left + window.scrollX;
    setTokenHelper({ field, position: { top, left } });
  }, []);

  const hideTokenHelper = useCallback(() => setTokenHelper(null), []);

  const insertToken = useCallback(
    (token) => {
      if (!tokenHelper) return;
      const { field } = tokenHelper;
      if (field.startsWith('custom_')) {
        const customId = field.replace('custom_', '');
        setCustomParams((prev) =>
          prev.map((p) => (p.id === customId ? { ...p, value: p.value + token } : p))
        );
      } else {
        setUtmParams((prev) => ({ ...prev, [field]: prev[field] + token }));
      }
      setIsManualOverride(false);
      hideTokenHelper();
    },
    [tokenHelper, hideTokenHelper]
  );

  // ── Clipboard ─────────────────────────────────────────────────────
  const copyToClipboard = useCallback(
    async (text, msg = null) => {
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        if (msg) showToast(msg);
      } catch {
        showToast('Ошибка копирования');
      }
    },
    [showToast]
  );

  // ── History ───────────────────────────────────────────────────────
  const pushToHistory = useCallback(
    (url = null, statsUrl = null, statsPass = null) => {
      const urlToSave = url || finalUrl;
      if (!urlToSave || urlToSave === 'https://domain.com/') {
        showToast('Сгенерируй ссылку перед сохранением');
        return;
      }
      if (history.length > 0 && history[0].url === urlToSave) {
        showToast('Эта ссылка уже последняя в базе');
        return;
      }
      const clientObj = clients.find((c) => c.id === currentClientId);
      const item = {
        id: Date.now().toString(),
        client: clientObj?.name ?? 'Unknown',
        clientId: clientObj?.id ?? null,
        url: urlToSave,
        statsUrl,
        statsPass,
        date: new Date().toLocaleString(),
      };
      setHistory((prev) => [item, ...prev].slice(0, 500));
      showToast('Сохранено в базу!');
    },
    [finalUrl, history, clients, currentClientId, showToast]
  );

  const deleteHistoryItem = useCallback(
    (id) => {
      const idx = history.findIndex((h) => h.id === id);
      const item = history[idx];
      setHistory((prev) => prev.filter((h) => h.id !== id));
      showToast('Запись удалена', () => {
        setHistory((prev) => {
          const next = [...prev];
          next.splice(idx, 0, item);
          return next;
        });
      });
    },
    [history, showToast]
  );

  const loadHistoryItem = useCallback(
    (item) => {
      try {
        const { baseUrl: b, utmParams: u, customParams: c } = parseUrlToForm(item.url);
        setBaseUrl(b);
        setUtmParams(u);
        setCustomParams(c);
        setIsManualOverride(false);
        setManualUrl('');
        if (item.clientId) setCurrentClientId(item.clientId);
        setActiveTab('builder');
        showToast('Загружено в форму!');
      } catch {
        setManualUrl(item.url);
        setIsManualOverride(true);
        setActiveTab('builder');
        showToast('Загружено как ручной ввод');
      }
    },
    [showToast]
  );

  // ── Copy + save ───────────────────────────────────────────────────
  const handleCopyAndSave = useCallback(async () => {
    if (!finalUrl || finalUrl === 'https://domain.com/') return;
    await copyToClipboard(finalUrl);
    pushToHistory();
  }, [finalUrl, copyToClipboard, pushToHistory]);

  // ── Shorten ───────────────────────────────────────────────────────
  const handleShorten = useCallback(
    async (urlOverride = null, historyId = null) => {
      const url = urlOverride || finalUrl;
      if (!url || url === 'https://domain.com/') {
        showToast('Сгенерируйте итоговую ссылку сначала.');
        return;
      }
      try {
        const data = await shortenWithShareKz(url);
        if (data?.url_short) {
          if (historyId) {
            setHistory((prev) =>
              prev.map((h) =>
                h.id === historyId
                  ? { ...h, statsUrl: data.url_stats, statsPass: data.pass_stats }
                  : h
              )
            );
            showToast('Сокращено и обновлено в базе!');
          } else {
            setManualUrl(data.url_short);
            setIsManualOverride(true);
            await copyToClipboard(data.url_short, 'Короткая ссылка скопирована в буфер!');
            pushToHistory(data.url_short, data.url_stats, data.pass_stats);
          }
        } else if (data?.error) {
          showToast(`Share.kz Ошибка API: ${data.error}`);
        } else {
          showToast('Не удалось сократить ссылку.');
        }
      } catch {
        showToast('Ошибка прокси/CORS. Проверьте соединение.');
      }
    },
    [finalUrl, showToast, copyToClipboard, pushToHistory]
  );

  // ── Backup / restore ──────────────────────────────────────────────
  const exportBackup = useCallback(() => {
    const data = JSON.stringify({ clients, presets, history, currentClientId }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `utm_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Бэкап скачан!');
  }, [clients, presets, history, currentClientId, showToast]);

  const importBackup = useCallback(
    (jsonStr) => {
      try {
        const data = JSON.parse(jsonStr);
        if (data.clients && data.history) {
          setClients(data.clients);
          setPresets(data.presets ?? []);
          setHistory(data.history);
          setCurrentClientId(data.currentClientId ?? data.clients[0]?.id);
          showToast('Бэкап успешно восстановлен!');
        } else {
          showToast('Неверный формат бэкапа.');
        }
      } catch {
        showToast('Ошибка импорта файла.');
      }
    },
    [showToast]
  );

  // ── CSV Export ────────────────────────────────────────────────────
  const handleExportCsv = useCallback(() => {
    const csv = exportToCsv(history);
    if (!csv) { showToast('Нет данных для экспорта'); return; }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `utm_history_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [history, showToast]);

  // ── Global event handlers ─────────────────────────────────────────
  useEffect(() => {
    const handleClick = (e) => {
      if (!e.target.closest('.token-helper') && !e.target.closest('.token-trigger')) {
        hideTokenHelper();
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setModal(null);
        hideTokenHelper();
      }
    };
    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [hideTokenHelper]);

  // ──────────────────────────────────────────────────────────────────
  return (
    <div className="dashboard-wrapper">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        historyCount={history.length}
        onExportBackup={exportBackup}
        onImportBackup={importBackup}
      />

      <div className="view-container">
        {/* ── BUILDER VIEW ── */}
        {activeTab === 'builder' && (
          <div id="dashboardView" className="view active">
            <div className="dashboard-grid">
              {/* Left panel */}
              <div className="panel left-panel scroll-y">
                <ClientList
                  clients={clients}
                  currentClientId={currentClientId}
                  onSelectClient={selectClient}
                  onDeleteClient={deleteClient}
                  onOpenAddClient={() => setModal({ type: 'client', editId: '' })}
                  onOpenEditClient={(id) => setModal({ type: 'client', editId: id })}
                />
                <PresetGrid
                  presets={presets}
                  onApplyPreset={applyPreset}
                  onDeletePreset={deletePreset}
                  onOpenAddPreset={() => setModal({ type: 'preset', editId: '' })}
                  onOpenEditPreset={(id) => setModal({ type: 'preset', editId: id })}
                />
              </div>

              {/* Center / right panel */}
              <div className="panel center-panel scroll-y">
                <UtmForm
                  baseUrl={baseUrl}
                  onBaseUrlChange={(v) => { setBaseUrl(v); setIsManualOverride(false); }}
                  utmParams={utmParams}
                  onUtmParamChange={handleUtmParamChange}
                  customParams={customParams}
                  onAddCustomParam={addCustomParam}
                  onUpdateCustomParam={updateCustomParam}
                  onRemoveCustomParam={removeCustomParam}
                  isManualOverride={isManualOverride}
                  onReleaseOverride={() => { setIsManualOverride(false); setManualUrl(''); }}
                  onShowTokenHelper={showTokenHelper}
                  onHideTokenHelper={hideTokenHelper}
                />
                <ResultCard
                  finalUrl={finalUrl}
                  isManualOverride={isManualOverride}
                  validStatus={validStatus}
                  filledCount={filledCount}
                  onManualEdit={(v) => { setIsManualOverride(true); setManualUrl(v); }}
                  onReleaseOverride={() => { setIsManualOverride(false); setManualUrl(''); }}
                  onCopyAndSave={handleCopyAndSave}
                  onShorten={() => handleShorten()}
                />
              </div>
            </div>
          </div>
        )}

        {/* ── HISTORY VIEW ── */}
        {activeTab === 'history' && (
          <HistoryView
            history={history}
            onDeleteItem={deleteHistoryItem}
            onLoadItem={loadHistoryItem}
            onShortenItem={(id, url) => handleShorten(url, id)}
            onCopy={copyToClipboard}
            onExportCsv={handleExportCsv}
          />
        )}
      </div>

      {/* ── MODALS ── */}
      {modal?.type === 'client' && (
        <>
          <div className="modal-overlay" id="modalOverlay" onClick={() => setModal(null)} />
          <AddClientModal
            editId={modal.editId}
            clients={clients}
            onSave={saveClient}
            onClose={() => setModal(null)}
          />
        </>
      )}
      {modal?.type === 'preset' && (
        <>
          <div className="modal-overlay" id="modalOverlay" onClick={() => setModal(null)} />
          <AddPresetModal
            editId={modal.editId}
            presets={presets}
            onSave={savePreset}
            onClose={() => setModal(null)}
          />
        </>
      )}

      {/* ── TOKEN HELPER ── */}
      {tokenHelper && (
        <TokenHelper
          position={tokenHelper.position}
          onInsertToken={insertToken}
          onHide={hideTokenHelper}
        />
      )}

      {/* ── TOAST ── */}
      {toastState && (
        <Toast
          message={toastState.message}
          undoCallback={toastState.undoCallback}
          onDismiss={() => setToastState(null)}
        />
      )}
    </div>
  );
}
