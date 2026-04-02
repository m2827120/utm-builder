import { Plus, Edit2, X } from 'lucide-react';

// Inline brand SVGs (same as original)
const BRAND_ICONS = {
  meta_auto: (
    <svg width="18" height="18" viewBox="0 0 36 36">
      <path
        fill="#0668E1"
        d="M15 35.8V21H10V15h5v-4.5c0-4.9 3-7.6 7.4-7.6 2.1 0 3.9.2 4.4.2v5.1h-3c-2.4 0-2.8 1.1-2.8 2.8V15h5.8l-.8 6h-5v14.8C28.6 34.2 35 26.6 35 17.5c0-9.7-7.8-17.5-17.5-17.5S0 7.8 0 17.5c0 8.8 6.5 16.1 15 17.3z"
      />
    </svg>
  ),
  google: (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
      <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
      <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
      <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
  ),
  tiktok: (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#FFF" d="M37.6,18.7v-7.1c-3.1,0-5.8-1.7-7-4.4H23.5v25.2c0,4-3.2,7.2-7.2,7.2s-7.2-3.2-7.2-7.2s3.2-7.2,7.2-7.2c1.3,0,2.5,0.4,3.5,1.1v-7.6c-1.1-0.2-2.3-0.4-3.5-0.4c-7.9,0-14.3,6.4-14.3,14.3S8.4,47,16.3,47s14.3-6.4,14.3-14.3V21.6C32.1,23.3,34.7,24.4,37.6,24.4z" />
      <path fill="#ff0050" d="M16.3,39.6c-4,0-7.2-3.2-7.2-7.2s3.2-7.2,7.2-7.2c1.3,0,2.5,0.4,3.5,1.1V18.6c-1.1-0.2-2.3-0.4-3.5-0.4c-7.9,0-14.3,6.4-14.3,14.3S8.4,47,16.3,47S30.6,40.6,30.6,32.7H23.5C23.5,36.7,20.3,39.6,16.3,39.6z" />
      <path fill="#00f2fe" d="M23.5,11.2V4h7.1c1.2,2.7,3.9,4.4,7,4.4v7.1c-2.9,0-5.5-1.1-7-2.8V32.7c0,7.9-6.4,14.3-14.3,14.3s-0.5,0-0.7,0C22.6,46.1,28.2,40,28.2,32.7V17c2.2,2.3,5.2,3.8,8.5,4.3v-7c-2.6-0.3-4.9-1.5-6.6-3.3C28.2,11.1,26,11.2,23.5,11.2z" />
    </svg>
  ),
};

export default function PresetGrid({ presets, onApplyPreset, onDeletePreset, onOpenAddPreset, onOpenEditPreset }) {
  return (
    <section className="section presets-section flex-grow">
      <div className="section-header" style={{ marginBottom: 2 }}>
        <h2 className="section-title">Быстрые источники</h2>
        <button className="icon-btn" onClick={onOpenAddPreset} title="Добавить пресет">
          <Plus size={16} />
        </button>
      </div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 12, fontWeight: 500 }}>
        Автозаполняет параметры источника
      </div>
      <div className="preset-grid" id="presetGrid">
        {presets.map((preset) => {
          const tooltip = `source: ${preset.data.utm_source || 'пусто'}\nmedium: ${preset.data.utm_medium || 'пусто'}\ncampaign: ${preset.data.utm_campaign || 'пусто'}`;
          const iconEl = BRAND_ICONS[preset.id] || null;
          return (
            <div
              key={preset.id}
              className="preset-btn"
              title={tooltip}
              onClick={() => onApplyPreset(preset)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {iconEl}
                <span>{preset.name}</span>
              </div>
              <div className="item-actions" onClick={(e) => e.stopPropagation()}>
                <button className="edit-btn" title="Редактировать" onClick={() => onOpenEditPreset(preset.id)}>
                  <Edit2 size={14} />
                </button>
                <button className="delete-btn" title="Удалить" onClick={() => onDeletePreset(preset)}>
                  <X size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
