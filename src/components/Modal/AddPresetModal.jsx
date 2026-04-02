import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const ICON_OPTIONS = [
  { value: 'star', label: 'Star' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'twitter', label: 'Twitter' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'message-circle', label: 'Chat' },
  { value: 'globe', label: 'Globe' },
];

export default function AddPresetModal({ editId, presets, onSave, onClose }) {
  const nameRef = useRef(null);
  const iconRef = useRef(null);
  const sourceRef = useRef(null);
  const mediumRef = useRef(null);
  const campaignRef = useRef(null);

  const existing = editId ? presets.find((p) => p.id === editId) : null;

  useEffect(() => {
    if (nameRef.current) {
      nameRef.current.value = existing?.name || '';
      nameRef.current.focus();
    }
    if (iconRef.current) iconRef.current.value = existing?.icon || 'star';
    if (sourceRef.current) sourceRef.current.value = existing?.data?.utm_source || '';
    if (mediumRef.current) mediumRef.current.value = existing?.data?.utm_medium || '';
    if (campaignRef.current) campaignRef.current.value = existing?.data?.utm_campaign || '';
  }, [editId]);

  const handleSave = () => {
    const name = nameRef.current?.value.trim();
    const icon = iconRef.current?.value || 'star';
    if (!name) return;
    const data = {
      utm_source: sourceRef.current?.value.trim() || '',
      utm_medium: mediumRef.current?.value.trim() || '',
      utm_campaign: campaignRef.current?.value.trim() || '',
    };
    onSave(name, icon, data, editId);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="modal" id="addPresetModal" onKeyDown={handleKeyDown}>
      <div className="modal-content">
        <div className="modal-header">
          <h3>{editId ? 'Редактировать пресет' : 'Добавить пресет'}</h3>
          <button className="icon-btn modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <div className="input-group">
            <label>Название пресета</label>
            <input ref={nameRef} type="text" id="newPresetName" placeholder="Например: Meta Reels" />
          </div>
          <div className="input-group">
            <label>Иконка</label>
            <select
              ref={iconRef}
              id="newPresetIcon"
              style={{
                background: 'var(--bg-base)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                padding: 8,
                outline: 'none',
                width: '100%',
              }}
            >
              {ICON_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label>Источник (source)</label>
            <input ref={sourceRef} type="text" id="newPresetSource" placeholder="значение utm_source" />
          </div>
          <div className="input-group">
            <label>Канал (medium)</label>
            <input ref={mediumRef} type="text" id="newPresetMedium" placeholder="значение utm_medium" />
          </div>
          <div className="input-group">
            <label>Кампания (campaign)</label>
            <input ref={campaignRef} type="text" id="newPresetCampaign" placeholder="значение utm_campaign" />
          </div>
          <button
            className="btn btn-primary"
            id="savePresetBtn"
            style={{ width: '100%', marginTop: 10 }}
            onClick={handleSave}
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}
