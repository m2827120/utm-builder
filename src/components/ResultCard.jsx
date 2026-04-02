import { useState } from 'react';
import { Copy, ExternalLink, Lock, Check, Loader } from 'lucide-react';

export default function ResultCard({
  finalUrl,
  isManualOverride,
  validStatus,
  filledCount,
  onManualEdit,
  onReleaseOverride,
  onCopyAndSave,
  onShorten,
}) {
  const [copying, setCopying] = useState(false);
  const [shortening, setShortening] = useState(false);

  const handleCopy = async () => {
    setCopying(true);
    await onCopyAndSave();
    setTimeout(() => setCopying(false), 1500);
  };

  const handleShorten = async () => {
    setShortening(true);
    await onShorten();
    setShortening(false);
  };

  const statusLabel = isManualOverride
    ? 'Ручное редактирование'
    : validStatus === 'ready'
    ? 'Ссылка готова!'
    : validStatus === 'partial'
    ? `Осталось заполнить обязательных полей: ${3 - filledCount}`
    : 'Заполни параметры для генерации';

  const dotClass =
    validStatus === 'ready' || isManualOverride
      ? 'status-dot green'
      : validStatus === 'partial'
      ? 'status-dot yellow'
      : 'status-dot gray';

  const statusColor =
    validStatus === 'ready' || isManualOverride
      ? 'var(--success)'
      : validStatus === 'partial'
      ? 'var(--warning)'
      : 'var(--text-muted)';

  const isReady = validStatus === 'ready' || isManualOverride;

  return (
    <section className="section result-section">
      <div className={`result-card${isReady ? ' is-ready' : ''}`} id="resultCard">
        <div className="result-header">
          <div className="result-status">
            <div className={dotClass} id="validDot" />
            <span id="validText" style={{ color: statusColor, fontSize: 12, fontWeight: 500 }}>
              {statusLabel}
            </span>
          </div>
          {isManualOverride && (
            <div className="override-badge" id="overrideBadge">
              <Lock size={10} /> Override
            </div>
          )}
        </div>

        <div className="final-url-wrapper">
          <textarea
            id="finalUrl"
            className="final-url-textarea"
            placeholder="Сгенерированная ссылка появится здесь..."
            value={finalUrl}
            onChange={(e) => onManualEdit(e.target.value)}
          />
        </div>

        <div className="result-footer-actions">
          <button
            className={`btn ${copying ? 'btn-success-temp' : 'btn-accent'}`}
            id="copyBtn"
            onClick={handleCopy}
            disabled={copying}
          >
            {copying ? <Check size={14} /> : <Copy size={14} />}
            {copying ? 'Скопировано!' : 'Скопировать и сохранить'}
          </button>
          <button
            className="btn btn-secondary"
            id="shareKzBtn"
            onClick={handleShorten}
            disabled={shortening}
          >
            {shortening ? (
              <Loader size={14} className="spin" />
            ) : (
              <ExternalLink size={14} />
            )}
            {shortening ? 'Сокращаю...' : 'Сократить'}
          </button>
        </div>
      </div>
    </section>
  );
}
