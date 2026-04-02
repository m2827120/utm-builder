import { DYNAMIC_TOKENS } from '../constants/data';

export default function TokenHelper({ position, onInsertToken, onHide }) {
  return (
    <div
      className="token-helper"
      style={{ top: position.top, left: position.left, position: 'fixed' }}
      onMouseLeave={onHide}
    >
      <div className="token-header">Вставить динамический токен</div>
      <div className="token-list" id="tokenList">
        {DYNAMIC_TOKENS.map((t) => (
          <div
            key={t.token}
            className="token-item"
            onMouseDown={(e) => {
              e.preventDefault();
              onInsertToken(t.token);
            }}
          >
            <span>{t.token}</span>
            <span className="token-desc">{t.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
