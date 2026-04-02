import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function AddClientModal({ editId, clients, onSave, onClose }) {
  const nameRef = useRef(null);
  const urlRef = useRef(null);

  const existing = editId ? clients.find((c) => c.id === editId) : null;

  useEffect(() => {
    if (nameRef.current) {
      nameRef.current.value = existing?.name || '';
      nameRef.current.focus();
    }
    if (urlRef.current) urlRef.current.value = existing?.baseUrl || '';
  }, [editId]);

  const handleSave = () => {
    const name = nameRef.current?.value.trim();
    const url = urlRef.current?.value.trim();
    if (!name) return;
    onSave(name, url, editId);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="modal" id="addClientModal" onKeyDown={handleKeyDown}>
      <div className="modal-content">
        <div className="modal-header">
          <h3>{editId ? 'Редактировать клиента' : 'Добавить клиента'}</h3>
          <button className="icon-btn modal-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <div className="input-group">
            <label>Название клиента</label>
            <input ref={nameRef} type="text" id="newClientName" placeholder="Например: Мой проект" />
          </div>
          <div className="input-group">
            <label>URL по умолчанию</label>
            <input ref={urlRef} type="url" id="newClientUrl" placeholder="https://project.com/" />
          </div>
          <button
            className="btn btn-primary"
            id="saveClientBtn"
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
