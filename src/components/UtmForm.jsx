import { useRef } from 'react';
import { Globe, Plus, Trash2 } from 'lucide-react';
import { UTM_FIELDS } from '../constants/data';
import { formatSnakeCasePreservingTokens } from '../utils/utm';

export default function UtmForm({
  baseUrl,
  onBaseUrlChange,
  utmParams,
  onUtmParamChange,
  customParams,
  onAddCustomParam,
  onUpdateCustomParam,
  onRemoveCustomParam,
  onShowTokenHelper,
  onHideTokenHelper,
  isManualOverride,
  onReleaseOverride,
}) {
  const inputRefs = useRef({});

  const handleUtmBlur = (param, value) => {
    setTimeout(() => {
      onHideTokenHelper();
    }, 150);
    if (value) {
      onUtmParamChange(param, formatSnakeCasePreservingTokens(value), false);
    }
  };

  const handleCustomValBlur = (id, value) => {
    setTimeout(() => {
      onHideTokenHelper();
    }, 150);
    if (value) {
      onUpdateCustomParam(id, 'value', formatSnakeCasePreservingTokens(value));
    }
  };

  const handleCustomKeyBlur = (id, value) => {
    onUpdateCustomParam(id, 'key', value.toLowerCase().replace(/[^a-z0-9_]/g, '_'));
  };

  return (
    <>
      {/* Base URL */}
      <section className="section base-url-section">
        <div className="input-group">
          <label htmlFor="baseUrl">Целевой URL</label>
          <div className="input-wrapper">
            <Globe size={16} className="input-icon" />
            <input
              type="url"
              id="baseUrl"
              placeholder="https://example.com/landing"
              value={baseUrl}
              onChange={(e) => {
                if (isManualOverride) onReleaseOverride();
                onBaseUrlChange(e.target.value);
              }}
            />
          </div>
        </div>
      </section>

      {/* UTM Params */}
      <section className="section params-section">
        <div className="params-header">
          <h2 className="section-title">UTM-параметры</h2>
        </div>
        <div className="params-grid">
          {UTM_FIELDS.map(({ param, label, placeholder, required }) => (
            <div key={param} className={`input-group${required ? ' is-required' : ''}`}>
              <label htmlFor={param}>
                {label} {required && <span className="required">*</span>}
                <button
                  type="button"
                  className="token-trigger"
                  title="Вставить токен"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const el = inputRefs.current[param];
                    if (el) onShowTokenHelper(param, el);
                  }}
                >
                  {'{ }'}
                </button>
              </label>
              <input
                type="text"
                id={param}
                ref={(el) => (inputRefs.current[param] = el)}
                className="utm-input"
                data-param={param}
                placeholder={placeholder}
                value={utmParams[param] || ''}
                onChange={(e) => {
                  if (isManualOverride) onReleaseOverride();
                  onUtmParamChange(param, e.target.value, false);
                }}
                onFocus={(e) => onShowTokenHelper(param, e.target)}
                onBlur={(e) => handleUtmBlur(param, e.target.value)}
              />
            </div>
          ))}

          {/* Custom params */}
          <div id="customParamsContainer" style={{ gridColumn: '1 / -1' }}>
            {customParams.map((cp) => (
              <div key={cp.id} className="custom-param-row">
                <div className="input-group">
                  <input
                    type="text"
                    className="custom-param-key"
                    placeholder="Ключ (например: ref)"
                    value={cp.key}
                    onChange={(e) => onUpdateCustomParam(cp.id, 'key', e.target.value)}
                    onBlur={(e) => handleCustomKeyBlur(cp.id, e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <input
                    type="text"
                    className="custom-param-input"
                    placeholder="Значение"
                    value={cp.value}
                    ref={(el) => (inputRefs.current[`custom_${cp.id}`] = el)}
                    onChange={(e) => onUpdateCustomParam(cp.id, 'value', e.target.value)}
                    onFocus={(e) => onShowTokenHelper(`custom_${cp.id}`, e.target)}
                    onBlur={(e) => handleCustomValBlur(cp.id, e.target.value)}
                  />
                </div>
                <button
                  className="remove-btn"
                  style={{ marginTop: 0 }}
                  onClick={() => onRemoveCustomParam(cp.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <button className="add-custom-btn" id="addCustomParamBtn" onClick={onAddCustomParam}>
            <Plus size={14} /> Добавить параметр
          </button>
        </div>
      </section>
    </>
  );
}
